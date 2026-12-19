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
