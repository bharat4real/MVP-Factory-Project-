import {
  CUT_COLORS,
  KERF_PRESETS,
  QUARTERS,
  SPECIES,
  STOCK_LENGTHS_FT,
  WASTE_PRESETS,
  addCutPart,
  addTallyItem,
  calculateBoardFeet,
  calculateTally,
  createInitialState,
  formatCurrency,
  formatInches,
  formatShoppingList,
  optimizeCuts1D,
  removeCutPart,
  removeTallyItem,
} from './core.js';

const STORAGE_KEY = 'boardfoot_graincut_state_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      calc: { ...base.calc, ...(parsed.calc || {}) },
      cutSettings: { ...base.cutSettings, ...(parsed.cutSettings || {}) },
      cutParts: Array.isArray(parsed.cutParts) ? parsed.cutParts : base.cutParts,
      tally: Array.isArray(parsed.tally) ? parsed.tally : base.tally,
    };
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
let feedbackTimer = null;

function showFeedback(text, kind = 'ok') {
  const box = document.querySelector('#feedback-box');
  box.textContent = text;
  box.className = `toast ${kind}`.trim();
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    box.className = 'toast hidden';
    box.textContent = '';
  }, 3500);
}

function setActiveTab(targetId) {
  const tabs = [
    { tab: '#tab-calc', panel: '#panel-calc' },
    { tab: '#tab-cuts', panel: '#panel-cuts' },
    { tab: '#tab-tally', panel: '#panel-tally' },
  ];
  for (const item of tabs) {
    const isTarget = item.tab === targetId;
    const btn = document.querySelector(item.tab);
    const panel = document.querySelector(item.panel);
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', String(isTarget));
    panel.classList.toggle('hidden', !isTarget);
  }
}

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderHeader() {
  const totals = calculateTally(state.tally);
  document.querySelector('#header-bf').textContent = `${totals.totalBF.toFixed(2)} BF`;
  document.querySelector('#header-cost').textContent = formatCurrency(totals.totalCost);
  document.querySelector('#hero-project').textContent = state.projectName || 'Untitled Project';
  const pieceCount = state.cutParts.reduce((sum, p) => sum + Math.max(0, Number(p.qty) || 0), 0);
  document.querySelector('#cuts-count').textContent = String(pieceCount);
  document.querySelector('#tally-count').textContent = String(state.tally.length);
}

function renderCalcChips() {
  const speciesRow = document.querySelector('#species-chips');
  speciesRow.replaceChildren();
  for (const s of SPECIES) {
    const btn = makeEl('button', `chip${state.calc.speciesId === s.id ? ' active' : ''}`);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(state.calc.speciesId === s.id));
    const sw = makeEl('span', 'swatch');
    sw.style.backgroundColor = s.color;
    btn.append(sw, document.createTextNode(s.name));
    btn.addEventListener('click', () => {
      state.calc.speciesId = s.id;
      if (s.id !== 'custom') {
        state.calc.pricePerBF = s.pricePerBF;
      }
      saveState(state);
      syncCalcInputs();
      renderCalcReadout();
      renderCalcChips();
    });
    speciesRow.appendChild(btn);
  }

  const qRow = document.querySelector('#quarter-chips');
  qRow.replaceChildren();
  for (const q of QUARTERS) {
    const active = state.calc.quarterId === q.id;
    const btn = makeEl('button', `chip${active ? ' active' : ''}`, q.label);
    btn.type = 'button';
    btn.title = q.note;
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      state.calc.quarterId = q.id;
      state.calc.thicknessIn = q.thicknessIn;
      saveState(state);
      syncCalcInputs();
      renderCalcReadout();
      renderCalcChips();
    });
    qRow.appendChild(btn);
  }

  const wRow = document.querySelector('#waste-chips');
  wRow.replaceChildren();
  for (const pct of WASTE_PRESETS) {
    const active = Number(state.calc.wastePercent) === pct;
    const btn = makeEl('button', `chip${active ? ' active' : ''}`, `${pct}%`);
    btn.type = 'button';
    btn.setAttribute('aria-label', `${pct}% waste allowance`);
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      state.calc.wastePercent = pct;
      saveState(state);
      renderCalcReadout();
      renderCalcChips();
    });
    wRow.appendChild(btn);
  }
}

