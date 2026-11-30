import { getStore } from '@edgeone/pages-blob';
import { route } from '../relay.js';

export default async function onRequest({request, env}) {
  const config = env ?? {};
  return route(request, () => getStore('zhixing-relay-v1'), {
    read: config.ZHIXING_READ_TOKEN ?? globalThis.process?.env?.ZHIXING_READ_TOKEN,
    write: config.ZHIXING_WRITE_TOKEN ?? globalThis.process?.env?.ZHIXING_WRITE_TOKEN,
  });
}
