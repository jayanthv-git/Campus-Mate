import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

await mkdir('.taste-skill', { recursive: true });
await build({
  stdin: {
    contents:
      "export { useCampusStore } from './src/stores/campusStore'; export { useNavigation } from './src/stores/navigationStore'; export { sceneMotion, runtime } from './src/config/scene';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: '.taste-skill/phase2-test.mjs',
});

const { useCampusStore, useNavigation, sceneMotion, runtime } = await import('../.taste-skill/phase2-test.mjs');
const wait = () => new Promise((r) => setTimeout(r, 40));

test('moduleView transition updates sceneMotion cleanly', async () => {
  runtime.reduced = true;
  useNavigation.getState().setModuleView(1);
  await wait();
  assert.equal(useNavigation.getState().moduleView, 1);
  assert.equal(sceneMotion.moduleView, 1);
  useNavigation.getState().setModuleView(0);
  await wait();
  assert.equal(sceneMotion.moduleView, 0);
});

test('campusStore supports local demo interactions across modules', () => {
  const store = () => useCampusStore.getState();

  const initialRem = store().reminders.length;
  store().addReminder('Review DSA trees', 'Today · 7 PM', 'high');
  assert.equal(store().reminders.length, initialRem + 1);

  store().addToCart('food-01');
  const order = store().placeSimulatedOrder();
  assert.ok(order && order.token.startsWith('#C-'));
  assert.equal(store().cart.length, 0);

  const initialSug = store().suggestions.length;
  store().addSuggestion({
    title: 'Extend innovation lab weekend access',
    body: 'Students working on hackathon hardware builds need Saturday evening access.',
    category: 'Campus facilities',
    anonymous: true,
  });
  assert.equal(store().suggestions.length, initialSug + 1);
  assert.equal(store().suggestions[0].authorLabel, 'Anonymous Student');
});
