import { createHmac } from 'node:crypto';
import { getStore } from '@edgeone/pages-blob';
import { route, wikiObject } from '../relay.js';

export default function onRequest({request, env}) {
  const name = wikiObject(request.url);
  if (!name) return new Response(null, {status: 400, headers: {'Cache-Control':'private, no-store'}});
  const config = env ?? {};
  const masterWrite = config.ZHIXING_WRITE_TOKEN ?? globalThis.process?.env?.ZHIXING_WRITE_TOKEN;
  if (!/^[A-Za-z0-9_-]{43}$/.test(masterWrite ?? '')) return new Response(null, {status:503});
  const wikiWrite = createHmac('sha256', masterWrite).update('zhixing-wiki-publish-v1').digest('base64url');
  return route(request, () => getStore('zhixing-relay-v1'), {
    read: config.ZHIXING_READ_TOKEN ?? globalThis.process?.env?.ZHIXING_READ_TOKEN,
    write: wikiWrite,
  }, name, name === 'wiki-head.json');
}