function syncCalcInputs() {
  document.querySelector('#calc-thickness').value = state.calc.thicknessIn;
  document.querySelector('#calc-width').value = state.calc.widthIn;
  document.querySelector('#calc-length-ft').value = state.calc.lengthFt;
  document.querySelector('#calc-length-in').value = state.calc.lengthExtraIn;
  document.querySelector('#calc-price').value = state.calc.pricePerBF;
  document.querySelector('#calc-qty').value = state.calc.quantity;
}

function renderCalcReadout() {
  const res = calculateBoardFeet(state.calc);
  document.querySelector('#calc-total-bf').textContent = `${res.totalBF.toFixed(2)} BF`;
  document.querySelector('#calc-total-cost').textContent = formatCurrency(res.totalCost);
  document.querySelector('#calc-raw-bf').textContent = `${res.rawBF.toFixed(2)} BF`;
  document.querySelector('#calc-waste-bf').textContent = `${res.wasteBF.toFixed(2)} BF`;
  document.querySelector('#calc-lin-ft').textContent = `${res.linearFt.toFixed(1)} ft`;
  document.querySelector('#calc-per-board').textContent = `${res.singleBoardBF.toFixed(2)} BF`;
  document.querySelector('#hero-summary').textContent =
    `${state.calc.thicknessIn}" × ${state.calc.widthIn}" × ${formatInches(res.totalLengthIn)} · +${res.wastePercent}%`;
}

function renderCutChips() {
  const stockRow = document.querySelector('#stock-chips');
  stockRow.replaceChildren();
  for (const ft of STOCK_LENGTHS_FT) {
    const inches = ft * 12;
    const active = Number(state.cutSettings.stockLengthIn) === inches;
    const btn = makeEl('button', `chip${active ? ' active' : ''}`, `${ft}' (${inches}")`);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      state.cutSettings.stockLengthIn = inches;
      saveState(state);
      syncCutInputs();
      renderCutChips();
      renderCutPlan();
    });
    stockRow.appendChild(btn);
  }

  const kerfRow = document.querySelector('#kerf-chips');
  kerfRow.replaceChildren();
  for (const k of KERF_PRESETS) {
    const active = Math.abs(Number(state.cutSettings.kerfIn) - k.inches) < 1e-6;
    const btn = makeEl('button', `chip${active ? ' active' : ''}`, k.label);
    btn.type = 'button';
    btn.title = k.note;
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      state.cutSettings.kerfIn = k.inches;
      saveState(state);
      renderCutChips();
      renderCutPlan();
    });
    kerfRow.appendChild(btn);
  }
}

function syncCutInputs() {
  document.querySelector('#cut-stock-in').value = state.cutSettings.stockLengthIn;
  document.querySelector('#cut-trim-in').value = state.cutSettings.endTrimIn;
}

