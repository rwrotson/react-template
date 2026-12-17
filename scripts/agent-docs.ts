import { existsSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

/** Directory that mirrors the repository tree with one `index.md` per documented directory. */
export const AGENT_DOCS_DIR = 'docs/agents';

const toPosix = (path: string): string => path.split(sep).join('/');

/** Lists the agent docs that apply to a path, outermost first, as repository-relative paths. */
export function agentDocChain(path: string, root: string): string[] {
  const target = resolve(root, path);
  const relativePath = relative(root, target);
  if (relativePath.startsWith('..') || isAbsolute(relativePath)) {
    throw new Error(`${path} is outside the repository`);
  }
  const segments = relativePath === '' ? [] : toPosix(relativePath).split('/');
  const isDirectory = existsSync(target) && statSync(target).isDirectory();
  const directories = isDirectory ? segments : segments.slice(0, -1);
  return directories
    .map((_, index) => `${AGENT_DOCS_DIR}/${directories.slice(0, index + 1).join('/')}/index.md`)
    .filter((doc) => existsSync(resolve(root, doc)));
}

/** Lists every file under the agent docs directory, as repository-relative paths. */
export function listAgentDocs(root: string): string[] {
  const walk = (directory: string): string[] =>
    readdirSync(resolve(root, directory), { withFileTypes: true }).flatMap((entry) => {
      // Skip OS metadata files such as .DS_Store.
      if (!entry.isDirectory() && entry.name.startsWith('.')) return [];
      const path = `${directory}/${entry.name}`;
      return entry.isDirectory() ? walk(path) : [path];
    });
  return existsSync(resolve(root, AGENT_DOCS_DIR)) ? walk(AGENT_DOCS_DIR).sort() : [];
}

/** Lists the relative link targets in a markdown document, without anchors. */
export function relativeLinks(markdown: string): string[] {
  return [...markdown.matchAll(/\]\(([^)\s]+)\)/g)]
    .map(([, target = '']) => target.split('#')[0] ?? '')
    .filter((target) => target !== '' && !/^[a-z]+:/i.test(target));
}

/** Resolves a link from a repository-relative document to a repository-relative path. */
export function resolveLink(document: string, target: string): string {
  return toPosix(join(document, '..', target));
}
