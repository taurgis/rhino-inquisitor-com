import test from 'node:test';
import assert from 'node:assert/strict';

import { classify, isDraftSource, isInert } from './deploy-scope.js';

const draft = '---\ntitle: "A"\ndraft: true\n---\nBody\n';
const live = '---\ntitle: "A"\ndraft: false\n---\nBody\n';

/** readAt over two in-memory trees. */
function trees(before, after) {
  return (rev, file) => {
    const tree = rev === 'B' ? before : after;
    return Object.hasOwn(tree, file) ? tree[file] : null;
  };
}

const P = 'src/content/posts/new-post';

test('draft front matter detection', () => {
  assert.equal(isDraftSource(draft), true);
  assert.equal(isDraftSource(live), false);
  assert.equal(isDraftSource('---\ndraft: true # wip\n---\n'), true);
  assert.equal(isDraftSource('no front matter\ndraft: true\n'), false);
  assert.equal(isDraftSource('---\ntitle: x\n---\ndraft: true\n'), false, 'only the front matter counts');
});

test('inert paths', () => {
  for (const f of ['docs/x.md', '.bonsai/research/a.md', '.mcp.json', 'AGENTS.md', 'scripts/gates/spelling-allow.txt', `${P}/prompts/hero.prompt.md`, 'scripts/ci/deploy-scope.test.js']) {
    assert.equal(isInert(f), true, f);
  }
  for (const f of ['hugo.toml', 'src/layouts/index.html', 'scripts/gates/check-spelling.js', '.github/workflows/deploy-pages.yml', 'package.json', `${P}/index.md`]) {
    assert.equal(isInert(f), false, f);
  }
});

test('new draft bundle with images and prompts: no deploy', () => {
  const files = [`${P}/index.md`, `${P}/shot.png`, `${P}/prompts/hero.prompt.md`, '.bonsai/research/x.md'];
  const r = classify(files, trees({}, { [`${P}/index.md`]: draft }), 'B', 'A');
  assert.equal(r.scope, 'docs');
  assert.equal(r.deployNeeded, false);
});

test('editing an existing draft: no deploy', () => {
  const r = classify([`${P}/index.md`], trees({ [`${P}/index.md`]: draft }, { [`${P}/index.md`]: draft + 'more' }), 'B', 'A');
  assert.equal(r.scope, 'docs');
});

test('publishing a draft deploys as content', () => {
  const r = classify([`${P}/index.md`, `${P}/hero.jpg`], trees({ [`${P}/index.md`]: draft }, { [`${P}/index.md`]: live }), 'B', 'A');
  assert.equal(r.scope, 'content');
  assert.equal(r.deployNeeded, true);
});

test('unpublishing a live post deploys as content', () => {
  const r = classify([`${P}/index.md`], trees({ [`${P}/index.md`]: live }, { [`${P}/index.md`]: draft }), 'B', 'A');
  assert.equal(r.scope, 'content');
});

test('deleting a live post deploys; deleting a draft does not', () => {
  assert.equal(classify([`${P}/index.md`], trees({ [`${P}/index.md`]: live }, {}), 'B', 'A').scope, 'content');
  assert.equal(classify([`${P}/index.md`], trees({ [`${P}/index.md`]: draft }, {}), 'B', 'A').scope, 'docs');
});

test('image added to a live bundle deploys', () => {
  const t = { [`${P}/index.md`]: live };
  assert.equal(classify([`${P}/new.png`], trees(t, t), 'B', 'A').scope, 'content');
});

test('section _index.md always deploys', () => {
  const f = 'src/content/posts/_index.md';
  assert.equal(classify([f], trees({ [f]: draft }, { [f]: draft }), 'B', 'A').scope, 'content');
});

test('draft plus a template change is full', () => {
  const r = classify([`${P}/index.md`, 'src/layouts/_default/single.html'], trees({}, { [`${P}/index.md`]: draft }), 'B', 'A');
  assert.equal(r.scope, 'full');
});

test('content file outside any bundle deploys', () => {
  assert.equal(classify(['src/content/stray.png'], trees({}, {}), 'B', 'A').scope, 'content');
});
