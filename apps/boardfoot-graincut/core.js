/**
 * BoardFoot / GrainCut — Pure Woodworking Calculation & Cut-List Logic
 * Zero DOM or browser API dependencies so Node's built-in test runner can verify everything.
 */

export const QUARTERS = [
  { id: '4/4', label: '4/4', thicknessIn: 1.0, finishedIn: 0.75, note: '1" rough (~3/4" S4S)' },
  { id: '5/4', label: '5/4', thicknessIn: 1.25, finishedIn: 1.0, note: '1.25" rough (~1" S4S)' },
  { id: '6/4', label: '6/4', thicknessIn: 1.5, finishedIn: 1.25, note: '1.5" rough (~1-1/4" S4S)' },
  { id: '8/4', label: '8/4', thicknessIn: 2.0, finishedIn: 1.75, note: '2" rough (~1-3/4" S4S)' },
  { id: '10/4', label: '10/4', thicknessIn: 2.5, finishedIn: 2.25, note: '2.5" rough (~2-1/4" S4S)' },
  { id: '12/4', label: '12/4', thicknessIn: 3.0, finishedIn: 2.75, note: '3" rough (~2-3/4" S4S)' },
];

export const SPECIES = [
  { id: 'walnut', name: 'Black Walnut', pricePerBF: 11.5, color: '#5c3c28' },
  { id: 'white-oak', name: 'White Oak', pricePerBF: 8.75, color: '#b59264' },
  { id: 'cherry', name: 'Cherry', pricePerBF: 7.5, color: '#9c4e35' },
  { id: 'hard-maple', name: 'Hard Maple', pricePerBF: 7.25, color: '#dec398' },
  { id: 'ash', name: 'Ash', pricePerBF: 5.75, color: '#cfc09d' },
  { id: 'red-oak', name: 'Red Oak', pricePerBF: 5.5, color: '#b07c56' },
  { id: 'poplar', name: 'Poplar', pricePerBF: 4.25, color: '#8f9468' },
  { id: 'custom', name: 'Custom', pricePerBF: 6.0, color: '#8c6e54' },
];

export const KERF_PRESETS = [
  { id: '1/8', label: '1/8"', inches: 0.125, note: 'Standard carbide blade' },
  { id: '3/32', label: '3/32"', inches: 0.09375, note: 'Thin-kerf blade' },
  { id: '1/16', label: '1/16"', inches: 0.0625, note: 'Bandsaw / track saw' },
  { id: '0', label: '0"', inches: 0, note: 'No kerf allowance' },
];

export const WASTE_PRESETS = [10, 15, 20, 25];

export const STOCK_LENGTHS_FT = [6, 8, 10, 12];

export const CUT_COLORS = [
  '#b8612b',
  '#2d6a5a',
  '#466a8f',
  '#8f4f5c',
  '#b0852a',
  '#64548a',
];

function safeNum(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function roundTo(value, decimals = 2) {
  const n = safeNum(value, 0);
  const factor = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, safeNum(value, min)));
}

/**
 * Calculates rough board footage (BF = T" × W" × L" / 144 × qty), milling waste, and sawmill cost.
 * Accepts either `lengthIn` directly or `lengthFt` (+ optional extra inches `lengthExtraIn`).
 */
