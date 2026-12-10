import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const ssrEntryPath = path.join(rootDir, '.prerender-dist', 'entry-prerender.js');
const templatePath = path.join(distDir, 'index.html');

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaContent(html, selectorAttr, selectorName, newContent) {
  const escapedContent = escapeHtmlAttr(newContent);
  const pattern = new RegExp(
    `(<meta\\b[^>]*${selectorAttr}=["']${selectorName}["'][^>]*\\bcontent=["'])([^"']*)(["'][^>]*>)`,
    'i'
  );
  if (!pattern.test(html)) {
    throw new Error(`Missing meta tag for ${selectorAttr}="${selectorName}" in dist/index.html`);
  }
  return html.replace(pattern, `$1${escapedContent}$3`);
}

function replaceTagById(html, tag, id, attr, newValue) {
  const escaped = escapeHtmlAttr(newValue);
  const pattern = new RegExp(
    `(<${tag}\\b[^>]*id=["']${id}["'][^>]*\\b${attr}=["'])([^"']*)(["'][^>]*>)`,
    'i'
  );
  if (!pattern.test(html)) {
    throw new Error(`Missing <${tag} id="${id}"> with ${attr} attribute in dist/index.html`);
  }
  return html.replace(pattern, `$1${escaped}$3`);
}

