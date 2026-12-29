import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const generator = 'scripts/generate-framework-packages.mjs';
const vue = 'packages/vue/src/index.ts';
const resolver = 'packages/vue/src/packages/resolver/index.ts';

function fixture(t) {
  // Keep ESM package lookup local and run only copies of the scaffolding tools.
  const base = path.join(root, 'output');
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(path.join(base, 'scaffold-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = (name) => path.join(dir, name);
  const read = (name) => readFileSync(file(name), 'utf8');
  const put = (name, content) => {
    mkdirSync(path.dirname(file(name)), { recursive: true });
    writeFileSync(file(name), content);
  };
  for (const name of [generator, 'scripts/new.mjs', 'scripts/templates', vue, resolver]) {
    cpSync(path.join(root, name), file(name), { recursive: true });
  }
  const run = (script, input = '', ...args) =>
    spawnSync(process.execPath, [file(script), ...args], { cwd: dir, encoding: 'utf8', input });
  return { file, read, put, run };
}

test('scaffolding checks aliases, destination files and registration before writing', (t) => {
  const { file, read, put, run } = fixture(t);
  const before = read(vue);
  const alias = run('scripts/new.mjs', 'AHeader\n');
  assert.notEqual(alias.status, 0);
  assert.match(alias.stderr, /already exported/);
  assert.equal(existsSync(file('packages/vue/src/packages/header')), false);
  put('packages/testground/src/demos/vue/reserved.vue', 'demo');
  assert.notEqual(run('scripts/new.mjs', 'AReserved\n').status, 0);
  assert.equal(existsSync(file('packages/vue/src/packages/reserved')), false);
  assert.equal(read(vue), before);
  const result = run('scripts/new.mjs', 'AReviewSample\n');
  assert.equal(result.status, 0, result.stderr);
  assert.match(read(vue), /const defaultComponentList = \[\s*ReviewSample,/);
  assert.match(read(vue), /ReviewSample as AReviewSample,/);
  assert.match(read(resolver), /'AReviewSample',/);
  assert.match(read(generator), /const components = \[\s*'ReviewSample',/);
  assert.match(read(generator), /export const ReviewSample = forwardRef/);
  assert.match(read('packages/vue/src/packages/reviewSample/index.ts'), /AReviewSample/);
  assert.match(read('packages/testground/src/demos/vue/reviewSample.vue'), /<AReviewSample>/);
});

test('generation detects all conflicts before altering files and preserves standalone components', (t) => {
  const { file, read, put, run } = fixture(t);
  const react = 'packages/react/src/index.tsx';
  const button = 'packages/svelte/src/components/Button.svelte';
  const badge = 'packages/svelte/src/components/Badge.svelte';
  for (const name of [react, button, badge]) put(name, 'maintained');
  const blocked = run(generator);
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr, /Refusing to overwrite 2 existing files/);
  assert.equal(existsSync(file('packages/react/src/types.ts')), false);
  for (const name of [react, button, badge]) assert.equal(read(name), 'maintained');
  const overwrite = run(generator, '', '--overwrite');
  assert.equal(overwrite.status, 0, overwrite.stderr);
  assert.notEqual(read(react), 'maintained');
  assert.notEqual(read(button), 'maintained');
  assert.equal(read(badge), 'maintained');
  assert.equal(run(generator).status, 0);
});