export function calculateBoardFeet(input = {}) {
  const thicknessIn = Math.max(0, safeNum(input.thicknessIn, 0));
  const widthIn = Math.max(0, safeNum(input.widthIn, 0));
  const quantity = Math.max(0, Math.floor(safeNum(input.quantity, 0)));
  const pricePerBF = Math.max(0, safeNum(input.pricePerBF, 0));
  const wastePercent = clamp(safeNum(input.wastePercent, 0), 0, 100);

  let totalLengthIn = 0;
  if (input.lengthIn !== undefined && input.lengthIn !== null && input.lengthIn !== '') {
    totalLengthIn = Math.max(0, safeNum(input.lengthIn, 0));
  } else {
    const lengthFt = Math.max(0, safeNum(input.lengthFt, 0));
    const lengthExtraIn = Math.max(0, safeNum(input.lengthExtraIn, 0));
    totalLengthIn = lengthFt * 12 + lengthExtraIn;
  }

  const singleBoardBF = (thicknessIn * widthIn * totalLengthIn) / 144;
  const rawBF = singleBoardBF * quantity;
  const wasteBF = rawBF * (wastePercent / 100);
  const totalBF = rawBF + wasteBF;

  const rawCost = rawBF * pricePerBF;
  const totalCost = totalBF * pricePerBF;
  const singleBoardCost = singleBoardBF * (1 + wastePercent / 100) * pricePerBF;
  const linearFt = (totalLengthIn / 12) * quantity;
  const valid = thicknessIn > 0 && widthIn > 0 && totalLengthIn > 0 && quantity > 0;

  return {
    valid,
    thicknessIn: roundTo(thicknessIn, 3),
    widthIn: roundTo(widthIn, 3),
    totalLengthIn: roundTo(totalLengthIn, 3),
    lengthFt: roundTo(totalLengthIn / 12, 2),
    quantity,
    wastePercent: roundTo(wastePercent, 1),
    pricePerBF: roundTo(pricePerBF, 2),
    singleBoardBF: roundTo(singleBoardBF, 2),
    rawBF: roundTo(rawBF, 2),
    wasteBF: roundTo(wasteBF, 2),
    totalBF: roundTo(totalBF, 2),
    rawCost: roundTo(rawCost, 2),
    totalCost: roundTo(totalCost, 2),
    singleBoardCost: roundTo(singleBoardCost, 2),
    linearFt: roundTo(linearFt, 2),
  };
}

/**
 * Aggregates saved lumber tally items into sawmill totals.
 */
export function calculateTally(items = []) {
  let rawBF = 0;
  let wasteBF = 0;
  let totalBF = 0;
  let rawCost = 0;
  let totalCost = 0;
  let linearFt = 0;
  let totalBoards = 0;

  for (const item of items) {
    const calc = calculateBoardFeet(item);
    rawBF += calc.rawBF;
    wasteBF += calc.wasteBF;
    totalBF += calc.totalBF;
    rawCost += calc.rawCost;
    totalCost += calc.totalCost;
    linearFt += calc.linearFt;
    totalBoards += calc.quantity;
  }

  return {
    itemCount: items.length,
    totalBoards,
    rawBF: roundTo(rawBF, 2),
    wasteBF: roundTo(wasteBF, 2),
    totalBF: roundTo(totalBF, 2),
    rawCost: roundTo(rawCost, 2),
    totalCost: roundTo(totalCost, 2),
    linearFt: roundTo(linearFt, 2),
    avgPricePerBF: totalBF > 0 ? roundTo(totalCost / totalBF, 2) : 0,
  };
}

/**
 * 1D Plank Cut-List Optimizer using First-Fit Decreasing (FFD) bin packing.
 * Accounts for saw blade kerf between cuts and optional end trim on each end of the raw board.
 */
