import {
  CHAR_LEVELS,
  COMMISSIONS,
  STAGES,
  TOOLS,
  advanceFromToast,
  crankWinch,
  createInitialState,
  driveHoop,
  easeWinchTension,
  getCommission,
  getNextCommissionId,
  placeStave,
  planeCroze,
  runWaterTest,
  selectCommission,
  stokeFire,
  unlockTool,
} from './core.js';

const SAVE_KEY = 'coopercraft-1890-save-v1';
const THEME_KEY = 'coopercraft-1890-theme-v1';

let state = loadState();
let audioOn = false;
let audioCtx = null;
let animFrame = 0;
let particles = [];
let hammerFlash = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      barrel: {
        ...base.barrel,
        ...(parsed.barrel || {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

const el = {
  florinsPill: document.getElementById('florins-pill'),
  barrelsPill: document.getElementById('barrels-pill'),
  ordersCount: document.getElementById('orders-count'),
  subtitle: document.getElementById('commission-subtitle'),
  audioToggle: document.getElementById('audio-toggle'),
  themeToggle: document.getElementById('theme-toggle'),
  tabs: Array.from(document.querySelectorAll('[role="tab"]')),
  panels: {
    workshop: document.getElementById('panel-workshop'),
    commissions: document.getElementById('panel-commissions'),
    tools: document.getElementById('panel-tools'),
  },
  canvas: document.getElementById('workshop-canvas'),
  stageTitle: document.getElementById('stage-title'),
  stageMetric: document.getElementById('stage-metric'),
  stepDots: document.getElementById('step-dots'),
  benchNote: document.getElementById('bench-note'),
  toast: document.getElementById('status-toast'),
  ctrls: {
    staves: document.getElementById('ctrl-staves'),
    toast: document.getElementById('ctrl-toast'),
    winch: document.getElementById('ctrl-winch'),
    hoops: document.getElementById('ctrl-hoops'),
    croze: document.getElementById('ctrl-croze'),
    test: document.getElementById('ctrl-test'),
    complete: document.getElementById('ctrl-complete'),
  },
  toastPct: document.getElementById('toast-pct'),
  toastTargetLabel: document.getElementById('toast-target-label'),
  toastBand: document.getElementById('toast-band'),
  toastFill: document.getElementById('toast-fill'),
  aromaNote: document.getElementById('aroma-note'),
  winchPct: document.getElementById('winch-pct'),
  tensionPct: document.getElementById('tension-pct'),
  winchFill: document.getElementById('winch-fill'),
  hoopLabel: document.getElementById('hoop-label'),
  hoopPct: document.getElementById('hoop-pct'),
  hoopFill: document.getElementById('hoop-fill'),
  crozePct: document.getElementById('croze-pct'),
  crozeFill: document.getElementById('croze-fill'),
  completeSummary: document.getElementById('complete-summary'),
  commissionsList: document.getElementById('commissions-list'),
  toolsList: document.getElementById('tools-list'),
  galleryList: document.getElementById('gallery-list'),
};

const ctx = el.canvas.getContext('2d');

function showToast(msg, ok = false) {
  if (!msg) {
    el.toast.className = 'toast hidden';
    el.toast.textContent = '';
    return;
  }
  el.toast.className = ok ? 'toast ok' : 'toast';
  el.toast.textContent = msg;
}

function ensureAudio() {
  if (!audioOn) return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) audioCtx = new AudioCtor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'triangle', gainPeak = 0.08, slideTo = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playWoodClack() {
  playTone(210, 0.08, 'triangle', 0.09, 120);
}

function playFireCrackle() {
  playTone(140, 0.14, 'sawtooth', 0.04, 70);
  setTimeout(() => playTone(620, 0.05, 'sine', 0.03, 280), 40);
}

function playWinchRatchet() {
  playTone(320, 0.05, 'square', 0.04, 240);
  setTimeout(() => playTone(440, 0.04, 'square', 0.03, 360), 55);
}

function playHammerRing() {
  playTone(165, 0.22, 'triangle', 0.11, 95);
  playTone(760, 0.28, 'sine', 0.05, 580);
}

function playPlaneScrape() {
  playTone(260, 0.12, 'sawtooth', 0.04, 340);
}

function playWaterSeal(stars) {
  playTone(392, 0.18, 'sine', 0.07, 523);
  if (stars >= 2) setTimeout(() => playTone(523, 0.2, 'sine', 0.07, 659), 110);
  if (stars === 3) setTimeout(() => playTone(659, 0.26, 'sine', 0.08, 784), 220);
}

function spawnEmbers(count, color = '#f59e0b', vy = -1.5) {
  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: 220 + Math.random() * 80,
      y: 208 + Math.random() * 14,
      vx: (Math.random() - 0.5) * 1.4,
      vy: vy - Math.random() * 1.6,
      life: 1,
      size: 2 + Math.random() * 2.5,
      color,
    });
  }
}

