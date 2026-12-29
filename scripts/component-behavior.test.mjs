import assert from 'node:assert/strict';
import test from 'node:test';
import { createValidation, normalizeRules } from '../packages/svelte/src/internal/validation.js';
import { currentPage, pageCount, paginationPages } from '../packages/svelte/src/internal/pagination.js';
import { createRowResizeObserver, virtualRange } from '../packages/svelte/src/internal/virtualRange.js';
import { sliderKeyValue, sliderValue } from '../packages/svelte/src/internal/slider.js';

test('a stale form response cannot undo newer field validation or clear', async () => {
  const updates = {};
  const form = createValidation(next => Object.assign(updates, next));
  const requests = [];
  const rules = normalizeRules({
    name: { asyncValidator: () => new Promise((resolve, reject) => requests.push({ resolve, reject })) },
    city: { required: true, message: 'Enter city' },
  });
  const slow = form.validate({ name: 'old', city: '' }, rules);
  const fast = form.validate({ name: 'new', city: '' }, rules, 'name');
  requests[1].resolve();
  assert.equal(await fast, true);
  requests[0].reject('Old error');
  assert.equal(await slow, false);
  assert.deepEqual(updates.name, { isValid: true, message: '' });
  assert.deepEqual(updates.city, { isValid: false, message: 'Enter city' });
  const pending = form.validate({ name: 'old' }, rules, 'name');
  form.clear(rules);
  requests[2].reject('Ignored after clear');
  assert.equal(await pending, false);
  assert.equal(updates.name.isValid, true);
  assert.equal(updates.city.isValid, true);
});

test('a partial failure clears the old message on a corrected field', async () => {
  const updates = {};
  const form = createValidation(next => Object.assign(updates, next));
  const rules = normalizeRules({ name: [{ required: true }], city: [{ required: true }] });
  assert.equal(await form.validate({}, rules), false);
  assert.equal(updates.name.isValid, false);
  assert.equal(await form.validate({ name: 'Ada' }, rules), false);
  assert.equal(updates.name.isValid, true);
  assert.equal(updates.city.isValid, false);
});

test('pagination retains the current page and uses gaps only for hidden runs', () => {
  assert.equal(pageCount(27, 0), 0);
  assert.equal(currentPage(3, 12), 3);
  assert.deepEqual(paginationPages(0, 3), []);
  for (let count = 1; count <= 40; count++) {
    for (const current of [0, 1, Math.ceil(count / 2), count, count + 2]) {
      for (const siblings of [0, 1, 3]) {
        for (const boundaries of [0, 1, 3]) {
          const pages = paginationPages(count, current, siblings, boundaries);
          const numbers = pages.filter(Number.isInteger);
          assert.ok(numbers.includes(currentPage(count, current)));
          assert.ok(numbers.every((page, i) => page >= 1 && page <= count &&
            (!i || (page > numbers[i - 1] && page - numbers[i - 1] !== 2))));
          assert.ok(pages.length <= Math.min(count, 2 * (boundaries + siblings) + 3));
        }
      }
    }
  }
});

test('slider arrows traverse an off-grid maximum and fractional steps in both directions', () => {
  assert.equal(sliderKeyValue('ArrowLeft', 10, 0, 10, 3), 9);
  assert.equal(sliderKeyValue('ArrowRight', 9, 0, 10, 3), 10);
  assert.equal(sliderKeyValue('ArrowLeft', 0.32, 0, 0.32, 0.1), 0.3);
  assert.equal(sliderKeyValue('ArrowLeft', 0.3, 0, 0.32, 0.1), 0.2);
  assert.equal(sliderValue(0.319, 0, 0.32, 0.1), 0.32);
  assert.equal(sliderValue(44, 0.5, 100.5, 10), 40.5);
});

test('virtual range matches the linear reference across fractional and zero-height rows', () => {
  let seed = 221;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  assert.deepEqual(virtualRange([0], 0, 320, 20), { start: 0, end: 0 });
  for (let trial = 0; trial < 4096; trial++) {
    const count = 1 + Math.floor(random() * 512);
    const prefix = [0];
    for (let row = 0; row < count; row++) {
      prefix.push(prefix[row] + (random() < 0.3 ? 0 : Math.floor(random() * 200) / 4));
    }
    const offset = trial % 2 ? prefix[Math.floor(random() * count)] : random() * (prefix[count] + 200);
    const viewport = Math.floor(random() * 800);
    const buffer = trial % 3 ? 0 : Math.floor(random() * 256);
    let start = 0;
    while (start < count - 1 && prefix[start + 1] < Math.max(0, offset - buffer)) start++;
    let end = start + 1;
    while (end < count && prefix[end] <= offset + viewport + buffer) end++;
    assert.deepEqual(virtualRange(prefix, offset, viewport, buffer), { start, end: Math.min(count, end + 1) });
  }
});

test('row measurements are coalesced and dropped on removal or disconnect', (t) => {
  let deliver;
  const frames = new Map();
  const calls = [];
  const globals = {
    ResizeObserver: class {
      constructor(callback) { deliver = callback; }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
    requestAnimationFrame(callback) {
      const id = frames.size;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) { frames.delete(id); },
  };
  for (const [name, implementation] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else delete globalThis[name];
    });
    globalThis[name] = implementation;
  }
  const observer = createRowResizeObserver((batch) => calls.push(batch));
  const a = {}, b = {};
  observer.observe(a);
  observer.observe(b);
  deliver([{ target: a, height: 30 }, { target: b, height: 50 }]);
  deliver([{ target: a, height: 60 }]);
  assert.equal(frames.size, 1);
  assert.deepEqual(calls, []);
  observer.unobserve(b);
  const flush = frames.get(0);
  frames.clear();
  flush();
  assert.deepEqual(calls, [[{ target: a, height: 60 }]]);
  deliver([{ target: a, height: 90 }]);
  observer.disconnect();
  assert.equal(frames.size, 0);
  assert.equal(calls.length, 1);
});