export function optimizeCuts1D(options = {}) {
  const stockLengthIn = Math.max(0, safeNum(options.stockLengthIn, 96));
  const kerfIn = Math.max(0, safeNum(options.kerfIn, 0.125));
  const endTrimIn = Math.max(0, safeNum(options.endTrimIn, 0));
  const usableLengthIn = Math.max(0, roundTo(stockLengthIn - endTrimIn * 2, 4));
  const rawParts = Array.isArray(options.parts) ? options.parts : [];
  const thicknessIn = Math.max(0, safeNum(options.thicknessIn, 0));
  const widthIn = Math.max(0, safeNum(options.widthIn, 0));

  const pieces = [];
  const oversized = [];

  for (let i = 0; i < rawParts.length; i++) {
    const p = rawParts[i];
    const lengthIn = safeNum(p.lengthIn, 0);
    const qty = Math.max(0, Math.floor(safeNum(p.qty, 0)));
    const label = (typeof p.label === 'string' && p.label.trim()) ? p.label.trim() : `Part ${i + 1}`;
    if (lengthIn <= 0 || qty <= 0) continue;

    if (usableLengthIn <= 0 || lengthIn > usableLengthIn + 1e-9) {
      oversized.push({
        id: p.id ?? `over-${i}`,
        label,
        lengthIn: roundTo(lengthIn, 3),
        qty,
      });
      continue;
    }

    for (let k = 0; k < qty; k++) {
      pieces.push({
        id: p.id ?? `p-${i}`,
        label,
        lengthIn,
        colorIndex: i % CUT_COLORS.length,
      });
    }
  }

  // Deterministic First-Fit Decreasing sort: longest cuts first, then label.
  pieces.sort((a, b) => {
    if (Math.abs(b.lengthIn - a.lengthIn) > 1e-9) return b.lengthIn - a.lengthIn;
    return a.label.localeCompare(b.label);
  });

  const bins = [];

  for (const piece of pieces) {
    let placed = false;
    for (const bin of bins) {
      const kerfNeeded = bin.cuts.length === 0 ? 0 : kerfIn;
      const needed = piece.lengthIn + kerfNeeded;
      if (bin.remaining + 1e-9 >= needed) {
        const startIn = bin.cursorIn + kerfNeeded;
        const endIn = startIn + piece.lengthIn;
        bin.cuts.push({
          label: piece.label,
          lengthIn: roundTo(piece.lengthIn, 3),
          startIn: roundTo(startIn, 3),
          endIn: roundTo(endIn, 3),
          colorIndex: piece.colorIndex,
        });
        bin.cursorIn = endIn;
        bin.partLength += piece.lengthIn;
        bin.kerfLength += kerfNeeded;
        bin.remaining = Math.max(0, stockLengthIn - endTrimIn - endIn);
        placed = true;
        break;
      }
    }

    if (!placed) {
      const startIn = endTrimIn;
      const endIn = startIn + piece.lengthIn;
      bins.push({
        cuts: [
          {
            label: piece.label,
            lengthIn: roundTo(piece.lengthIn, 3),
            startIn: roundTo(startIn, 3),
            endIn: roundTo(endIn, 3),
            colorIndex: piece.colorIndex,
          },
        ],
        cursorIn: endIn,
        partLength: piece.lengthIn,
        kerfLength: 0,
        remaining: Math.max(0, stockLengthIn - endTrimIn - endIn),
      });
    }
  }

  const trimPerBoard = Math.min(stockLengthIn, endTrimIn * 2);
  const boards = bins.map((bin, idx) => {
    const usedLengthIn = bin.partLength;
    const kerfLossIn = bin.kerfLength;
    const scrapIn = Math.max(0, stockLengthIn - trimPerBoard - usedLengthIn - kerfLossIn);
    const efficiencyPct = stockLengthIn > 0 ? (usedLengthIn / stockLengthIn) * 100 : 0;

    return {
      boardNumber: idx + 1,
      stockLengthIn: roundTo(stockLengthIn, 3),
      usableLengthIn: roundTo(usableLengthIn, 3),
      endTrimIn: roundTo(endTrimIn, 3),
      cuts: bin.cuts,
      usedLengthIn: roundTo(usedLengthIn, 3),
      kerfLossIn: roundTo(kerfLossIn, 3),
      trimLossIn: roundTo(trimPerBoard, 3),
      scrapIn: roundTo(scrapIn, 3),
      efficiencyPct: roundTo(efficiencyPct, 1),
    };
  });

  const boardsNeeded = boards.length;
  const totalStockIn = boardsNeeded * stockLengthIn;
  const totalPartIn = boards.reduce((sum, b) => sum + b.usedLengthIn, 0);
  const totalKerfIn = boards.reduce((sum, b) => sum + b.kerfLossIn, 0);
  const totalTrimIn = boards.reduce((sum, b) => sum + b.trimLossIn, 0);
  const totalScrapIn = boards.reduce((sum, b) => sum + b.scrapIn, 0);
  const yieldPct = totalStockIn > 0 ? (totalPartIn / totalStockIn) * 100 : 0;
  const stockBoardFeet =
    thicknessIn > 0 && widthIn > 0 && boardsNeeded > 0
      ? roundTo(((thicknessIn * widthIn * stockLengthIn) / 144) * boardsNeeded, 2)
      : 0;

  return {
    stockLengthIn: roundTo(stockLengthIn, 3),
    usableLengthIn: roundTo(usableLengthIn, 3),
    kerfIn: roundTo(kerfIn, 4),
    endTrimIn: roundTo(endTrimIn, 3),
    boardsNeeded,
    totalStockIn: roundTo(totalStockIn, 2),
    totalPartIn: roundTo(totalPartIn, 2),
    totalKerfIn: roundTo(totalKerfIn, 3),
    totalTrimIn: roundTo(totalTrimIn, 2),
    totalScrapIn: roundTo(totalScrapIn, 2),
    yieldPct: roundTo(yieldPct, 1),
    stockBoardFeet,
    boards,
    oversized,
  };
}

