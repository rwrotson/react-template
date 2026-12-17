import { resolve } from 'node:path';

import { agentDocChain } from './agent-docs.ts';

const root = resolve(import.meta.dirname, '..');
const [path] = process.argv.slice(2);

if (path === undefined) {
  console.error('Usage: pnpm agent:docs <path>');
  process.exitCode = 1;
} else {
  const docs = agentDocChain(resolve(process.env['INIT_CWD'] ?? process.cwd(), path), root);
  console.log(docs.length > 0 ? docs.join('\n') : `No agent docs for ${path}`);
}