function renderCutPlan() {
  const plan = optimizeCuts1D({
    ...state.cutSettings,
    parts: state.cutParts,
  });

  document.querySelector('#cut-boards-needed').textContent = String(plan.boardsNeeded);
  document.querySelector('#cut-yield-pct').textContent = `${plan.yieldPct.toFixed(1)}%`;
  document.querySelector('#cut-parts-in').textContent = formatInches(plan.totalPartIn);
  document.querySelector('#cut-kerf-in').textContent = formatInches(plan.totalKerfIn);
  document.querySelector('#cut-trim-total').textContent = formatInches(plan.totalTrimIn);
  document.querySelector('#cut-scrap-in').textContent = formatInches(plan.totalScrapIn);

  const alertBox = document.querySelector('#oversized-alert');
  if (plan.oversized.length > 0) {
    const listText = plan.oversized.map((o) => `${o.qty}x ${o.label} (${o.lengthIn}")`).join(', ');
    alertBox.textContent = `Oversized for ${plan.usableLengthIn}" usable stock: ${listText}`;
    alertBox.classList.remove('hidden');
  } else {
    alertBox.classList.add('hidden');
    alertBox.textContent = '';
  }

  const diagramsEl = document.querySelector('#cut-diagrams');
  diagramsEl.replaceChildren();
  if (plan.boards.length === 0) {
    diagramsEl.appendChild(makeEl('p', 'empty-state', 'Add parts below to generate an optimal 1D cut layout.'));
  } else {
    for (const board of plan.boards) {
      const wrap = makeEl('div', 'board-diagram');
      const meta = makeEl('div', 'board-meta');
      meta.append(
        makeEl('strong', '', `Board ${board.boardNumber} (${formatInches(board.stockLengthIn)})`),
        makeEl('span', '', `${board.efficiencyPct.toFixed(1)}% yield · ${formatInches(board.scrapIn)} scrap`)
      );
      wrap.appendChild(meta);

      const bar = makeEl('div', 'board-bar');
      bar.setAttribute(
        'aria-label',
        `Board ${board.boardNumber}: ${board.cuts.map((c) => `${c.label} ${c.lengthIn} inches`).join(', ')}, scrap ${board.scrapIn} inches`
      );

      if (board.endTrimIn > 0) {
        const trimL = makeEl('div', 'seg trim');
        trimL.style.width = `${(board.endTrimIn / board.stockLengthIn) * 100}%`;
        trimL.title = `Start trim ${formatInches(board.endTrimIn)}`;
        bar.appendChild(trimL);
      }

      board.cuts.forEach((cut, idx) => {
        if (idx > 0 && plan.kerfIn > 0) {
          const kerf = makeEl('div', 'seg kerf');
          kerf.style.width = `${Math.max(0.4, (plan.kerfIn / board.stockLengthIn) * 100)}%`;
          kerf.title = `Blade kerf ${formatInches(plan.kerfIn)}`;
          bar.appendChild(kerf);
        }
        const seg = makeEl('div', 'seg', `${cut.lengthIn}"`);
        seg.style.width = `${(cut.lengthIn / board.stockLengthIn) * 100}%`;
        seg.style.backgroundColor = CUT_COLORS[cut.colorIndex % CUT_COLORS.length];
        seg.title = `${cut.label}: ${formatInches(cut.lengthIn)} (${formatInches(cut.startIn)}–${formatInches(cut.endIn)})`;
        bar.appendChild(seg);
      });

      if (board.scrapIn > 0.01) {
        const scrap = makeEl('div', 'seg scrap', board.scrapIn >= 6 ? `${board.scrapIn}"` : '');
        scrap.style.width = `${(board.scrapIn / board.stockLengthIn) * 100}%`;
        scrap.title = `Remaining scrap ${formatInches(board.scrapIn)}`;
        bar.appendChild(scrap);
      }

      if (board.endTrimIn > 0) {
        const trimR = makeEl('div', 'seg trim');
        trimR.style.width = `${(board.endTrimIn / board.stockLengthIn) * 100}%`;
        trimR.title = `End trim ${formatInches(board.endTrimIn)}`;
        bar.appendChild(trimR);
      }

      wrap.appendChild(bar);
      const legend = makeEl(
        'div',
        'cut-legend',
        board.cuts.map((c) => `${c.label} (${formatInches(c.lengthIn)})`).join('  ·  ')
      );
      wrap.appendChild(legend);
      diagramsEl.appendChild(wrap);
    }
  }

  const listEl = document.querySelector('#parts-list');
  listEl.replaceChildren();
  if (state.cutParts.length === 0) {
    listEl.appendChild(makeEl('p', 'empty-state', 'No cut parts yet.'));
  } else {
    for (const part of state.cutParts) {
      const row = makeEl('div', 'list-row');
      const info = makeEl('div', 'list-info');
      info.append(
        makeEl('strong', '', part.label),
        makeEl('span', '', `${part.qty} × ${formatInches(part.lengthIn)} = ${formatInches(part.qty * part.lengthIn)}`)
      );
      const del = makeEl('button', 'icon-btn', '×');
      del.type = 'button';
      del.setAttribute('aria-label', `Remove ${part.label}`);
      del.addEventListener('click', () => {
        state = removeCutPart(state, part.id);
        saveState(state);
        renderHeader();
        renderCutPlan();
      });
      row.append(info, del);
      listEl.appendChild(row);
    }
  }
}

