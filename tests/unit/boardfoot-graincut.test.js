import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KERF_PRESETS,
  QUARTERS,
  SPECIES,
  addCutPart,
  addTallyItem,
  calculateBoardFeet,
  calculateTally,
  createInitialState,
  formatShoppingList,
  optimizeCuts1D,
  removeCutPart,
  removeTallyItem,
} from '../../apps/boardfoot-graincut/core.js';

test('calculateBoardFeet computes standard rough hardwood board feet and cost accurately', () => {
  // 4/4 (1") x 8" x 8' (96") x 2 boards = 10.67 BF raw
  const res = calculateBoardFeet({
    thicknessIn: 1.0,
    widthIn: 8,
    lengthFt: 8,
    lengthExtraIn: 0,
    quantity: 2,
    pricePerBF: 10,
    wastePercent: 15,
  });

  assert.equal(res.valid, true);
  assert.equal(res.singleBoardBF, 5.33);
  assert.equal(res.rawBF, 10.67);
  assert.equal(res.wasteBF, 1.6);
  assert.equal(res.totalBF, 12.27);
  assert.equal(res.rawCost, 106.67);
  assert.equal(res.totalCost, 122.67);
  assert.equal(res.linearFt, 16);
});

test('calculateBoardFeet supports lengthIn directly and rough quarter thickness', () => {
  const eightQuarter = QUARTERS.find((q) => q.id === '8/4');
  assert.equal(eightQuarter.thicknessIn, 2.0);

  // 2" x 6" x 72" / 144 = 6.00 BF exact
  const res = calculateBoardFeet({
    thicknessIn: eightQuarter.thicknessIn,
    widthIn: 6,
    lengthIn: 72,
    quantity: 1,
    pricePerBF: 11.5,
    wastePercent: 0,
  });

  assert.equal(res.rawBF, 6);
  assert.equal(res.totalBF, 6);
  assert.equal(res.totalCost, 69);
  assert.equal(res.lengthFt, 6);
});

