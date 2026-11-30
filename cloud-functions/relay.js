import { timingSafeEqual } from 'node:crypto';

const headers = {
  'Cache-Control': 'private, no-store',
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
};
const objectName = 'latest.json';
const limit = 512 * 1024;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

function status(code, extraHeaders) {
  return new Response(null, { status: code, headers: { ...headers, ...extraHeaders } });
}

function authorized(request, token) {
  const actual = Buffer.from(request.headers.get('Authorization') ?? '');
  const expected = Buffer.from('Bearer ' + token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function readEnvelope(request) {
  if (Number(request.headers.get('Content-Length')) > limit) return status(413);
  if (!request.body) return status(400);
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return status(413);
      }
      chunks.push(value);
    }
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, size)));
    if (data?.format !== 'zhixing-sealed-v1' ||
        typeof data.nonce !== 'string' || !/^[A-Za-z0-9_-]{16}$/.test(data.nonce) ||
        typeof data.ciphertext !== 'string' || !/^[A-Za-z0-9_-]{22,}$/.test(data.ciphertext) ||
        data.ciphertext.length % 4 === 1) return status(400);
    return JSON.stringify({ format: data.format, nonce: data.nonce, ciphertext: data.ciphertext });
  } catch {
    return status(400);
  } finally {
    reader.releaseLock();
  }
}

export async function route(request, openStore, keys) {
  if (!tokenPattern.test(keys.read ?? '') || !tokenPattern.test(keys.write ?? '') ||
      keys.read === keys.write) return status(503);
  const method = request.method;
  if (method !== 'GET' && method !== 'PUT') return status(405, { Allow: 'GET, PUT' });
  if (!authorized(request, method === 'GET' ? keys.read : keys.write)) return status(401);
  try {
    if (method === 'GET') {
      const value = await openStore().get(objectName, { type: 'text', consistency: 'strong' });
      return value == null ? status(404) : new Response(value, { headers });
    }
    const envelope = await readEnvelope(request);
    if (envelope instanceof Response) return envelope;
    await openStore().set(objectName, envelope);
    return status(204);
  } catch {
    return status(503);
  }
}