function renderTally() {
  const totals = calculateTally(state.tally);
  document.querySelector('#tally-total-bf').textContent = `${totals.totalBF.toFixed(2)} BF`;
  document.querySelector('#tally-total-cost').textContent = formatCurrency(totals.totalCost);
  document.querySelector('#tally-total-boards').textContent = String(totals.totalBoards);
  document.querySelector('#tally-raw-bf').textContent = `${totals.rawBF.toFixed(2)} BF`;
  document.querySelector('#tally-waste-bf').textContent = `${totals.wasteBF.toFixed(2)} BF`;
  document.querySelector('#tally-avg-price').textContent = `${formatCurrency(totals.avgPricePerBF)}/BF`;
  document.querySelector('#project-name-input').value = state.projectName;

  const listEl = document.querySelector('#tally-list');
  listEl.replaceChildren();
  if (state.tally.length === 0) {
    listEl.appendChild(makeEl('p', 'empty-state', 'No boards saved yet. Add planks from the Calc tab.'));
    return;
  }

  for (const item of state.tally) {
    const c = calculateBoardFeet(item);
    const row = makeEl('div', 'list-row');
    const info = makeEl('div', 'list-info');
    info.append(
      makeEl('strong', '', `${item.quantity}× ${item.speciesName} (${item.quarterLabel})`),
      makeEl(
        'span',
        '',
        `${item.widthIn}" W × ${formatInches(c.totalLengthIn)} L · +${item.wastePercent}% waste → ${c.totalBF.toFixed(2)} BF · ${formatCurrency(c.totalCost)}`
      )
    );
    const del = makeEl('button', 'icon-btn', '×');
    del.type = 'button';
    del.setAttribute('aria-label', `Remove ${item.speciesName} entry`);
    del.addEventListener('click', () => {
      state = removeTallyItem(state, item.id);
      saveState(state);
      renderHeader();
      renderTally();
    });
    row.append(info, del);
    listEl.appendChild(row);
  }
}

function renderAll() {
  renderHeader();
  renderCalcChips();
  syncCalcInputs();
  renderCalcReadout();
  renderCutChips();
  syncCutInputs();
  renderCutPlan();
  renderTally();
}

// Tab switching + arrow keyboard support
const tabButtons = ['#tab-calc', '#tab-cuts', '#tab-tally'].map((sel) => document.querySelector(sel));
tabButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => setActiveTab(`#${btn.id}`));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : tabButtons.length - 1)) % tabButtons.length;
      tabButtons[nextIdx].focus();
      setActiveTab(`#${tabButtons[nextIdx].id}`);
    }
  });
});

// Calculator input bindings
function bindCalcInput(selector, key, onAfter) {
  document.querySelector(selector).addEventListener('input', (e) => {
    state.calc[key] = e.target.value;
    if (key === 'thicknessIn') {
      const match = QUARTERS.find((q) => Math.abs(q.thicknessIn - Number(e.target.value)) < 1e-6);
      state.calc.quarterId = match ? match.id : 'custom';
      renderCalcChips();
    }
    if (key === 'pricePerBF') {
      const match = SPECIES.find((s) => s.id !== 'custom' && Math.abs(s.pricePerBF - Number(e.target.value)) < 1e-6);
      if (!match) {
        state.calc.speciesId = 'custom';
        renderCalcChips();
      }
    }
    saveState(state);
    renderCalcReadout();
    if (onAfter) onAfter();
  });
}

bindCalcInput('#calc-thickness', 'thicknessIn');
bindCalcInput('#calc-width', 'widthIn');
bindCalcInput('#calc-length-ft', 'lengthFt');
bindCalcInput('#calc-length-in', 'lengthExtraIn');
bindCalcInput('#calc-price', 'pricePerBF');
bindCalcInput('#calc-qty', 'quantity');

document.querySelector('#calc-qty-dec').addEventListener('click', () => {
  const next = Math.max(1, Math.floor(Number(state.calc.quantity) || 1) - 1);
  state.calc.quantity = next;
  syncCalcInputs();
  saveState(state);
  renderCalcReadout();
});