export function formatInches(value) {
  const n = roundTo(value, 3);
  if (Number.isInteger(n)) return `${n}"`;
  return `${n}"`;
}

export function formatCurrency(value) {
  const n = roundTo(value, 2);
  return `$${n.toFixed(2)}`;
}

export function createInitialState() {
  return {
    projectName: 'Walnut Side Table',
    calc: {
      speciesId: 'walnut',
      quarterId: '4/4',
      thicknessIn: 1.0,
      widthIn: 8,
      lengthFt: 8,
      lengthExtraIn: 0,
      quantity: 2,
      pricePerBF: 11.5,
      wastePercent: 15,
    },
    cutSettings: {
      stockLengthIn: 96,
      kerfIn: 0.125,
      endTrimIn: 1,
    },
    cutParts: [
      { id: 'part-1', label: 'Apron Front/Back', lengthIn: 28, qty: 2 },
      { id: 'part-2', label: 'Apron Sides', lengthIn: 18, qty: 2 },
      { id: 'part-3', label: 'Lower Stretcher', lengthIn: 24, qty: 1 },
    ],
    tally: [
      {
        id: 'tally-1',
        speciesId: 'walnut',
        speciesName: 'Black Walnut',
        quarterLabel: '4/4',
        thicknessIn: 1.0,
        widthIn: 8,
        lengthFt: 8,
        lengthExtraIn: 0,
        quantity: 2,
        pricePerBF: 11.5,
        wastePercent: 15,
      },
    ],
    nextId: 4,
  };
}

export function addTallyItem(state, item) {
  const id = `tally-${state.nextId}`;
  const species = SPECIES.find((s) => s.id === item.speciesId);
  const entry = {
    id,
    speciesId: item.speciesId || 'custom',
    speciesName: item.speciesName || species?.name || 'Hardwood',
    quarterLabel: item.quarterLabel || `${item.thicknessIn}"`,
    thicknessIn: Math.max(0, safeNum(item.thicknessIn, 1)),
    widthIn: Math.max(0, safeNum(item.widthIn, 0)),
    lengthFt: Math.max(0, safeNum(item.lengthFt, 0)),
    lengthExtraIn: Math.max(0, safeNum(item.lengthExtraIn, 0)),
    quantity: Math.max(1, Math.floor(safeNum(item.quantity, 1))),
    pricePerBF: Math.max(0, safeNum(item.pricePerBF, 0)),
    wastePercent: clamp(safeNum(item.wastePercent, 15), 0, 100),
  };
  const calc = calculateBoardFeet(entry);
  if (!calc.valid) {
    return { ok: false, state, reason: 'Enter positive thickness, width, length, and quantity.' };
  }
  return {
    ok: true,
    entry,
    state: {
      ...state,
      tally: [...state.tally, entry],
      nextId: state.nextId + 1,
    },
  };
}