function lerpColor(a, b, t) {
  const clamp = Math.max(0, Math.min(1, t));
  const ar = parseInt(a.slice(1, 3), 16);
  const ag = parseInt(a.slice(3, 5), 16);
  const ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16);
  const bg = parseInt(b.slice(3, 5), 16);
  const bb = parseInt(b.slice(5, 7), 16);
  const r = Math.round(ar + (br - ar) * clamp);
  const g = Math.round(ag + (bg - ag) * clamp);
  const bl = Math.round(ab + (bb - ab) * clamp);
  return `rgb(${r}, ${g}, ${bl})`;
}

function getStaveWoodColor(toastLevel) {
  if (toastLevel <= 50) {
    return lerpColor('#cca06c', '#8d4f25', toastLevel / 50);
  }
  return lerpColor('#8d4f25', '#3b2114', (toastLevel - 50) / 50);
}

function drawScene() {
  const w = el.canvas.width;
  const h = el.canvas.height;
  const { barrel } = state;
  const spec = getCommission(barrel.commissionId);

  ctx.clearRect(0, 0, w, h);

  // Cooperage timber backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#231710');
  bgGrad.addColorStop(0.75, '#332116');
  bgGrad.addColorStop(1, '#1a110b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle plank lines
  ctx.strokeStyle = 'rgba(255, 224, 190, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 65) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 212);
    ctx.stroke();
  }

  // Workbench floor
  ctx.fillStyle = '#4a3120';
  ctx.fillRect(0, 212, w, h - 212);
  ctx.fillStyle = '#62422c';
  ctx.fillRect(0, 212, w, 4);

  // Brazier glow when in toast stage or embers active
  const cx = w / 2;
  const baseY = 204;
  if (barrel.stage === 'toast' || barrel.toastLevel > 0) {
    const glowAlpha = barrel.stage === 'toast' ? 0.32 + Math.sin(animFrame * 0.09) * 0.08 : 0.12;
    const rad = ctx.createRadialGradient(cx, baseY + 6, 8, cx, baseY + 6, 110);
    rad.addColorStop(0, `rgba(249, 115, 22, ${glowAlpha})`);
    rad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(cx - 120, 90, 240, 140);

    // Iron brazier basket
    ctx.fillStyle = '#2d3136';
    ctx.fillRect(cx - 42, baseY - 2, 84, 12);
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Barrel geometry
  const topY = 46;
  const botY = 196;
  const shownStaves = barrel.stage === 'staves' ? barrel.stavesPlaced : spec.staves;
  const bend = barrel.stage === 'staves' || barrel.stage === 'toast'
    ? 0
    : barrel.stage === 'winch'
      ? barrel.winchProgress / 100
      : 1;

  const topHalfW = 46;
  const botHalfW = 46 + (1 - bend) * 26;
  const bellyBulge = bend * 20;
  const woodColor = getStaveWoodColor(barrel.toastLevel);

  // Draw staves
  if (shownStaves > 0) {
    const visibleSlots = Math.min(11, Math.max(2, Math.ceil((shownStaves / spec.staves) * 11)));
    const staveSpan = (topHalfW * 2) / 11;
    for (let i = 0; i < visibleSlots; i += 1) {
      const t = (i / 10) * 2 - 1; // -1..1
      const xTop = cx + t * topHalfW;
      const xBot = cx + t * botHalfW;
      const xMid = cx + t * (topHalfW + bellyBulge);
      const sw = staveSpan * 0.92;

      ctx.fillStyle = woodColor;
      ctx.strokeStyle = '#2b180d';
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(xTop - sw / 2, topY);
      ctx.quadraticCurveTo(xMid - sw / 2, (topY + botY) / 2, xBot - sw / 2, botY);
      ctx.lineTo(xBot + sw / 2, botY);
      ctx.quadraticCurveTo(xMid + sw / 2, (topY + botY) / 2, xTop + sw / 2, topY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Empty wooden catch hoop waiting for staves
    ctx.strokeStyle = '#9c6b3f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, topY + 12, 48, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Catch hoop during stave/toast/winch
  if (barrel.stage === 'staves' || barrel.stage === 'toast' || barrel.stage === 'winch') {
    ctx.strokeStyle = '#a47549';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, topY + 10, topHalfW + 3, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Steel windlass cable during winch
  if (barrel.stage === 'winch') {
    const cableY = botY - 26;
    const cableHalfW = botHalfW - 4;
    ctx.strokeStyle = barrel.winchTension > 70 ? '#f59e0b' : '#94a3b8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - cableHalfW, cableY);
    ctx.lineTo(cx + cableHalfW, cableY);
    ctx.stroke();
    // Windlass crank post on right
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx + 95, 118, 14, 94);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + cableHalfW, cableY);
    ctx.lineTo(cx + 95, 160);
    ctx.stroke();
  }

  // Forged Iron Hoops
  const hoopPositions = spec.hoops === 4
    ? [topY + 16, topY + 46, botY - 46, botY - 16]
    : [topY + 14, topY + 38, topY + 64, botY - 64, botY - 38, botY - 14];

  const seatedCount = barrel.stage === 'hoops'
    ? barrel.hoopIndex
    : ['croze', 'test', 'complete'].includes(barrel.stage)
      ? spec.hoops
      : 0;

  for (let i = 0; i < hoopPositions.length; i += 1) {
    const isSeated = i < seatedCount;
    const isCurrent = barrel.stage === 'hoops' && i === barrel.hoopIndex;
    if (!isSeated && !isCurrent) continue;

    let hy = hoopPositions[i];
    if (isCurrent) {
      hy = hy - (1 - barrel.hoopProgress / 100) * 18;
    }
    const normY = Math.abs((hy - (topY + botY) / 2) / ((botY - topY) / 2));
    const halfW = topHalfW + bellyBulge * (1 - normY * normY) + 3;

    ctx.fillStyle = isCurrent && hammerFlash > 0 ? '#9ca3af' : '#373b41';
    ctx.strokeStyle = '#181a1d';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - halfW, hy - 4, halfW * 2, 8);
    ctx.strokeRect(cx - halfW, hy - 4, halfW * 2, 8);
  }

  // Croze & Barrel Heads
  if (barrel.stage === 'croze' || barrel.stage === 'test' || barrel.stage === 'complete') {
    const headAlpha = barrel.stage === 'croze' ? barrel.crozeProgress / 100 : 1;
    ctx.fillStyle = `rgba(196, 145, 92, ${0.35 + headAlpha * 0.65})`;
    ctx.strokeStyle = '#3b2114';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, topY + 2, topHalfW - 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Water seal fill shimmer
  if (barrel.stage === 'complete') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, topY + 2, topHalfW - 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles (embers, sparks, water droplets)
  particles = particles.filter((p) => p.life > 0.04);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life *= 0.94;
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (hammerFlash > 0) hammerFlash -= 1;
}

function tickCanvas() {
  animFrame += 1;
  if (state.barrel.stage === 'toast' && animFrame % 6 === 0) {
    spawnEmbers(1, '#fb923c', -1.2);
  }
  drawScene();
  requestAnimationFrame(tickCanvas);
}

function renderWorkshop() {
  const { barrel } = state;
  const spec = getCommission(barrel.commissionId);
  const charSpec = CHAR_LEVELS[spec.charId];

  el.florinsPill.textContent = `${state.florins} fl`;
  el.barrelsPill.textContent = `${state.completedCount} casks`;
  el.ordersCount.textContent = `${state.completedIds.length}/${COMMISSIONS.length}`;
  el.subtitle.textContent = `${spec.name} · ${spec.origin}`;
  el.benchNote.textContent = spec.note;

  // Step dots
  const stageIdx = Math.min(5, STAGES.indexOf(barrel.stage));
  el.stepDots.innerHTML = '';
  for (let i = 0; i < 6; i += 1) {
    const dot = document.createElement('div');
    dot.className = 'step-dot';
    if (barrel.stage === 'complete' || i < stageIdx) dot.classList.add('done');
    else if (i === stageIdx) dot.classList.add('active');
    el.stepDots.appendChild(dot);
  }

  // Hide all stage controls
  for (const node of Object.values(el.ctrls)) {
    node.classList.add('hidden');
  }
  el.ctrls[barrel.stage].classList.remove('hidden');

  if (barrel.stage === 'staves') {
    el.stageTitle.textContent = '1. Raise White Oak Staves';
    el.stageMetric.textContent = `${barrel.stavesPlaced} / ${spec.staves} staves`;
  } else if (barrel.stage === 'toast') {
    el.stageTitle.textContent = '2. Toast & Steam Over Oak Fire';
    el.stageMetric.textContent = `${Math.round(barrel.toastLevel)}% char`;
    el.toastPct.textContent = `${Math.round(barrel.toastLevel)}%`;
    el.toastTargetLabel.textContent = `Target: ${charSpec.label} (${charSpec.min}–${charSpec.max}%)`;
    el.toastBand.style.left = `${charSpec.min}%`;
    el.toastBand.style.width = `${charSpec.max - charSpec.min}%`;
    el.toastFill.style.width = `${barrel.toastLevel}%`;
    el.aromaNote.textContent = barrel.toastLevel >= charSpec.min
      ? `Aroma: ${charSpec.aroma}`
      : 'Stoke the oak-chip brazier to warm and char the staves.';
  } else if (barrel.stage === 'winch') {
    el.stageTitle.textContent = '3. Crank Steel Windlass';
    el.stageMetric.textContent = `${Math.round(barrel.winchProgress)}% drawn`;
    el.winchPct.textContent = `${Math.round(barrel.winchProgress)}%`;
    el.tensionPct.textContent = `${Math.round(barrel.winchTension)}%`;
    el.winchFill.style.width = `${barrel.winchProgress}%`;
  } else if (barrel.stage === 'hoops') {
    el.stageTitle.textContent = '4. Hammer Forged Iron Hoops';
    el.stageMetric.textContent = `Hoop ${barrel.hoopIndex + 1} / ${spec.hoops}`;
    el.hoopLabel.textContent = `Hoop ${barrel.hoopIndex + 1} of ${spec.hoops}`;
    el.hoopPct.textContent = `${Math.round(barrel.hoopProgress)}%`;
    el.hoopFill.style.width = `${barrel.hoopProgress}%`;
  } else if (barrel.stage === 'croze') {
    el.stageTitle.textContent = '5. Plane Croze & Seat Heads';
    el.stageMetric.textContent = `${Math.round(barrel.crozeProgress)}% fitted`;
    el.crozePct.textContent = `${Math.round(barrel.crozeProgress)}%`;
    el.crozeFill.style.width = `${barrel.crozeProgress}%`;
  } else if (barrel.stage === 'test') {
    el.stageTitle.textContent = '6. Hydraulic Water Seal Test';
    el.stageMetric.textContent = 'Ready to fill';
  } else if (barrel.stage === 'complete') {
    el.stageTitle.textContent = 'Cask Sealed & Hallmarked';
    el.stageMetric.textContent = `${'★'.repeat(barrel.stars)}${'☆'.repeat(3 - barrel.stars)}`;
    el.completeSummary.innerHTML = `
      <strong>${spec.name}</strong> — Seal Integrity: <strong>${barrel.sealScore}%</strong>
      (${barrel.leakDrops === 0 ? 'Zero leaks!' : `${barrel.leakDrops} minor seep(s)`})<br />
      Char Accuracy: <strong>${barrel.toastAccuracy}%</strong> · Earned <strong>+${barrel.earnedFlorins} fl</strong>
    `;
  }
}

function renderCommissions() {
  el.commissionsList.innerHTML = '';
  for (const c of COMMISSIONS) {
    const done = state.completedIds.includes(c.id);
    const active = state.barrel.commissionId === c.id;
    const charSpec = CHAR_LEVELS[c.charId];
    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = `
      <div class="list-info">
        <strong>${c.name} ${done ? '✓' : ''}</strong>
        <span>${c.origin} · ${c.staves} staves · ${charSpec.label} · ${c.reward} fl</span>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = active ? 'action-btn owned' : 'action-btn';
    btn.textContent = active ? 'On Bench' : 'Craft';
    btn.addEventListener('click', () => {
      state = selectCommission(state, c.id);
      saveState();
      switchTab('workshop');
      showToast(`Set ${c.name} on the cooperage bench.`, true);
      renderAll();
    });
    row.appendChild(btn);
    el.commissionsList.appendChild(row);
  }
}

function renderToolsAndGallery() {
  el.toolsList.innerHTML = '';
  for (const tool of TOOLS) {
    const owned = state.unlockedTools.includes(tool.id);
    const row = document.createElement('div');
    row.className = 'list-row';
    row.innerHTML = `
      <div class="list-info">
        <strong>${tool.name}</strong>
        <span>${tool.desc}</span>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = owned ? 'action-btn owned' : 'action-btn';
    btn.disabled = owned || state.florins < tool.cost;
    btn.textContent = owned ? 'Owned' : `${tool.cost} fl`;
    btn.addEventListener('click', () => {
      const res = unlockTool(state, tool.id);
      if (res.ok) {
        state = res.state;
        saveState();
        playWoodClack();
        showToast(`Unlocked ${tool.name}!`, true);
        renderAll();
      }
    });
    row.appendChild(btn);
    el.toolsList.appendChild(row);
  }

  el.galleryList.innerHTML = '';
  if (state.gallery.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'section-sub';
    empty.textContent = 'No finished casks yet. Complete your first barrel on the Workbench!';
    el.galleryList.appendChild(empty);
  } else {
    for (const item of state.gallery) {
      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-info">
          <strong>${item.name}</strong>
          <span>${'★'.repeat(item.stars)}${'☆'.repeat(3 - item.stars)} · Seal ${item.sealScore}% · +${item.florins} fl</span>
        </div>
      `;
      el.galleryList.appendChild(row);
    }
  }
}

function renderAll() {
  renderWorkshop();
  renderCommissions();
  renderToolsAndGallery();
}

function switchTab(target) {
  const map = {
    workshop: 'tab-workshop',
    commissions: 'tab-commissions',
    tools: 'tab-tools',
  };
  for (const tab of el.tabs) {
    const isTarget = tab.id === map[target];
    tab.classList.toggle('active', isTarget);
    tab.setAttribute('aria-selected', String(isTarget));
    tab.tabIndex = isTarget ? 0 : -1;
  }
  for (const [key, panel] of Object.entries(el.panels)) {
    panel.classList.toggle('hidden', key !== target);
  }
}

// Accessible tablist click + keyboard arrow navigation
el.tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => {
    const key = tab.id.replace('tab-', '');
    switchTab(key);
  });
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx = e.key === 'ArrowRight'
      ? (idx + 1) % el.tabs.length
      : (idx - 1 + el.tabs.length) % el.tabs.length;
    el.tabs[nextIdx].focus();
    el.tabs[nextIdx].click();
  });
});

// Bench interactions
document.getElementById('btn-place-one').addEventListener('click', () => {
  state = placeStave(state, 1);
  saveState();
  playWoodClack();
  showToast('');
  renderAll();
});

document.getElementById('btn-place-batch').addEventListener('click', () => {
  state = placeStave(state, 6);
  saveState();
  playWoodClack();
  showToast('');
  renderAll();
});

document.getElementById('btn-stoke-fire').addEventListener('click', () => {
  state = stokeFire(state, 10);
  saveState();
  playFireCrackle();
  spawnEmbers(8, '#f97316', -2.2);
  renderAll();
});

document.getElementById('btn-finish-toast').addEventListener('click', () => {
  const res = advanceFromToast(state);
  if (!res.ok) {
    showToast(res.reason);
    return;
  }
  state = res.state;
  saveState();
  showToast('Staves steamed and toasted! Crank the windlass to draw them tight.', true);
  renderAll();
});

document.getElementById('btn-crank-winch').addEventListener('click', () => {
  state = crankWinch(state, 22);
  saveState();
  playWinchRatchet();
  showToast('');
  renderAll();
});

document.getElementById('btn-ease-tension').addEventListener('click', () => {
  state = easeWinchTension(state, 25);
  saveState();
  renderAll();
});

document.getElementById('btn-drive-hoop').addEventListener('click', () => {
  state = driveHoop(state, 35);
  saveState();
  hammerFlash = 6;
  playHammerRing();
  spawnEmbers(6, '#fde047', -1.8);
  renderAll();
});

document.getElementById('btn-plane-croze').addEventListener('click', () => {
  state = planeCroze(state, 35);
  saveState();
  playPlaneScrape();
  renderAll();
});

document.getElementById('btn-water-test').addEventListener('click', () => {
  state = runWaterTest(state);
  saveState();
  playWaterSeal(state.barrel.stars);
  spawnEmbers(12, '#38bdf8', -1.8);
  showToast(`Water test complete! Earned +${state.barrel.earnedFlorins} florins.`, true);
  renderAll();
});

document.getElementById('btn-next-order').addEventListener('click', () => {
  const nextId = getNextCommissionId(state.barrel.commissionId);
  state = selectCommission(state, nextId);
  saveState();
  showToast('');
  renderAll();
});

document.getElementById('btn-repeat-order').addEventListener('click', () => {
  state = selectCommission(state, state.barrel.commissionId);
  saveState();
  showToast('');
  renderAll();
});

el.audioToggle.addEventListener('click', () => {
  audioOn = !audioOn;
  el.audioToggle.setAttribute('aria-pressed', String(audioOn));
  el.audioToggle.textContent = audioOn ? 'Sound: On' : 'Sound: Off';
  if (audioOn) playWoodClack();
});

// Theme toggle (cycles auto -> dark -> light)
function applyTheme(mode) {
  if (mode === 'light' || mode === 'dark') {
    document.documentElement.setAttribute('data-theme', mode);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  el.themeToggle.textContent = mode === 'dark' ? 'Theme: Dark' : mode === 'light' ? 'Theme: Light' : 'Theme';
}

let currentTheme = localStorage.getItem(THEME_KEY) || 'auto';
applyTheme(currentTheme);
el.themeToggle.addEventListener('click', () => {
  currentTheme = currentTheme === 'auto' ? 'dark' : currentTheme === 'dark' ? 'light' : 'auto';
  try {
    localStorage.setItem(THEME_KEY, currentTheme);
  } catch {}
  applyTheme(currentTheme);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

renderAll();
requestAnimationFrame(tickCanvas);