document.querySelector('#calc-qty-inc').addEventListener('click', () => {
  const next = Math.max(1, Math.floor(Number(state.calc.quantity) || 0) + 1);
  state.calc.quantity = next;
  syncCalcInputs();
  saveState(state);
  renderCalcReadout();
});

document.querySelector('#add-tally-btn').addEventListener('click', () => {
  const species = SPECIES.find((s) => s.id === state.calc.speciesId);
  const quarter = QUARTERS.find((q) => q.id === state.calc.quarterId);
  const res = addTallyItem(state, {
    ...state.calc,
    speciesName: species?.name || 'Custom Hardwood',
    quarterLabel: quarter ? quarter.label : `${state.calc.thicknessIn}"`,
  });
  if (!res.ok) {
    showFeedback(res.reason, 'warn');
    return;
  }
  state = res.state;
  saveState(state);
  renderHeader();
  renderTally();
  const c = calculateBoardFeet(res.entry);
  showFeedback(`Added ${res.entry.quantity}× ${res.entry.speciesName} (${c.totalBF.toFixed(2)} BF · ${formatCurrency(c.totalCost)}) to Tally.`, 'ok');
});

// Cut list bindings
document.querySelector('#cut-stock-in').addEventListener('input', (e) => {
  state.cutSettings.stockLengthIn = Number(e.target.value) || 0;
  saveState(state);
  renderCutChips();
  renderCutPlan();
});

document.querySelector('#cut-trim-in').addEventListener('input', (e) => {
  state.cutSettings.endTrimIn = Math.max(0, Number(e.target.value) || 0);
  saveState(state);
  renderCutPlan();
});

document.querySelector('#part-qty-dec').addEventListener('click', () => {
  const input = document.querySelector('#part-qty');
  input.value = String(Math.max(1, Math.floor(Number(input.value) || 1) - 1));
});

document.querySelector('#part-qty-inc').addEventListener('click', () => {
  const input = document.querySelector('#part-qty');
  input.value = String(Math.max(1, Math.floor(Number(input.value) || 0) + 1));
});

document.querySelector('#add-part-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const labelInput = document.querySelector('#part-label');
  const lenInput = document.querySelector('#part-length');
  const qtyInput = document.querySelector('#part-qty');

  const res = addCutPart(state, {
    label: labelInput.value,
    lengthIn: lenInput.value,
    qty: qtyInput.value,
  });
  if (!res.ok) {
    showFeedback(res.reason, 'warn');
    return;
  }
  state = res.state;
  saveState(state);
  labelInput.value = '';
  lenInput.value = '';
  qtyInput.value = '1';
  renderHeader();
  renderCutPlan();
  showFeedback(`Added ${res.entry.qty}× ${res.entry.label} (${formatInches(res.entry.lengthIn)}).`, 'ok');
});

// Tally bindings
document.querySelector('#project-name-input').addEventListener('input', (e) => {
  state.projectName = e.target.value;
  saveState(state);
  renderHeader();
});

document.querySelector('#copy-list-btn').addEventListener('click', async () => {
  const text = formatShoppingList(state);
  try {
    await navigator.clipboard.writeText(text);
    showFeedback('Copied lumber yard list to clipboard.', 'ok');
  } catch {
    showFeedback('Clipboard unavailable in this browser.', 'warn');
  }
});

const clearDialog = document.querySelector('#clear-dialog');
document.querySelector('#clear-tally-btn').addEventListener('click', () => {
  if (state.tally.length === 0) {
    showFeedback('Tally is already empty.', 'warn');
    return;
  }
  if (typeof clearDialog.showModal === 'function') {
    clearDialog.showModal();
  } else {
    state = { ...state, tally: [] };
    saveState(state);
    renderHeader();
    renderTally();
    showFeedback('Cleared lumber tally.', 'ok');
  }
});

document.querySelector('#clear-cancel-btn').addEventListener('click', () => clearDialog.close());
document.querySelector('#clear-confirm-btn').addEventListener('click', () => {
  state = { ...state, tally: [] };
  saveState(state);
  clearDialog.close();
  renderHeader();
  renderTally();
  showFeedback('Cleared lumber tally.', 'ok');
});

renderAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