export function removeTallyItem(state, id) {
  return {
    ...state,
    tally: state.tally.filter((item) => item.id !== id),
  };
}

export function addCutPart(state, part) {
  const lengthIn = safeNum(part.lengthIn, 0);
  const qty = Math.floor(safeNum(part.qty, 0));
  if (lengthIn <= 0 || qty <= 0) {
    return { ok: false, state, reason: 'Enter a positive cut length and quantity.' };
  }
  const label = (typeof part.label === 'string' && part.label.trim())
    ? part.label.trim()
    : `Part ${state.cutParts.length + 1}`;
  const entry = {
    id: `part-${state.nextId}`,
    label,
    lengthIn: roundTo(lengthIn, 3),
    qty,
  };
  return {
    ok: true,
    entry,
    state: {
      ...state,
      cutParts: [...state.cutParts, entry],
      nextId: state.nextId + 1,
    },
  };
}

export function removeCutPart(state, id) {
  return {
    ...state,
    cutParts: state.cutParts.filter((part) => part.id !== id),
  };
}

/**
 * Formats a plain-text lumber yard shopping list for clipboard copy or offline sharing.
 */
export function formatShoppingList(state) {
  const totals = calculateTally(state.tally);
  const cuts = optimizeCuts1D({
    ...state.cutSettings,
    parts: state.cutParts,
  });

  const lines = [
    `BoardFoot / GrainCut — ${state.projectName || 'Lumber List'}`,
    '='.repeat(42),
    '',
    'ROUGH LUMBER TALLY',
  ];

  if (state.tally.length === 0) {
    lines.push('  (No boards saved yet)');
  } else {
    for (const item of state.tally) {
      const c = calculateBoardFeet(item);
      lines.push(
        `  - ${item.quantity}x ${item.speciesName} ${item.quarterLabel} (${item.widthIn}" W x ${formatInches(c.totalLengthIn)} L, +${item.wastePercent}% waste): ${c.totalBF.toFixed(2)} BF · ${formatCurrency(c.totalCost)}`
      );
    }
    lines.push(
      `  TOTAL: ${totals.totalBoards} boards | ${totals.rawBF.toFixed(2)} BF raw + ${totals.wasteBF.toFixed(2)} BF waste = ${totals.totalBF.toFixed(2)} BF | ${formatCurrency(totals.totalCost)}`
    );
  }

  lines.push('', `1D CUT PLAN (${cuts.stockLengthIn}" stock, ${cuts.kerfIn}" kerf, ${cuts.endTrimIn}" end trim)`);
  if (cuts.boardsNeeded === 0) {
    lines.push('  (No fitting cuts planned)');
  } else {
    lines.push(`  Stock needed: ${cuts.boardsNeeded} board(s) · Yield: ${cuts.yieldPct.toFixed(1)}% · Scrap: ${cuts.totalScrapIn}"`);
    for (const b of cuts.boards) {
      const cutDesc = b.cuts.map((c) => `${c.label} ${c.lengthIn}"`).join(' | ');
      lines.push(`  Board ${b.boardNumber}: ${cutDesc} [scrap ${b.scrapIn}"]`);
    }
  }

  if (cuts.oversized.length > 0) {
    lines.push('', 'OVERSIZED (exceeds usable stock length):');
    for (const o of cuts.oversized) {
      lines.push(`  - ${o.qty}x ${o.label}: ${o.lengthIn}"`);
    }
  }

  return lines.join('\n');
}
