import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAR_LEVELS,
  COMMISSIONS,
  TOOLS,
  advanceFromToast,
  crankWinch,
  createInitialState,
  driveHoop,
  easeWinchTension,
  evaluateBarrel,
  getCommission,
  getNextCommissionId,
  placeStave,
  planeCroze,
  runWaterTest,
  selectCommission,
  stokeFire,
  unlockTool,
} from '../../apps/coopercraft-1890/core.js';

test('placeStave increments staves and advances to toast stage once full', () => {
  let state = createInitialState();
  const spec = getCommission(state.barrel.commissionId);
  assert.equal(state.barrel.stage, 'staves');

  state = placeStave(state, 6);
  assert.equal(state.barrel.stavesPlaced, 6);
  assert.equal(state.barrel.stage, 'staves');

  state = placeStave(state, spec.staves);
  assert.equal(state.barrel.stavesPlaced, spec.staves);
  assert.equal(state.barrel.stage, 'toast');
});

test('stokeFire and advanceFromToast enforce minimum steam/toast before winching', () => {
  let state = createInitialState();
  const spec = getCommission(state.barrel.commissionId);
  state = placeStave(state, spec.staves);

  const tooCold = advanceFromToast(state);
  assert.equal(tooCold.ok, false);

  state = stokeFire(state, 20);
  assert.ok(state.barrel.toastLevel >= 15);
  assert.ok(state.barrel.steamLevel > 0);

  const ready = advanceFromToast(state);
  assert.equal(ready.ok, true);
  assert.equal(ready.state.barrel.stage, 'winch');
});

test('full coopering pipeline completes barrel, awards florins, and records gallery', () => {
  let state = createInitialState();
  const spec = getCommission(state.barrel.commissionId);
  const charTarget = CHAR_LEVELS[spec.charId].target;

  state = placeStave(state, spec.staves);
  state = stokeFire(state, charTarget);
  state = advanceFromToast(state).state;

  while (state.barrel.stage === 'winch') {
    state = crankWinch(state, 25);
    state = easeWinchTension(state, 5);
  }
  assert.equal(state.barrel.stage, 'hoops');

  while (state.barrel.stage === 'hoops') {
    state = driveHoop(state, 40);
  }
  assert.equal(state.barrel.stage, 'croze');

  while (state.barrel.stage === 'croze') {
    state = planeCroze(state, 50);
  }
  assert.equal(state.barrel.stage, 'test');

  const prevFlorins = state.florins;
  state = runWaterTest(state);
  assert.equal(state.barrel.stage, 'complete');
  assert.equal(state.barrel.stars, 3);
  assert.equal(state.barrel.leakDrops, 0);
  assert.equal(state.completedCount, 1);
  assert.ok(state.florins > prevFlorins);
  assert.equal(state.gallery.length, 1);
});

test('unlockTool enforces florin balance and prevents duplicate unlocks', () => {
  const initial = createInitialState();
  const tool = TOOLS[0];

  const cantAfford = unlockTool(initial, tool.id);
  assert.equal(cantAfford.ok, false);

  const rich = { ...initial, florins: 200 };
  const bought = unlockTool(rich, tool.id);
  assert.equal(bought.ok, true);
  assert.equal(bought.state.florins, 200 - tool.cost);
  assert.ok(bought.state.unlockedTools.includes(tool.id));

  const dup = unlockTool(bought.state, tool.id);
  assert.equal(dup.ok, false);
});

test('evaluateBarrel gives adze bonus and selectCommission resets workbench', () => {
  const spec = COMMISSIONS[1];
  const barrel = {
    commissionId: spec.id,
    toastLevel: CHAR_LEVELS[spec.charId].target,
  };
  const baseEval = evaluateBarrel(barrel, []);
  const adzeEval = evaluateBarrel(barrel, ['adze']);
  assert.ok(adzeEval.earnedFlorins > baseEval.earnedFlorins);

  let state = createInitialState();
  const nextId = getNextCommissionId(state.barrel.commissionId);
  state = selectCommission(state, nextId);
  assert.equal(state.barrel.commissionId, nextId);
  assert.equal(state.barrel.stage, 'staves');
});