function buildRobotsTxtContent(isStaging, siteOrigin) {
  if (isStaging) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

function buildSitemapXmlContent(routes, projects, siteOrigin, lastModDate) {
  const priorityMap = {
    home: { path: '/', changefreq: 'weekly', priority: '1.0' },
    about: { path: '/about/', changefreq: 'monthly', priority: '0.8' },
    services: { path: '/services/', changefreq: 'weekly', priority: '0.9' },
    projects: { path: '/projects/', changefreq: 'weekly', priority: '0.9' },
    awards: { path: '/awards/', changefreq: 'monthly', priority: '0.8' },
    gallery: { path: '/gallery/', changefreq: 'weekly', priority: '0.8' },
    contact: { path: '/contact/', changefreq: 'monthly', priority: '0.8' },
  };

  const pageNodes = routes.map((route) => {
    const meta = priorityMap[route] || {
      path: `/${route}/`,
      changefreq: 'monthly',
      priority: '0.7',
    };
    return [
      '  <url>',
      `    <loc>${siteOrigin}${meta.path}</loc>`,
      `    <lastmod>${lastModDate}</lastmod>`,
      `    <changefreq>${meta.changefreq}</changefreq>`,
      `    <priority>${meta.priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  const projectNodes = (projects || []).map((project) =>
    [
      '  <url>',
      `    <loc>${siteOrigin}/projects/${project.id}/</loc>`,
      `    <lastmod>${lastModDate}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>0.8</priority>',
      '  </url>',
    ].join('\n')
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pageNodes,
    ...projectNodes,
    '</urlset>',
    '',
  ].join('\n');
}

function injectRenderedIntoTemplate(templateHtml, rendered, routeKey) {
  let pageHtml = templateHtml;

  pageHtml = pageHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtmlText(rendered.title)}</title>`
  );
  pageHtml = replaceMetaContent(pageHtml, 'name', 'description', rendered.description);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'robots', rendered.robotsContent);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'googlebot', rendered.robotsContent);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'bingbot', rendered.robotsContent);
  pageHtml = replaceTagById(pageHtml, 'link', 'canonical-url', 'href', rendered.canonicalUrl);
  pageHtml = replaceTagById(pageHtml, 'meta', 'og-url', 'content', rendered.canonicalUrl);
  pageHtml = replaceMetaContent(pageHtml, 'property', 'og:title', rendered.title);
  pageHtml = replaceMetaContent(pageHtml, 'property', 'og:description', rendered.description);
  pageHtml = replaceMetaContent(pageHtml, 'property', 'og:image', rendered.imageUrl);
  pageHtml = replaceMetaContent(pageHtml, 'property', 'og:image:secure_url', rendered.imageUrl);
  pageHtml = replaceMetaContent(pageHtml, 'property', 'og:image:alt', rendered.imageAlt);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:title', rendered.title);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:description', rendered.description);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:image', rendered.imageUrl);
  pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:image:alt', rendered.imageAlt);

  const safeJsonLd = rendered.jsonLdString.replace(/<\/script/gi, '<\\/script');
  pageHtml = pageHtml.replace(
    /<script id="structured-data-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () =>
      `<script id="structured-data-jsonld" type="application/ld+json">\n    ${safeJsonLd}\n    </script>`
  );

  let routePreloadTag = '';
  if (routeKey === 'home') {
    const heroSourceMatch = rendered.appHtml.match(/<source[^>]*srcSet="([^"]*ks_hero_render[^"]+)"[^>]*>/i);
    if (heroSourceMatch) {
      const srcSetValue = heroSourceMatch[1];
      const sizesMatch = heroSourceMatch[0].match(/sizes="([^"]+)"/i);
      const firstUrl = srcSetValue.split(',')[0].trim().split(/\s+/)[0];
      routePreloadTag = sizesMatch
        ? `    <link rel="preload" as="image" type="image/webp" href="${escapeHtmlAttr(firstUrl)}" imagesrcset="${escapeHtmlAttr(srcSetValue)}" imagesizes="${escapeHtmlAttr(sizesMatch[1])}" fetchpriority="high" />\n`
        : `    <link rel="preload" as="image" type="image/webp" href="${escapeHtmlAttr(firstUrl)}" fetchpriority="high" />\n`;
    }
  } else if (routeKey === 'projects' || routeKey === 'gallery' || routeKey === 'awards') {
    const mainStart = rendered.appHtml.indexOf('<main');
    const mainHtml = mainStart >= 0 ? rendered.appHtml.slice(mainStart) : rendered.appHtml;
    const firstCardWebpMatch = mainHtml.match(/srcSet="(\/assets\/[^"]+\.webp)"/i);
    if (firstCardWebpMatch) {
      routePreloadTag = `    <link rel="preload" as="image" type="image/webp" href="${escapeHtmlAttr(firstCardWebpMatch[1])}" fetchpriority="high" />\n`;
    }
  }

  if (routePreloadTag) {
    if (pageHtml.includes('<script type="module"')) {
      pageHtml = pageHtml.replace('<script type="module"', () => `${routePreloadTag}    <script type="module"`);
    } else {
      pageHtml = pageHtml.replace('</head>', () => `${routePreloadTag}  </head>`);
    }
  }

  if (!/<div id="root"><\/div>/i.test(pageHtml)) {
    throw new Error('Could not locate <div id="root"></div> mount point in dist/index.html.');
  }
  pageHtml = pageHtml.replace(
    /<div id="root"><\/div>/i,
    () => `<div id="root" data-prerender-route="${escapeHtmlAttr(routeKey)}">${rendered.appHtml}</div>`
  );

  // Verify every local asset referenced in prerendered HTML exists inside dist/
  const assetMatches = pageHtml.match(/(?:href|src|srcSet|imagesrcset)="([^"]+)"/g) || [];
  for (const attrMatch of assetMatches) {
    const rawValue = attrMatch.replace(/^(?:href|src|srcSet|imagesrcset)="|"/gi, '');
    const candidates = rawValue.split(',').map((part) => part.trim().split(/\s+/)[0]);
    for (const relPath of candidates) {
      if (!relPath.startsWith('/assets/')) continue;
      const absAssetPath = path.join(distDir, relPath.slice(1));
      if (!fs.existsSync(absAssetPath)) {
        throw new Error(`Prerendered asset missing from dist/: ${relPath} (route: ${routeKey})`);
      }
    }
  }

  return pageHtml;
}

async function main() {
  if (!fs.existsSync(templatePath)) {
    throw new Error('Client build output dist/index.html not found before prerendering.');
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error('SSR build output .prerender-dist/entry-prerender.js not found.');
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
  const {
    prerenderRoute,
    prerenderProjectRoute,
    VALID_PAGE_ROUTES,
    IS_STAGING,
    OFFICIAL_SITE_ORIGIN,
    PROJECTS,
  } = ssrModule;

  // Synchronize robots.txt and sitemap.xml in both public/ and dist/
  const robotsTxt = buildRobotsTxtContent(Boolean(IS_STAGING), OFFICIAL_SITE_ORIGIN);
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
  console.log(`Generated robots.txt (IS_STAGING=${Boolean(IS_STAGING)}, origin=${OFFICIAL_SITE_ORIGIN})`);

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = buildSitemapXmlContent(VALID_PAGE_ROUTES, PROJECTS, OFFICIAL_SITE_ORIGIN, today);
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(
    `Generated sitemap.xml (${VALID_PAGE_ROUTES.length} routes + ${(PROJECTS || []).length} projects, lastmod=${today})`
  );

  const routesToPrerender = [...VALID_PAGE_ROUTES, 'not-found'];
  const routeOutputPaths = {
    home: path.join(distDir, 'index.html'),
    about: path.join(distDir, 'about', 'index.html'),
    services: path.join(distDir, 'services', 'index.html'),
    projects: path.join(distDir, 'projects', 'index.html'),
    awards: path.join(distDir, 'awards', 'index.html'),
    gallery: path.join(distDir, 'gallery', 'index.html'),
    contact: path.join(distDir, 'contact', 'index.html'),
    'not-found': path.join(distDir, '404.html'),
  };

  for (const route of routesToPrerender) {
    const rendered = await prerenderRoute(route);
    const pageHtml = injectRenderedIntoTemplate(templateHtml, rendered, route);
    const outPath = routeOutputPaths[route];
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, 'utf8');
    console.log(
      `Prerendered ${route === 'not-found' ? '/404.html' : route === 'home' ? '/' : `/${route}/`} -> ${path.relative(rootDir, outPath)} (${rendered.robotsContent})`
    );
  }

  for (const project of PROJECTS || []) {
    const rendered = await prerenderProjectRoute(project);
    const pageHtml = injectRenderedIntoTemplate(templateHtml, rendered, 'projects');
    const outPath = path.join(distDir, 'projects', project.id, 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, 'utf8');
    console.log(
      `Prerendered /projects/${project.id}/ -> ${path.relative(rootDir, outPath)} (${rendered.robotsContent})`
    );
  }
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
