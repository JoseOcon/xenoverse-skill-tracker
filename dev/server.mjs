/*
 * Runs the site locally, without internet or a Cloudflare account.
 *   npm run dev          opens http://localhost:8787
 * Uses the same worker and table. Data lives in memory and is lost on exit.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { extname, join, normalize, sep } from 'node:path';
import worker from '../src/worker.js';

const ROOT = join(import.meta.dirname, '..');
const SITE = join(ROOT, 'public');
const PORT = Number(process.argv[2] ?? 8787);
const MIME_TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp' };
/* Page that creates img/emblems.webp; it is not part of the published site. */
const TOOLS = { '/bake': 'bake.html', '/bake.js': 'bake.js' };

const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(join(ROOT, 'schema.sql'), 'utf8'));

/* Mimics the part of D1 that the worker uses. */
const DB = {
  prepare: (sql) => {
    const statement = sqlite.prepare(sql);
    const bound = (values) => ({
      bind: (...params) => bound(params),
      first: async () => statement.get(...values) ?? null,
      run: async () => ({ meta: { changes: Number(statement.run(...values).changes) } }),
    });
    return bound([]);
  },
};

/* Security headers from public/_headers. */
const headers = Object.fromEntries(readFileSync(join(SITE, '_headers'), 'utf8')
  .split('\n').filter((line) => line.startsWith('  ')).map((line) => {
    const cut = line.indexOf(':');
    return [line.slice(0, cut).trim(), line.slice(cut + 1).trim()];
  }));

createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/api/')) {
    const chunks = [];
    for await (const part of incoming) chunks.push(part);
    const response = await worker.fetch(new Request(url, {
      method: incoming.method,
      headers: incoming.headers,
      body: ['GET', 'HEAD'].includes(incoming.method) ? undefined : Buffer.concat(chunks),
    }), { DB });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(await response.text());
    return;
  }
  const tool = TOOLS[url.pathname];
  const file = tool
    ? join(import.meta.dirname, tool)
    : normalize(join(SITE, url.pathname === '/' ? 'index.html' : url.pathname));
  try {
    if (!tool && !file.startsWith(SITE + sep)) throw new Error('outside the site');
    const content = await readFile(file);
    outgoing.writeHead(200, { ...headers, 'Content-Type': `${MIME_TYPES[extname(file)] ?? 'text/plain'}; charset=utf-8` });
    outgoing.end(content);
  } catch {
    outgoing.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
