import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKS,
  DECOR_ITEMS,
  STORY_DAYS,
  VILLAGERS,
  advanceDay,
  createInitialState,
  dealDayRound,
  purchaseDecor,
  scoreRecommendation,
  seededShuffle,
} from '../../apps/coastal-reads/core.js';

test('seededShuffle is deterministic and preserves catalog length', () => {
  const a = seededShuffle(BOOKS, 135);
  const b = seededShuffle(BOOKS, 135);
  assert.deepEqual(a, b);
  assert.equal(a.length, BOOKS.length);
});

test('scoreRecommendation handles perfect, good, and polite miss tiers', () => {
  const book = BOOKS.find((b) => b.genre === 'Mystery' && b.mood === 'moody');
  const exact = VILLAGERS.find((v) => v.genre === 'Mystery' && v.mood === 'moody');
  const partial = VILLAGERS.find((v) => v.genre === 'Mystery' && v.mood !== 'moody');
  const miss = VILLAGERS.find((v) => v.genre !== 'Mystery' && v.mood !== 'moody');

  assert.equal(scoreRecommendation(book, exact).tier, 'perfect');
  assert.equal(scoreRecommendation(book, exact).stars, 3);
  assert.equal(scoreRecommendation(book, partial).tier, 'good');
  assert.equal(scoreRecommendation(book, partial).stars, 2);
  assert.equal(scoreRecommendation(book, miss).tier, 'miss');
  assert.equal(scoreRecommendation(book, miss).stars, 1);
});

test('dealDayRound always puts an exact match book on the shelf for every villager', () => {
  for (let day = 1; day <= 15; day++) {
    const round = dealDayRound(day);
    assert.equal(round.villagers.length, 3);
    assert.equal(round.shelf.length, 6);
    for (const v of round.villagers) {
      const hasExact = round.shelf.some((b) => b.genre === v.genre && b.mood === v.mood);
      assert.equal(hasExact, true, `Day ${day} missing exact match for ${v.name}`);
    }
  }
});

test('purchaseDecor enforces coin checks and prevents duplicate unlocks', () => {
  const initial = createInitialState();
  const lantern = DECOR_ITEMS.find((d) => d.id === 'storm_lantern');

  const tooExpensive = purchaseDecor(initial, lantern.id);
  assert.equal(tooExpensive.ok, false);

  const rich = { ...initial, coins: 100 };
  const bought = purchaseDecor(rich, lantern.id);
  assert.equal(bought.ok, true);
  assert.equal(bought.state.coins, 100 - lantern.cost);
  assert.ok(bought.state.unlockedDecor.includes(lantern.id));

  const dup = purchaseDecor(bought.state, lantern.id);
  assert.equal(dup.ok, false);
});

test('advanceDay transitions smoothly into Endless Coastal Mode after Day 12', () => {
  let state = { ...createInitialState(), day: STORY_DAYS };
  assert.equal(state.endlessUnlocked, false);
  state = advanceDay(state);
  assert.equal(state.day, STORY_DAYS + 1);
  assert.equal(state.endlessUnlocked, true);
});
