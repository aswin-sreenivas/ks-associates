import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServerApp } from '../server';

let cachedServerPromise: ReturnType<typeof createServerApp> | null = null;

function getServerApp() {
  if (!cachedServerPromise) {
    cachedServerPromise = createServerApp({ forceStatic: true });
  }
  return cachedServerPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const { app } = await getServerApp();

    const maybeParsedReq = req as IncomingMessage & { body?: unknown; _body?: boolean };
    try {
      const rawBody = maybeParsedReq.body;
      if (rawBody !== undefined) {
        if (typeof rawBody === 'string') {
          const trimmed = rawBody.trim();
          maybeParsedReq.body = trimmed ? JSON.parse(trimmed) : {};
          maybeParsedReq._body = true;
        } else if (Buffer.isBuffer(rawBody)) {
          const trimmed = rawBody.toString('utf8').trim();
          maybeParsedReq.body = trimmed ? JSON.parse(trimmed) : {};
          maybeParsedReq._body = true;
        } else if (typeof rawBody === 'object') {
          maybeParsedReq._body = true;
        }
      }
    } catch {
      maybeParsedReq.body = {};
      maybeParsedReq._body = true;
    }

    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };
      res.once('finish', done);
      res.once('close', done);
      app(req as never, res as never, done);
    });
  } catch (err) {
    console.error('Vercel API handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Server initialization error.' }));
    }
  }
}
