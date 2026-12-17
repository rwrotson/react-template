import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  AGENT_DOCS_DIR,
  agentDocChain,
  listAgentDocs,
  relativeLinks,
  resolveLink,
} from '../../scripts/agent-docs.ts';

const repoRoot = resolve(import.meta.dirname, '../..');

describe('agentDocChain', () => {
  let root: string;

  const touch = (path: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), '');
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'agent-docs-'));
    touch('docs/agents/src/index.md');
    touch('docs/agents/src/entities/index.md');
    touch('src/entities/note/api/http.ts');
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('lists the docs on the path of a file, outermost first', () => {
    expect(agentDocChain('src/entities/note/api/http.ts', root)).toEqual([
      'docs/agents/src/index.md',
      'docs/agents/src/entities/index.md',
    ]);
  });

  it('includes the doc of a directory itself', () => {
    expect(agentDocChain('src/entities', root)).toEqual([
      'docs/agents/src/index.md',
      'docs/agents/src/entities/index.md',
    ]);
  });

  it('accepts absolute paths inside the repository', () => {
    expect(agentDocChain(join(root, 'src/app.tsx'), root)).toEqual(['docs/agents/src/index.md']);
  });

  it('returns nothing for a path without docs', () => {
    expect(agentDocChain('scripts/x.ts', root)).toEqual([]);
    expect(agentDocChain('.', root)).toEqual([]);
  });

  it('rejects paths outside the repository', () => {
    expect(() => agentDocChain('../elsewhere.ts', root)).toThrow('outside the repository');
  });

  it('lists every doc file, skipping OS metadata files', () => {
    touch('docs/agents/.DS_Store');
    expect(listAgentDocs(root)).toEqual([
      'docs/agents/src/entities/index.md',
      'docs/agents/src/index.md',
    ]);
  });

  it('lists no docs when the docs directory is missing', () => {
    rmSync(join(root, 'docs'), { recursive: true });
    expect(listAgentDocs(root)).toEqual([]);
  });
});

describe('markdown links', () => {
  it('extracts relative targets without anchors', () => {
    expect(
      relativeLinks(
        '[a](../x.md#y) [b](https://e.com) [c](#top) [d](mailto:a@b.c) [e](y/index.md)',
      ),
    ).toEqual(['../x.md', 'y/index.md']);
  });

  it('resolves targets against the linking document', () => {
    expect(resolveLink('docs/agents/src/index.md', '../../architecture.md')).toBe(
      'docs/architecture.md',
    );
  });
});

describe('agent docs in this repository', () => {
  const docs = listAgentDocs(repoRoot);

  const isDirectory = (path: string): boolean =>
    existsSync(resolve(repoRoot, path)) && statSync(resolve(repoRoot, path)).isDirectory();

  it('mirror existing directories with one index.md each', () => {
    expect(docs.length).toBeGreaterThan(0);
    const invalid = docs.filter(
      (doc) =>
        !doc.endsWith('/index.md') || !isDirectory(dirname(doc.slice(AGENT_DOCS_DIR.length + 1))),
    );
    expect(invalid).toEqual([]);
  });

  it('cover every layer in src and leave no instructions there', () => {
    const layers = readdirSync(resolve(repoRoot, 'src'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    const missing = layers
      .map((layer) => `${AGENT_DOCS_DIR}/src/${layer}/index.md`)
      .filter((doc) => !docs.includes(doc));
    const leftover = layers
      .flatMap((layer) => [`src/${layer}/AGENTS.md`, `src/${layer}/CLAUDE.md`])
      .filter((path) => existsSync(resolve(repoRoot, path)));
    expect({ missing, leftover }).toEqual({ missing: [], leftover: [] });
  });

  it('link only to existing files', () => {
    const skills = readdirSync(resolve(repoRoot, '.claude/skills'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `.claude/skills/${entry.name}/SKILL.md`);
    const broken = ['AGENTS.md', ...docs, ...skills].flatMap((document) =>
      relativeLinks(readFileSync(resolve(repoRoot, document), 'utf8'))
        .filter((target) => !existsSync(resolve(repoRoot, resolveLink(document, target))))
        .map((target) => `${document} → ${target}`),
    );
    expect(broken).toEqual([]);
  });
});
