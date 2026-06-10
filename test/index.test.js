import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderFile } from '../index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('basic interpolation', () => {
  const render = renderFile('./fixtures/simple.txt');
  assert.equal(render({ greeting: 'hi' }), 'hi');
});

test('multiple variables', () => {
  const render = renderFile('./fixtures/multi-var.txt');
  assert.equal(render({ first: 'Jane', last: 'Doe' }), 'Jane Doe');
});

test('expression in template', () => {
  const render = renderFile('./fixtures/expression.txt');
  assert.equal(render({ items: ['a', 'b', 'c'] }), 'a, b, c');
});

test('no vars argument uses empty default', () => {
  const render = renderFile('./fixtures/no-vars.txt');
  assert.equal(render(), 'hello world');
});

test('relative path resolves against caller directory', () => {
  const render = renderFile('./fixtures/simple.txt');
  assert.equal(render({ greeting: 'caller-relative' }), 'caller-relative');
});

test('leading-slash path resolves against process.cwd()', () => {
  // paths starting with '/' are joined onto process.cwd(), not treated as fs-absolute
  const render = renderFile('/test/fixtures/simple.txt');
  assert.equal(render({ greeting: 'cwd-relative' }), 'cwd-relative');
});

test('caching returns the same function reference', () => {
  const first = renderFile('./fixtures/no-vars.txt');
  const second = renderFile('./fixtures/no-vars.txt');
  assert.equal(first, second);
});

test('missing file throws with path in message', () => {
  assert.throws(
    () => renderFile('./fixtures/does-not-exist.txt'),
    (err) => {
      assert.ok(err instanceof Error);
      assert.ok(err.message.includes('does-not-exist.txt'));
      return true;
    }
  );
});

test('template execution error includes filepath', () => {
  const render = renderFile('./fixtures/simple.txt');
  assert.throws(
    () => render({}),
    (err) => {
      assert.ok(err instanceof Error);
      assert.ok(err.message.includes('simple.txt'));
      return true;
    }
  );
});
