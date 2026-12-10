import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';
import { createServerApp } from '../server.ts';

const ROOT_DIR = process.cwd();
const ARTIFACT_DIR =
  process.env.QA_ARTIFACT_DIR ||
  path.join(ROOT_DIR, '.aistudio', 'artifacts', 'brain', '15b755b4-d48a-4eea-a9ea-fb2d455ba07b');
const REPORT_FILE = process.argv[2] || 'lighthouse-report.json';

async function startDistServer() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-lh-'));
  const tempDbPath = path.join(tempDir, 'lh-cms.db');
  const { app, db } = await createServerApp({
    dbPath: tempDbPath,
    forceStatic: true,
  });

  return new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        db,
        tempDir,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
    server.on('error', reject);
  });
}

const TARGET_ROUTES = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about/' },
  { name: 'services', path: '/services/' },
  { name: 'projects', path: '/projects/' },
  { name: 'awards', path: '/awards/' },
  { name: 'gallery', path: '/gallery/' },
  { name: 'contact', path: '/contact/' },
];

async function waitForDevTools(port, timeoutMs = 15000) {
  const url = `http://127.0.0.1:${port}/json/version`;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for Chrome DevTools
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Chrome DevTools did not respond at ${url}`);
}

async function runAuditForUrl(url, port) {
  const result = await lighthouse(url, {
    port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    formFactor: 'mobile',
    screenEmulation: {
      mobile: true,
      width: 412,
      height: 823,
      deviceScaleFactor: 1.75,
      disabled: false,
    },
  });

  const lhr = result.lhr;
  const scores = {
    performance: Math.round((lhr.categories.performance.score || 0) * 100),
    accessibility: Math.round((lhr.categories.accessibility.score || 0) * 100),
    bestPractices: Math.round((lhr.categories['best-practices'].score || 0) * 100),
    seo: Math.round((lhr.categories.seo.score || 0) * 100),
  };

  const failingAudits = Object.values(lhr.audits)
    .filter(
      (a) =>
        a.score !== null &&
        a.score < 0.9 &&
        a.scoreDisplayMode !== 'notApplicable' &&
        a.scoreDisplayMode !== 'informative'
    )
    .map((a) => ({
      id: a.id,
      title: a.title,
      score: a.score,
      displayValue: a.displayValue || '',
    }));

  const metrics = {
    fcp: lhr.audits['first-contentful-paint']?.displayValue || '',
    lcp: lhr.audits['largest-contentful-paint']?.displayValue || '',
    tbt: lhr.audits['total-blocking-time']?.displayValue || '',
    cls: lhr.audits['cumulative-layout-shift']?.displayValue || '',
    si: lhr.audits['speed-index']?.displayValue || '',
  };

  return { url, scores, metrics, failingAudits };
}

function resolveChromiumExecutable() {
  const defaultPath = chromium.executablePath();
  if (defaultPath && fs.existsSync(defaultPath)) {
    return defaultPath;
  }
  const candidates = ['/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'];
  if (fs.existsSync('/ms-playwright')) {
    for (const entry of fs.readdirSync('/ms-playwright')) {
      if (entry.startsWith('chromium_headless_shell-')) {
        candidates.push(
          path.join('/ms-playwright', entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell')
        );
      } else if (entry.startsWith('chromium-')) {
        candidates.push(path.join('/ms-playwright', entry, 'chrome-linux', 'chrome'));
      }
    }
  }
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error('No Chromium executable found for Lighthouse audit.');
  }
  return found;
}

async function main() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const { server, db, tempDir, baseUrl } = await startDistServer();

  const debugPort = 9223;
  const userDataDir = fs.mkdtempSync('/tmp/lh-chrome-');
  const executablePath = resolveChromiumExecutable();
  const isHeadlessShell = executablePath.includes('headless-shell');
  const browserProcess = spawn(
    executablePath,
    [
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      ...(isHeadlessShell ? [] : ['--headless=new']),
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
    { stdio: 'ignore' }
  );

  try {
    await waitForDevTools(debugPort);

    const results = [];
    for (const route of TARGET_ROUTES) {
      const audit = await runAuditForUrl(`${baseUrl}${route.path}`, debugPort);
      results.push({ route: route.name, ...audit });
    }

    const outPath = path.join(ARTIFACT_DIR, REPORT_FILE);
    fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
    console.log(JSON.stringify(results, null, 2));
  } finally {
    browserProcess.kill('SIGKILL');
    server.close();
    db.close();
    await new Promise((r) => setTimeout(r, 250));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // Ignore temporary Chrome profile lock cleanup errors
    }
  }
}

main().catch((err) => {
  console.error('Lighthouse audit failed:', err);
  process.exit(1);
});
