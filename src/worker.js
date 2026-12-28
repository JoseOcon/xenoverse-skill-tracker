/*
 * Server for saving with a code. Cloudflare serves the site (public folder);
 * only /api/progress gets here:
 *
 *   POST    stores new marks and returns a code
 *   GET     returns the marks of a code
 *   PUT     updates them, unless someone did first (then 409 and the current ones)
 *   DELETE  deletes them
 *
 * The code travels in the X-Code header, not in the URL, to keep it out of
 * histories. The database only stores its SHA-256 hash: reading the table does not
 * reveal any code.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // no I, L, O or U: easily confused
const CODE_PATTERN = /^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){3}$/;
const ID_PATTERN = /^((spa|ult|esc|met)\d{1,5}|x:.{1,200})$/;

const MAX_BYTES = 24_000;      // all 606 skills take about 7,000
const MAX_OWNED = 1000;
const MAX_CUSTOM = 100;
const MAX_CODES = 20_000;      // even if all were full, they fit in the 500 MB of the free plan

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error(error);
      return reply(500, { error: 'failure' });
    }
  },
};

async function handle(request, env) {
  if (new URL(request.url).pathname !== '/api/progress') return reply(404, { error: 'route' });
  if (await isRateLimited(request, env)) return reply(429, { error: 'tooMany' });

  if (request.method === 'POST') return create(request, env.DB);

  const code = request.headers.get('X-Code') ?? '';
  if (!CODE_PATTERN.test(code)) return reply(404, { error: 'code' });
  const codeHash = await hashCode(code);

  if (request.method === 'GET') return sendProgress(200, env.DB, codeHash);
  if (request.method === 'PUT') return update(request, env.DB, codeHash);
  if (request.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM progress WHERE code_hash = ?').bind(codeHash).run();
    return reply(200, {});
  }
  return reply(405, { error: 'method' });
}

async function create(request, db) {
  const data = await readProgress(request);
  if (!data) return reply(400, { error: 'data' });

  const { last } = await db.prepare('SELECT MAX(rowid) AS last FROM progress').first();
  if (last >= MAX_CODES) return reply(507, { error: 'full' });

  const code = newCode();
  await db.prepare('INSERT INTO progress (code_hash, data, version, updated) VALUES (?, ?, 1, ?)')
    .bind(await hashCode(code), data.text, today()).run();
  return reply(201, { code });
}

async function sendProgress(status, db, codeHash) {
  const row = await db.prepare('SELECT data, version FROM progress WHERE code_hash = ?').bind(codeHash).first();
  if (!row) return reply(404, { error: 'code' });
  return reply(status, { ...JSON.parse(row.data), version: row.version });
}

/** "version" is the one the browser had: if it is outdated, nothing is overwritten. */
async function update(request, db, codeHash) {
  const data = await readProgress(request);
  if (!data || !Number.isInteger(data.version)) return reply(400, { error: 'data' });

  const { meta } = await db
    .prepare('UPDATE progress SET data = ?, version = version + 1, updated = ? WHERE code_hash = ? AND version = ?')
    .bind(data.text, today(), codeHash, data.version).run();
  return meta.changes ? reply(200, { version: data.version + 1 }) : sendProgress(409, db, codeHash);
}

/** Reads and validates what the browser sends. Returns null if anything is wrong. */
async function readProgress(request) {
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return null;
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_BYTES) return null;

  let received;
  try {
    received = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
  const { owned, custom, version } = received ?? {};
  const isValidList = (list, max, isValid) => Array.isArray(list) && list.length <= max
    && list.every((x) => typeof x === 'string' && isValid(x)) && new Set(list).size === list.length;
  if (!isValidList(owned, MAX_OWNED, (id) => ID_PATTERN.test(id))) return null;
  if (!isValidList(custom, MAX_CUSTOM, (name) => name.length > 0 && name.length <= 200)) return null;
  return { text: JSON.stringify({ owned, custom }), version };
}

/** 16 random letters = 80 bits: impossible to guess. */
function newCode() {
  const random = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(random, (n) => ALPHABET[n % 32]).join('').match(/.{4}/g).join('-');
}

async function hashCode(code) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('');
}

/** Creating codes has a lower limit than saving. Without a limiter, everything passes. */
async function isRateLimited(request, env) {
  const limiter = request.method === 'POST' ? env.CREATE_LIMITER : env.LIMITER;
  if (!limiter) return false;
  const { success } = await limiter.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' });
  return !success;
}

const today = () => new Date().toISOString().slice(0, 10);

const reply = (status, data) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
