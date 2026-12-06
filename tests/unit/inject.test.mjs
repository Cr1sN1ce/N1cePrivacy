import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { root } from '../../scripts/project.mjs';

const script = readFileSync(root + 'src/inject.js', 'utf8');

function setup() {
  const document = Object.assign(new EventTarget(), {
    hidden: true, visibilityState: 'hidden', hasFocus: () => false,
  });
  return { document, window: new EventTarget(), console };
}

test('preserves existing overrides and blocked events on repeat execution', () => {
  const context = setup();
  runInNewContext(script, context);
  runInNewContext(script, context);

  assert.equal(context.document.hidden, false);
  assert.equal(context.document.visibilityState, 'visible');
  assert.equal(context.document.hasFocus(), true);
  for (const target of [context.document, context.window]) {
    for (const type of ['visibilitychange', 'webkitvisibilitychange', 'blur', 'focusout', 'pagehide', 'freeze']) {
      let ran = false;
      target.addEventListener(type, () => { ran = true; });
      target.dispatchEvent(new Event(type));
      assert.equal(ran, false, type);
    }
    let control = false;
    target.addEventListener('click', () => { control = true; });
    target.dispatchEvent(new Event('click'));
    assert.equal(control, true);
  }
});

test('a failed property override leaves the other overrides operational', () => {
  const context = { ...setup(), console: { warn() {} } };
  Object.defineProperty(context.document, 'hidden', { configurable: false });
  assert.doesNotThrow(() => runInNewContext(script, context));
  assert.equal(context.document.hidden, true);
  assert.equal(context.document.visibilityState, 'visible');
  assert.equal(context.document.hasFocus(), true);
});
