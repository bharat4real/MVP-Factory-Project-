import {
  DECOR_ITEMS,
  STORY_DAYS,
  advanceDay,
  createInitialState,
  dealDayRound,
  purchaseDecor,
  scoreRecommendation,
} from './core.js';

const STORAGE_KEY = 'coastal_reads_state_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

let state = loadState();
let round = dealDayRound(state.day);
let customerIdx = 0;
let awaitingNext = false;

// Optional offline Web Audio ocean breeze generator (zero external MP3s)
let audioCtx = null;
let noiseNode = null;
let oceanOn = false;

function toggleOcean() {
  const btn = document.querySelector('#audio-toggle');
  if (oceanOn) {
    if (noiseNode) {
      try { noiseNode.stop(); } catch {}
      noiseNode = null;
    }
    oceanOn = false;
    btn.textContent = 'Ocean: Off';
    btn.setAttribute('aria-pressed', 'false');
    return;
  }
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.25;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.14;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
    noiseNode = src;
    oceanOn = true;
    btn.textContent = 'Ocean: On';
    btn.setAttribute('aria-pressed', 'true');
  } catch {
    btn.textContent = 'Ocean: N/A';
  }
}

function showFeedback(text, tier = '') {
  const box = document.querySelector('#feedback-box');
  box.textContent = text;
  box.className = `toast ${tier}`.trim();
}

function clearFeedback() {
  const box = document.querySelector('#feedback-box');
  box.className = 'toast hidden';
  box.textContent = '';
}

function renderWagonDecor() {
  for (const item of DECOR_ITEMS) {
    const el = document.querySelector(`#decor-${item.id}`);
    if (el) {
      el.classList.toggle('hidden', !state.unlockedDecor.includes(item.id));
    }
  }
  document.querySelector('#decor-count').textContent = `${state.unlockedDecor.length}/${DECOR_ITEMS.length}`;
}

function renderHeader() {
  const modeText = state.endlessUnlocked
    ? `Day ${state.day} · Endless Coastal`
    : `Day ${state.day} of ${STORY_DAYS} · Story`;
  document.querySelector('#mode-label').textContent = modeText;
  document.querySelector('#coins-pill').textContent = `${state.coins} coins`;
  document.querySelector('#hearts-pill').textContent = `${state.hearts} hearts`;
  document.querySelector('#town-name').textContent = round.town.name;
  document.querySelector('#town-vibe').textContent = round.town.vibe;
}

function renderShop() {
  const villagerCard = document.querySelector('#villager-card');
  const shelfGrid = document.querySelector('#shelf-grid');
  const doneCard = document.querySelector('#day-complete-card');

  if (customerIdx >= round.villagers.length) {
    villagerCard.classList.add('hidden');
    shelfGrid.innerHTML = '';
    doneCard.classList.remove('hidden');
    const storyDone = state.day === STORY_DAYS && !state.endlessUnlocked;
    document.querySelector('#day-complete-title').textContent = storyDone
      ? 'Story Chapter Complete — Endless Mode Unlocked!'
      : `Day ${state.day} at ${round.town.name} Complete`;
    document.querySelector('#day-complete-msg').textContent = storyDone
      ? `You’ve served ${state.servedTotal} coastal readers with ${state.perfectMatches} exact matches. Keep sailing forever with zero ads.`
      : `${state.servedTotal} readers served · ${state.perfectMatches} exact matches so far.`;
    return;
  }

  villagerCard.classList.remove('hidden');
  doneCard.classList.add('hidden');

  const villager = round.villagers[customerIdx];
  document.querySelector('#villager-name').textContent = `${villager.name} · ${villager.role}`;
  document.querySelector('#villager-progress').textContent = `Reader ${customerIdx + 1} of ${round.villagers.length}`;
  document.querySelector('#villager-clue').textContent = `“${villager.clue}”`;
  document.querySelector('#villager-tags').innerHTML = `
    <span class="tag">${villager.genre}</span>
    <span class="tag">${villager.mood}</span>
  `;

  shelfGrid.innerHTML = '';
  for (const book of round.shelf) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'book-btn';
    btn.disabled = awaitingNext;
    btn.innerHTML = `
      <div class="book-top">
        <strong>${book.title}</strong>
        <span class="book-author">${book.author}</span>
      </div>
      <p class="book-blurb">${book.blurb}</p>
      <div class="tags">
        <span class="tag">${book.genre}</span>
        <span class="tag">${book.mood}</span>
      </div>
    `;
    btn.addEventListener('click', () => handlePick(book));
    shelfGrid.appendChild(btn);
  }
}

function handlePick(book) {
  if (awaitingNext || customerIdx >= round.villagers.length) return;
  const villager = round.villagers[customerIdx];
  const res = scoreRecommendation(book, villager);

  state = {
    ...state,
    coins: state.coins + res.coins,
    hearts: state.hearts + res.hearts,
    servedTotal: state.servedTotal + 1,
    perfectMatches: state.perfectMatches + (res.tier === 'perfect' ? 1 : 0),
  };
  saveState(state);

  const stars = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
  showFeedback(`${stars} ${res.message} (+${res.coins} coins${res.hearts ? `, +${res.hearts} hearts` : ''})`, res.tier);

  customerIdx += 1;
  renderAll();
}

function renderDecor() {
  const list = document.querySelector('#decor-list');
  list.innerHTML = '';
  for (const item of DECOR_ITEMS) {
    const owned = state.unlockedDecor.includes(item.id);
    const canAfford = state.coins >= item.cost;
    const row = document.createElement('div');
    row.className = 'decor-row';
    row.innerHTML = `
      <div class="decor-info">
        <strong>${item.name}</strong>
        <span>${item.desc}</span>
      </div>
      <button type="button" class="buy-btn" ${owned || !canAfford ? 'disabled' : ''}>
        ${owned ? 'Placed' : `${item.cost} coins`}
      </button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      const result = purchaseDecor(state, item.id);
      if (!result.ok) {
        showFeedback(result.reason, '');
        return;
      }
      state = result.state;
      saveState(state);
      showFeedback(`Placed ${item.name} on your coastal bookshop wagon!`, 'perfect');
      renderAll();
    });
    list.appendChild(row);
  }
}

function renderAll() {
  renderHeader();
  renderWagonDecor();
  renderShop();
  renderDecor();
}

document.querySelector('#next-day-btn').addEventListener('click', () => {
  state = advanceDay(state);
  saveState(state);
  round = dealDayRound(state.day);
  customerIdx = 0;
  clearFeedback();
  renderAll();
});

document.querySelector('#tab-shop').addEventListener('click', () => {
  document.querySelector('#tab-shop').classList.add('active');
  document.querySelector('#tab-shop').setAttribute('aria-selected', 'true');
  document.querySelector('#tab-decor').classList.remove('active');
  document.querySelector('#tab-decor').setAttribute('aria-selected', 'false');
  document.querySelector('#panel-shop').classList.remove('hidden');
  document.querySelector('#panel-decor').classList.add('hidden');
});

document.querySelector('#tab-decor').addEventListener('click', () => {
  document.querySelector('#tab-decor').classList.add('active');
  document.querySelector('#tab-decor').setAttribute('aria-selected', 'true');
  document.querySelector('#tab-shop').classList.remove('active');
  document.querySelector('#tab-shop').setAttribute('aria-selected', 'false');
  document.querySelector('#panel-decor').classList.remove('hidden');
  document.querySelector('#panel-shop').classList.add('hidden');
});

document.querySelector('#audio-toggle').addEventListener('click', toggleOcean);

renderAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
