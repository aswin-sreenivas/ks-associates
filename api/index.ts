import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServerApp } from '../server.ts';

let cachedServerPromise: ReturnType<typeof createServerApp> | null = null;

function getServerApp() {
  if (!cachedServerPromise) {
    cachedServerPromise = createServerApp({ forceStatic: true });
  }
  return cachedServerPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { app } = await getServerApp();

  const maybeParsedReq = req as IncomingMessage & { body?: unknown; _body?: boolean };
  if (
    maybeParsedReq.body !== undefined &&
    typeof maybeParsedReq.body === 'object' &&
    !Buffer.isBuffer(maybeParsedReq.body)
  ) {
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
}