test('calculateBoardFeet safely handles zero, negative, NaN, and extreme waste values', () => {
  const zero = calculateBoardFeet({
    thicknessIn: 0,
    widthIn: 8,
    lengthFt: 8,
    quantity: 2,
    pricePerBF: 9,
    wastePercent: 20,
  });
  assert.equal(zero.valid, false);
  assert.equal(zero.totalBF, 0);
  assert.equal(zero.totalCost, 0);

  const negative = calculateBoardFeet({
    thicknessIn: -2,
    widthIn: -5,
    lengthFt: -8,
    quantity: -3,
    pricePerBF: -10,
    wastePercent: 250,
  });
  assert.equal(negative.valid, false);
  assert.equal(negative.rawBF, 0);
  assert.equal(negative.wastePercent, 100);
  assert.equal(negative.totalCost, 0);

  const bad = calculateBoardFeet({
    thicknessIn: Number.NaN,
    widthIn: 'oops',
    lengthFt: Infinity,
    quantity: 1.9,
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.totalBF, 0);
});

test('calculateTally sums multiple board entries accurately', () => {
  const items = [
    { thicknessIn: 1, widthIn: 6, lengthFt: 8, quantity: 2, pricePerBF: 10, wastePercent: 0 }, // 8 BF, $80
    { thicknessIn: 2, widthIn: 6, lengthFt: 6, quantity: 1, pricePerBF: 12, wastePercent: 25 }, // 6 raw, 7.5 total, $90
  ];
  const tally = calculateTally(items);
  assert.equal(tally.itemCount, 2);
  assert.equal(tally.totalBoards, 3);
  assert.equal(tally.rawBF, 14);
  assert.equal(tally.wasteBF, 1.5);
  assert.equal(tally.totalBF, 15.5);
  assert.equal(tally.totalCost, 170);
  assert.equal(tally.avgPricePerBF, 10.97);
});

test('optimizeCuts1D packs cuts with First-Fit Decreasing and accounts for kerf and end trim', () => {
  const stdKerf = KERF_PRESETS.find((k) => k.id === '1/8').inches;
  // Usable length = 96 - 2*1 = 94"
  const plan = optimizeCuts1D({
    stockLengthIn: 96,
    kerfIn: stdKerf,
    endTrimIn: 1,
    parts: [
      { id: 'a', label: 'Long Rail', lengthIn: 48, qty: 2 },
      { id: 'b', label: 'Short Stile', lengthIn: 20, qty: 2 },
    ],
  });

  // Board 1: 48 + 0.125 + 20 + 0.125 + 20 = 88.25" <= 94"
  // Board 2: 48"
  assert.equal(plan.boardsNeeded, 2);
  assert.equal(plan.oversized.length, 0);
  assert.equal(plan.boards[0].cuts.length, 3);
  assert.equal(plan.boards[0].cuts[0].startIn, 1);
  assert.equal(plan.boards[0].cuts[0].endIn, 49);
  assert.equal(plan.boards[0].cuts[1].startIn, 49.125);
  assert.equal(plan.boards[0].kerfLossIn, 0.25);
  assert.equal(plan.boards[0].trimLossIn, 2);
  assert.equal(plan.boards[0].scrapIn, 5.75);
  assert.equal(plan.totalPartIn, 136);
  assert.equal(plan.boards[1].cuts.length, 1);
});

test('optimizeCuts1D flags exact kerf boundary without cramming an extra cut', () => {
  // Two 50" cuts cannot fit on a 100" board when blade kerf > 0
  const withKerf = optimizeCuts1D({
    stockLengthIn: 100,
    kerfIn: 0.125,
    endTrimIn: 0,
    parts: [{ id: 'x', label: 'Half', lengthIn: 50, qty: 2 }],
  });
  assert.equal(withKerf.boardsNeeded, 2);

  // Zero kerf allows both exact 50" halves on one 100" board
  const zeroKerf = optimizeCuts1D({
    stockLengthIn: 100,
    kerfIn: 0,
    endTrimIn: 0,
    parts: [{ id: 'x', label: 'Half', lengthIn: 50, qty: 2 }],
  });
  assert.equal(zeroKerf.boardsNeeded, 1);
  assert.equal(zeroKerf.yieldPct, 100);
});

test('optimizeCuts1D separates oversized parts safely without losing fitting parts', () => {
  const plan = optimizeCuts1D({
    stockLengthIn: 72,
    kerfIn: 0.125,
    endTrimIn: 2,
    parts: [
      { id: 'big', label: 'Bench Top', lengthIn: 70, qty: 1 }, // usable is 68"
      { id: 'ok', label: 'Cross Brace', lengthIn: 24, qty: 2 },
    ],
  });

  assert.equal(plan.usableLengthIn, 68);
  assert.equal(plan.oversized.length, 1);
  assert.equal(plan.oversized[0].label, 'Bench Top');
  assert.equal(plan.boardsNeeded, 1);
  assert.equal(plan.boards[0].cuts.length, 2);
});

test('state helpers add/remove tally items and cut parts immutably and format shopping list', () => {
  const initial = createInitialState();
  const species = SPECIES.find((s) => s.id === 'cherry');

  const addedTally = addTallyItem(initial, {
    speciesId: species.id,
    speciesName: species.name,
    quarterLabel: '5/4',
    thicknessIn: 1.25,
    widthIn: 6,
    lengthFt: 8,
    quantity: 1,
    pricePerBF: species.pricePerBF,
    wastePercent: 15,
  });
  assert.equal(addedTally.ok, true);
  assert.equal(addedTally.state.tally.length, initial.tally.length + 1);
  assert.equal(initial.tally.length, 1);

  const badTally = addTallyItem(initial, { thicknessIn: 1, widthIn: 0, lengthFt: 8, quantity: 1 });
  assert.equal(badTally.ok, false);

  const removedTally = removeTallyItem(addedTally.state, addedTally.entry.id);
  assert.equal(removedTally.tally.length, initial.tally.length);

  const addedPart = addCutPart(initial, { label: 'Shelf', lengthIn: 30, qty: 2 });
  assert.equal(addedPart.ok, true);
  assert.equal(addedPart.state.cutParts.length, initial.cutParts.length + 1);

  const removedPart = removeCutPart(addedPart.state, addedPart.entry.id);
  assert.equal(removedPart.cutParts.length, initial.cutParts.length);

  const summary = formatShoppingList(addedTally.state);
  assert.match(summary, /BoardFoot \/ GrainCut/);
  assert.match(summary, /ROUGH LUMBER TALLY/);
  assert.match(summary, /1D CUT PLAN/);
  assert.match(summary, /Cherry/);
});
