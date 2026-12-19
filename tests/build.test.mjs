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
  assert.match(html, /Senior Engineer at (<a[^>]*>)?Swish/);
});

import { existsSync, writeFileSync, rmSync } from 'node:fs';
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
  // Build from an empty fixture folder, so real posts in src/content/blog never affect this test.
  const env = { ...process.env, TEST_FIXTURES: 'empty' };
  const probe = new URL('src/content/blog/__probe.md', new URL('../', import.meta.url));
  writeFileSync(probe, '---\ntitle: Probe\ndescription: x\ndate: 2026-01-01\n---\nx\n');
  try {
    const r = spawnSync('pnpm', ['astro', 'build', '--outDir', 'dist-empty'], { cwd: ROOT, env, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.match(readFileSync(new URL('dist-empty/index.html', new URL('../', import.meta.url)), 'utf8'), /No posts yet\./);
  } finally {
    rmSync(probe);
  }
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
  assert.match(read('about/index.html'), /Senior Engineer at (<a[^>]*>)?Swish/);
});

test('sitemap exists', () => {
  assert.ok(existsSync(new URL('sitemap-index.xml', DIST)));
});

test('posts in subfolders build', () => {
  assert.match(read('blog/notes/nested-post/index.html'), /Nested post/);
});

test('non-ASCII tags get working links', () => {
  const html = read('blog/hello-world/index.html');
  assert.doesNotMatch(html, /href="\/tags\/\/"/);
  assert.match(read('tags/推理/index.html'), /Hello, world/);
});

test('tags that share a slug list each post once', () => {
  const html = read('tags/c/index.html');
  assert.equal(html.split('/blog/second-post/').length - 1, 1);
});

test('404 page exists', () => {
  const html = read('404.html');
  assert.match(html, /Page not found/);
  assert.match(html, /oddlyspaced/);
});

test('pages load Inter', () => {
  assert.match(pageCss(read('index.html')), /Inter Variable/);
});

test('theme toggle exists', () => {
  assert.match(read('index.html'), /id="theme-toggle"/);
});

test('code blocks follow the theme', () => {
  assert.match(read('blog/hello-world/index.html'), /--shiki-dark/);
});

test('post shows reading time', () => {
  assert.match(read('blog/hello-world/index.html'), /\d+ min read/);
});

test('home page links socials', () => {
  const html = read('index.html');
  assert.match(html, /href="https:\/\/github\.com\/oddlyspaced"/);
  assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/srivastavahardik\/"/);
});

test('home page has an open source section after blogs', () => {
  const html = read('index.html');
  const blogs = html.indexOf('>Blogs<');
  const oss = html.indexOf('>Open source<');
  assert.ok(blogs > -1 && oss > blogs, 'Open source heading comes after Blogs');
  assert.match(html, /href="\/open-source\/"/);
});

test('open source page links contributions', () => {
  const html = read('open-source/index.html');
  assert.match(html, /DerpFest/);
  assert.match(html, /href="https:\/\/github\.com\/DerpFest-AOSP\/android_vendor_derpfest\/pull\/14"/);
  assert.match(html, /href="https:\/\/github\.com\/react\/react-native\/commit\/cc1d2853fb2b64adfb884cb30c8d22ce0260be15"/);
});

test('open source page groups contributions by year, newest first', () => {
  const html = read('open-source/index.html');
  const y2026 = html.indexOf('>2026</h2>');
  const derp = html.indexOf('>DerpFest<');
  const y2024 = html.indexOf('>2024</h2>');
  const rn = html.indexOf('>React Native<');
  assert.ok(y2026 > -1 && y2026 < derp && derp < y2024 && y2024 < rn, 'year headings precede their projects');
});

test('pages link the site icons and manifest', () => {
  const html = read('index.html');
  assert.match(html, /rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"/);
  assert.match(html, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
  assert.match(html, /rel="manifest" href="\/site\.webmanifest"/);
  for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest']) {
    assert.ok(existsSync(new URL(f, DIST)), `${f} exists`);
  }
  assert.doesNotMatch(read('favicon.svg'), /M50\.4 78\.5/, 'not the default Astro favicon');
});

test('blog page groups posts by month and year, newest first', () => {
  const html = read('blog/index.html');
  const dec = html.indexOf('>December 2026</h2>');
  const nov = html.indexOf('>November 2026</h2>');
  const nested = html.indexOf('>Nested post<');
  assert.ok(dec > -1 && nov > dec, 'December comes before November');
  assert.ok(nested > nov, 'a November post sits under November');
});

test('home page leads with the name as its main heading', () => {
  assert.match(read('index.html'), /<h1[^>]*>Hardik Srivastava<\/h1>/);
});

test('header has site navigation on every page', () => {
  for (const page of ['index.html', 'about/index.html', 'blog/index.html']) {
    const header = read(page).match(/<header class="site-header[^"]*"[\s\S]*?<\/header>/)[0];
    for (const href of ['/blog/', '/open-source/', '/about/']) {
      assert.match(header, new RegExp(`href="${href}"`), `${page} header links ${href}`);
    }
  }
});

test('home project titles link to the project itself', () => {
  assert.match(read('index.html'), /class="post-link" href="https:\/\/derpfest\.org\/"/);
});

const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('robots.txt allows crawling and points to the sitemap', () => {
  const robots = read('robots.txt');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Sitemap: https:\/\/oddlyspaced\.dev\/sitemap-index\.xml/);
});

test('llms.txt summarises the site and lists posts', () => {
  const llms = read('llms.txt');
  assert.match(llms, /^# Hardik Srivastava/);
  assert.match(llms, /\/blog\/hello-world\//);
  assert.match(llms, /oddlyspaced/);
});

test('home has Person and WebSite structured data', () => {
  const types = jsonLd(read('index.html')).flatMap((d) => d['@graph'] ?? [d]).map((n) => n['@type']);
  assert.ok(types.includes('Person') && types.includes('WebSite'), types.join(','));
});

test('posts have BlogPosting structured data and article meta', () => {
  const html = read('blog/hello-world/index.html');
  const post = jsonLd(html).flatMap((d) => d['@graph'] ?? [d]).find((n) => n['@type'] === 'BlogPosting');
  assert.ok(post, 'BlogPosting present');
  assert.equal(post.headline, 'Hello, world');
  assert.ok(post.datePublished.startsWith('2026-12-'));
  assert.match(html, /<meta property="og:type" content="article"/);
  assert.match(html, /<meta property="article:published_time"/);
});

test('pages have social preview tags', () => {
  const html = read('index.html');
  assert.match(html, /<meta property="og:image" content="https:\/\/oddlyspaced\.dev\/og\.png"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<meta property="og:url" content="https:\/\/oddlyspaced\.dev\/"/);
  assert.ok(existsSync(new URL('og.png', DIST)));
});

test('tag pages are noindex and left out of the sitemap', () => {
  assert.match(read('tags/test/index.html'), /<meta name="robots" content="noindex, follow"/);
  assert.doesNotMatch(read('sitemap-0.xml'), /\/tags\//);
});
