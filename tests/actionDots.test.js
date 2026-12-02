import test from 'node:test';
import assert from 'node:assert/strict';
import { actionDotKind, actionDotVisible, withinActionRadius } from '../src/interaction/actionDots.js';

test('a previously discovered proximity dot is still proximity-only', () => {
  const restoredMarker = { type: 'proximity', discovered: true };
  assert.equal(actionDotVisible(actionDotKind(restoredMarker), false, false), false);
  assert.equal(actionDotVisible(actionDotKind(restoredMarker), true, false), true);
});

test('persistent dots and the legacy visible alias remain visible without proximity', () => {
  for (const type of ['persistent', 'visible']) {
    assert.equal(actionDotVisible(actionDotKind({ type }), false, false), true);
  }
});

test('pointer distance uses a CSS-pixel circular radius, including the boundary', () => {
  const center = { x: 400, y: 300 };
  assert.equal(withinActionRadius({ x: 460, y: 380 }, center, 100), true);
  assert.equal(withinActionRadius({ x: 460, y: 381 }, center, 100), false);
  assert.equal(withinActionRadius({ x: 400, y: 300 }, center, 0), true);
});

test('keyboard focus reveals a proximity dot and blurring it hides it again', () => {
  assert.equal(actionDotVisible('proximity', false, true), true);
  assert.equal(actionDotVisible('proximity', false, false), false);
});


test('discovery dots promote to persistent after activation and restored discovery', () => {
  const kind = actionDotKind({ type: 'discovery' });
  assert.equal(kind, 'discovery');
  assert.equal(actionDotVisible(kind, false, false, false), false);
  assert.equal(actionDotVisible(kind, true, false, false), true);
  assert.equal(actionDotVisible(kind, false, true, false), true);
  assert.equal(actionDotVisible(kind, false, false, true), true);
  assert.equal(actionDotVisible('proximity', false, false, true), false);
});

test('undiscovered discovery and proximity dots share temporary visibility, with distinct categories', () => {
  assert.notEqual(actionDotKind({ type: 'discovery' }), actionDotKind({ type: 'proximity' }));
  for (const nearby of [false, true]) {
    for (const keyboard of [false, true]) {
      assert.equal(actionDotVisible('discovery', nearby, keyboard), actionDotVisible('proximity', nearby, keyboard));
    }
  }
});
