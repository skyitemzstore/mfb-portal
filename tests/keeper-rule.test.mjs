// Rule 4.3 (two keepers in the same round), checked against the rulebook's own examples.
// Run from the repo folder: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// assignCosts lives inside index.html, so pull its source out and build it here.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/function assignCosts\(sel\)\{[\s\S]*?\n\}/);
assert.ok(src, 'assignCosts not found in index.html');
const assignCosts = new Function(src[0] + '\nreturn assignCosts;')();

test('keepers in different rounds cost their own round', () => {
  assert.deepEqual(assignCosts([{ n: 'A', r: 3 }, { n: 'B', r: 7 }]), { A: 3, B: 7 });
});

test('2026 TDP: Tucker R1, Judge R2, Henderson R2 -> Henderson costs R3 (Round 1 taken)', () => {
  assert.deepEqual(
    assignCosts([{ n: 'Tucker', r: 1 }, { n: 'Judge', r: 2 }, { n: 'Henderson', r: 2 }]),
    { Tucker: 1, Judge: 2, Henderson: 3 });
});

test('2025 Seattle Hopefuls: three R10 keepers and Gilbert R9 cost Rounds 10, 9, 8 and 7', () => {
  const out = assignCosts([{ n: 'A', r: 10 }, { n: 'B', r: 10 }, { n: 'C', r: 10 }, { n: 'Gilbert', r: 9 }]);
  assert.deepEqual(Object.values(out).sort((a, b) => a - b), [7, 8, 9, 10]);
  assert.equal(out.Gilbert, 9);
});

test('two Round 1 keepers: the second takes the next later round', () => {
  assert.deepEqual(assignCosts([{ n: 'X', r: 1 }, { n: 'Y', r: 1 }]), { X: 1, Y: 2 });
});

test('no two keepers ever cost the same pick', () => {
  const out = assignCosts([1, 1, 1, 2, 2].map((r, i) => ({ n: 'P' + i, r })));
  assert.equal(new Set(Object.values(out)).size, 5);
});
