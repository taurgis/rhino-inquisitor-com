#!/usr/bin/env node
/**
 * Decide how much of the deploy pipeline a push to `main` needs.
 *
 * Usage: node scripts/ci/deploy-scope.js <before-sha> <after-sha>
 *
 * Prints one JSON object: { scope, deployNeeded, reasons, counts }.
 *
 *   docs    — nothing the published site is built from changed: repo meta and
 *             agent tooling, gate allowlists, image-prompt working notes, and
 *             page bundles that are `draft: true` both before and after the
 *             push. No build, no gates, no deploy.
 *   content — the only site-affecting changes are published content under
 *             src/content/ (or a draft being published or unpublished).
 *             Build + url/seo/a11y gates + deploy.
 *   full    — anything else (templates, CSS, config, scripts, workflows,
 *             static assets, url-data, dependencies). Full gate suite.
 *
 * Anything this script cannot judge confidently falls back to `full`.
 * Hugo builds with buildDrafts = false (hugo.toml), so a draft page, its
 * bundle resources, and anything only it references never reach public/.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Paths the Hugo build never reads. Keep in sync with `paths-ignore` in deploy-pages.yml (which may list a subset, never more). */
export const INERT_PATTERNS = [
  /^(docs|monitoring|\.bonsai|\.claude|\.agents|\.cursor|\.serena|\.githooks)\//,
  /^\.github\/(instructions|agents|skills)\//,
  /^(README\.md|LICENSE|SECURITY\.md|AGENTS\.md|CLDAUDE\.md|skills-lock\.json|\.gitignore|\.claudeignore|\.mcp\.json|\.bonsai\.json|\.markdownlint-cli2\.jsonc)$/,
  // Gate inputs that change what a gate accepts, never what is built. The
  // pre-commit hook runs these gates on staged content; the next deploying
  // push re-runs them on everything.
  /^scripts\/gates\/(spelling-allow\.txt|external-link-domains\.js)$/,
  /^scripts\/.*\.test\.js$/,
  // Image-generation prompt files: page-bundle working notes that no
  // template references, so Hugo never publishes them.
  /^src\/content\/.*\/prompts\/[^/]+\.prompt\.md$/
];

const CONTENT_PREFIX = 'src/content/';

export function isInert(file) {
  return INERT_PATTERNS.some((pattern) => pattern.test(file));
}

/** True when the YAML front matter of `source` sets draft: true. */
export function isDraftSource(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!match) return false;
  return /^draft:\s*(true|"true"|'true')\s*(#.*)?$/m.test(match[1]);
}

/**
 * The page a content file belongs to: the file itself for a Markdown page,
 * otherwise the nearest leaf bundle's index.md. Returns candidate index paths
 * from the file's directory upwards; the caller picks the first that exists.
 */
export function pageCandidates(file) {
  // A Markdown file is its own page (index.md, _index.md, or a single-file page).
  if (/\.md$/.test(file)) return [file];
  const candidates = [];
  let dir = path.posix.dirname(file);
  while (dir.startsWith(CONTENT_PREFIX.slice(0, -1)) && dir !== CONTENT_PREFIX.slice(0, -1)) {
    candidates.push(`${dir}/index.md`);
    dir = path.posix.dirname(dir);
  }
  return candidates;
}

/**
 * Classify one changed content file.
 * `readAt(rev, file)` returns the file's text at `rev`, or null if absent.
 * Returns 'draft' (no effect on output) or 'content'.
 */
export function classifyContentFile(file, readAt, before, after) {
  const candidates = pageCandidates(file);
  for (const page of candidates) {
    const old = readAt(before, page);
    const now = readAt(after, page);
    if (old === null && now === null) continue; // not this level
    if (path.posix.basename(page) === '_index.md') return 'content';
    // A side that does not exist counts as unbuilt, like a draft: a new draft
    // bundle, or a deleted one that was a draft, changes nothing either.
    const oldDraft = old === null || isDraftSource(old);
    const nowDraft = now === null || isDraftSource(now);
    return oldDraft && nowDraft ? 'draft' : 'content';
  }
  return 'content'; // not inside any page bundle we can identify
}

export function classify(changedFiles, readAt, before, after) {
  const counts = { inert: 0, draft: 0, content: 0, full: 0 };
  const reasons = [];
  for (const file of changedFiles) {
    let kind;
    if (isInert(file)) kind = 'inert';
    else if (file.startsWith(CONTENT_PREFIX)) kind = classifyContentFile(file, readAt, before, after);
    else kind = 'full';
    counts[kind] += 1;
    if (kind === 'full' || kind === 'content') reasons.push(`${kind}: ${file}`);
  }
  let scope = 'docs';
  if (counts.full > 0) scope = 'full';
  else if (counts.content > 0) scope = 'content';
  return { scope, deployNeeded: scope !== 'docs', counts, reasons: reasons.slice(0, 20) };
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

function main() {
  const [before, after] = process.argv.slice(2);
  const fallback = (why) => {
    process.stdout.write(`${JSON.stringify({ scope: 'full', deployNeeded: true, counts: {}, reasons: [why] })}\n`);
  };
  if (!before || !after || /^0+$/.test(before)) return fallback('no usable before commit');
  try {
    git(['cat-file', '-e', `${before}^{commit}`]);
  } catch {
    return fallback(`before commit ${before} not available`);
  }
  // --no-renames: a move is a delete plus an add, and both sides get judged.
  const changed = git(['diff', '--name-only', '--no-renames', before, after]).split('\n').filter(Boolean);
  if (changed.length === 0) return fallback('empty diff');
  const cache = new Map();
  const readAt = (rev, file) => {
    const key = `${rev}:${file}`;
    if (!cache.has(key)) {
      let text = null;
      try {
        text = git(['show', key]);
      } catch {
        text = null;
      }
      cache.set(key, text);
    }
    return cache.get(key);
  };
  const result = classify(changed, readAt, before, after);
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
