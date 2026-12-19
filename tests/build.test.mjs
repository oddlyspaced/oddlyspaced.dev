import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const DIST = new URL('../dist/', import.meta.url);

/** Return the text of a file in dist/. */
export function read(path) {
  return readFileSync(new URL(path, DIST), 'utf8');
}

test('home page shows name and role', () => {
  const html = read('index.html');
  assert.match(html, /Hardik Srivastava/);
  assert.match(html, /Senior Engineer at Swish/);
});

import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

test('published post has a page', () => {
  const html = read('blog/hello-world/index.html');
  assert.match(html, /Hello, world/);
  assert.match(html, /class="katex"/);
});

test('drafts are excluded', () => {
  assert.equal(existsSync(new URL('blog/draft-example/', DIST)), false);
  assert.doesNotMatch(read('blog/index.html'), /Draft example/);
  assert.doesNotMatch(read('index.html'), /Draft example/);
});

test('posts sort newest first', () => {
  const html = read('blog/index.html');
  const newer = html.indexOf('Second post');
  const older = html.indexOf('Hello, world');
  assert.ok(newer !== -1 && older !== -1, 'both posts listed');
  assert.ok(newer < older, 'newer post comes first');
});

/** All CSS a built page uses: inline <style> blocks plus linked stylesheets. */
function pageCss(html) {
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const linked = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\/([^"]+)"/g)].map((m) => read(m[1]));
  return inline.concat(linked).join('\n');
}

test('pages load KaTeX css', () => {
  assert.match(pageCss(read('blog/hello-world/index.html')), /\.katex\s*\{/);
});

test('empty site builds', () => {
  const env = { ...process.env };
  delete env.TEST_FIXTURES;
  const r = spawnSync('pnpm', ['astro', 'build', '--outDir', 'dist-empty'], { cwd: ROOT, env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(new URL('dist-empty/index.html', new URL('../', import.meta.url)), 'utf8'), /No posts yet\./);
});

test('tag pages use slugs', () => {
  assert.match(read('tags/model-pruning/index.html'), /Hello, world/);
});

test('rss lists published posts only', () => {
  const xml = read('rss.xml');
  assert.match(xml, /Hello, world/);
  assert.match(xml, /Second post/);
  assert.doesNotMatch(xml, /Draft example/);
});

test('about page exists', () => {
  assert.match(read('about/index.html'), /Senior Engineer at Swish/);
});

test('sitemap exists', () => {
  assert.ok(existsSync(new URL('sitemap-index.xml', DIST)));
});
