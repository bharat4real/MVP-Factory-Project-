export const STAGES = ['staves', 'toast', 'winch', 'hoops', 'croze', 'test', 'complete'];

export const CHAR_LEVELS = {
  light: {
    id: 'light',
    label: 'Light Toast',
    target: 32,
    min: 22,
    max: 44,
    aroma: 'Sweet vanilla & toasted almond',
  },
  medium: {
    id: 'medium',
    label: 'Medium Char',
    target: 60,
    min: 48,
    max: 72,
    aroma: 'Warm caramel, honey & clove',
  },
  heavy: {
    id: 'heavy',
    label: 'Heavy #4 Char',
    target: 86,
    min: 76,
    max: 96,
    aroma: 'Deep smoke, espresso & charred maple',
  },
};

export const COMMISSIONS = [
  {
    id: 'bourbon-1890',
    name: 'Kentucky Bourbon Cask',
    origin: 'Louisville Distillery, 1890',
    staves: 18,
    hoops: 4,
    charId: 'heavy',
    reward: 40,
    note: 'Deep #4 alligator char to draw rich amber vanillins from American white oak.',
  },
  {
    id: 'bordeaux-barrique',
    name: 'Bordeaux Barrique',
    origin: 'Gironde Cellars',
    staves: 16,
    hoops: 4,
    charId: 'light',
    reward: 35,
    note: 'Gentle slow toast preserves delicate fruit notes for claret aging.',
  },
  {
    id: 'sherry-butt',
    name: 'Oloroso Sherry Butt',
    origin: 'Jerez Bodega',
    staves: 20,
    hoops: 6,
    charId: 'medium',
    reward: 50,
    note: 'Broad-bellied 500L butt bound with six forged iron hoops for sea transport.',
  },
  {
    id: 'speyside-hogshead',
    name: 'Speyside Hogshead',
    origin: 'Craigellachie Cooperage',
    staves: 18,
    hoops: 4,
    charId: 'medium',
    reward: 45,
    note: 'Balanced medium toast for Highland single malt maturation.',
  },
  {
    id: 'ruby-port-pipe',
    name: 'Ruby Port Pipe',
    origin: 'Douro Valley',
    staves: 22,
    hoops: 6,
    charId: 'light',
    reward: 55,
    note: 'Tall, narrow-chime pipe steamed slowly over seasoned oak offcuts.',
  },
  {
    id: 'islay-quarter',
    name: 'Islay Quarter Cask',
    origin: 'Port Ellen Pier',
    staves: 14,
    hoops: 4,
    charId: 'heavy',
    reward: 42,
    note: 'Compact pack-horse cask with heavy char for rapid coastal aging.',
  },
  {
    id: 'napa-puncheon',
    name: 'Napa Valley Puncheon',
    origin: 'St. Helena Stone Winery',
    staves: 20,
    hoops: 6,
    charId: 'medium',
    reward: 58,
    note: 'Thick-staved cellar puncheon built to hold a full harvest vintage.',
  },
  {
    id: 'cognac-tiercon',
    name: 'Cognac Limousin Tiercon',
    origin: 'Charente Riverbank',
    staves: 16,
    hoops: 4,
    charId: 'light',
    reward: 48,
    note: 'Wide-grained oak toasted lightly to coax out floral rancio.',
  },
  {
    id: 'madeira-drum',
    name: 'Madeira Estufa Drum',
    origin: 'Funchal Wharf',
    staves: 18,
    hoops: 6,
    charId: 'medium',
    reward: 54,
    note: 'Reinforced hoops built to endure warm attic estufagem aging.',
  },
  {
    id: 'demerara-rum',
    name: 'Demerara Rum Cask',
    origin: 'Georgetown Docks',
    staves: 18,
    hoops: 4,
    charId: 'heavy',
    reward: 52,
    note: 'Blistered #4 char tames fiery molasses distillate into velvet.',
  },
  {
    id: 'brine-firkin',
    name: 'Harbor Brine Firkin',
    origin: 'Gloucester Salt Works',
    staves: 14,
    hoops: 4,
    charId: 'light',
    reward: 36,
    note: 'Tight-crozed provisioner firkin tested for zero brine seepage.',
  },
  {
    id: 'master-reserve',
    name: "Master Cooper's Reserve",
    origin: '1890 Guild Exhibition',
    staves: 24,
    hoops: 6,
    charId: 'heavy',
    reward: 75,
    note: 'Showpiece 24-stave exhibition cask demanding flawless char and seal.',
  },
];

export const TOOLS = [
  {
    id: 'bellows',
    name: 'Oak-Chip Bellows',
    cost: 45,
    desc: 'Steadier ember airflow (+35% toast control).',
  },
  {
    id: 'windlass',
    name: 'Double-Ratchet Windlass',
    cost: 60,
    desc: 'Smoother cable pull (+30% winch power, lower tension).',
  },
  {
    id: 'mallet',
    name: 'Copper-Headed Mallet',
    cost: 75,
    desc: 'Heavier, non-sparking blows (+35% hoop driving).',
  },
  {
    id: 'croze',
    name: 'Brass-Bound Croze Plane',
    cost: 90,
    desc: 'Crisp chime grooves (+40% croze & head speed).',
  },
  {
    id: 'adze',
    name: "Forged Cooper's Adze",
    cost: 120,
    desc: 'Guild hallmark finish (+20% florins per barrel).',
  },
];

export function getCommission(commissionId) {
  return COMMISSIONS.find((c) => c.id === commissionId) || COMMISSIONS[0];
}

export function createBarrelSession(commissionId) {
  const spec = getCommission(commissionId);
  return {
    commissionId: spec.id,
    stage: 'staves',
    stavesPlaced: 0,
    toastLevel: 0,
    steamLevel: 0,
    winchProgress: 0,
    winchTension: 0,
    hoopIndex: 0,
    hoopProgress: 0,
    crozeProgress: 0,
    waterLevel: 0,
    sealScore: 0,
    stars: 0,
    earnedFlorins: 0,
    toastAccuracy: 0,
    leakDrops: 0,
  };
}

export function createInitialState() {
  return {
    florins: 25,
    completedCount: 0,
    completedIds: [],
    unlockedTools: [],
    gallery: [],
    barrel: createBarrelSession(COMMISSIONS[0].id),
  };
}

export function selectCommission(state, commissionId) {
  const spec = getCommission(commissionId);
  return {
    ...state,
    barrel: createBarrelSession(spec.id),
  };
}

export function placeStave(state, count = 1) {
  const { barrel } = state;
  if (barrel.stage !== 'staves') return state;
  const spec = getCommission(barrel.commissionId);
  const nextCount = Math.min(spec.staves, barrel.stavesPlaced + Math.max(1, count));
  const done = nextCount >= spec.staves;
  return {
    ...state,
    barrel: {
      ...barrel,
      stavesPlaced: nextCount,
      stage: done ? 'toast' : 'staves',
    },
  };
}

export function stokeFire(state, heatDelta = 10) {
  const { barrel } = state;
  if (barrel.stage !== 'toast') return state;
  const hasBellows = state.unlockedTools.includes('bellows');
  const effectiveDelta = hasBellows ? heatDelta * 1.15 : heatDelta;
  const nextToast = Math.min(100, Math.max(0, +(barrel.toastLevel + effectiveDelta).toFixed(1)));
  const nextSteam = Math.min(100, Math.max(0, +(barrel.steamLevel + Math.abs(effectiveDelta) * 1.4).toFixed(1)));
  return {
    ...state,
    barrel: {
      ...barrel,
      toastLevel: nextToast,
      steamLevel: nextSteam,
    },
  };
}

export function advanceFromToast(state) {
  const { barrel } = state;
  if (barrel.stage !== 'toast') return { ok: false, state, reason: 'Not in toast stage.' };
  if (barrel.toastLevel < 15) {
    return { ok: false, state, reason: 'Toast the oak staves to at least 15% before winching.' };
  }
  return {
    ok: true,
    state: {
      ...state,
      barrel: {
        ...barrel,
        stage: 'winch',
      },
    },
  };
}

export function crankWinch(state, pullDelta = 18) {
  const { barrel } = state;
  if (barrel.stage !== 'winch') return state;
  const hasWindlass = state.unlockedTools.includes('windlass');
  const steamFactor = 0.65 + (barrel.steamLevel / 100) * 0.5;
  const pullBoost = hasWindlass ? 1.3 : 1.0;
  const nextProgress = Math.min(100, +(barrel.winchProgress + pullDelta * steamFactor * pullBoost).toFixed(1));
  const tensionStep = hasWindlass ? pullDelta * 0.35 : pullDelta * 0.55;
  const nextTension = Math.min(100, +(barrel.winchTension + tensionStep).toFixed(1));
  const done = nextProgress >= 100;

  return {
    ...state,
    barrel: {
      ...barrel,
      winchProgress: nextProgress,
      winchTension: done ? 0 : nextTension,
      stage: done ? 'hoops' : 'winch',
    },
  };
}

export function easeWinchTension(state, amount = 22) {
  const { barrel } = state;
  if (barrel.stage !== 'winch') return state;
  return {
    ...state,
    barrel: {
      ...barrel,
      winchTension: Math.max(0, +(barrel.winchTension - amount).toFixed(1)),
    },
  };
}

export function driveHoop(state, power = 35) {
  const { barrel } = state;
  if (barrel.stage !== 'hoops') return state;
  const spec = getCommission(barrel.commissionId);
  const hasMallet = state.unlockedTools.includes('mallet');
  const effectivePower = hasMallet ? power * 1.35 : power;
  const rawProgress = barrel.hoopProgress + effectivePower;

  if (rawProgress < 100) {
    return {
      ...state,
      barrel: {
        ...barrel,
        hoopProgress: +rawProgress.toFixed(1),
      },
    };
  }

  const nextHoopIndex = barrel.hoopIndex + 1;
  const allHoopsSeated = nextHoopIndex >= spec.hoops;
  return {
    ...state,
    barrel: {
      ...barrel,
      hoopIndex: allHoopsSeated ? spec.hoops : nextHoopIndex,
      hoopProgress: allHoopsSeated ? 100 : 0,
      stage: allHoopsSeated ? 'croze' : 'hoops',
    },
  };
}

export function planeCroze(state, delta = 35) {
  const { barrel } = state;
  if (barrel.stage !== 'croze') return state;
  const hasCroze = state.unlockedTools.includes('croze');
  const effectiveDelta = hasCroze ? delta * 1.4 : delta;
  const nextProgress = Math.min(100, +(barrel.crozeProgress + effectiveDelta).toFixed(1));
  const done = nextProgress >= 100;
  return {
    ...state,
    barrel: {
      ...barrel,
      crozeProgress: nextProgress,
      stage: done ? 'test' : 'croze',
    },
  };
}

export function evaluateBarrel(barrel, unlockedTools = []) {
  const spec = getCommission(barrel.commissionId);
  const charSpec = CHAR_LEVELS[spec.charId];
  const dist = Math.abs(barrel.toastLevel - charSpec.target);
  const inBand = barrel.toastLevel >= charSpec.min && barrel.toastLevel <= charSpec.max;

  let toastAccuracy;
  if (dist <= 4) {
    toastAccuracy = 100;
  } else if (inBand) {
    toastAccuracy = Math.max(82, Math.round(100 - dist * 1.1));
  } else {
    toastAccuracy = Math.max(45, Math.round(90 - dist * 1.4));
  }

  const sealScore = Math.min(100, Math.max(60, Math.round(toastAccuracy * 0.65 + 35)));
  let stars = 1;
  if (sealScore >= 90) stars = 3;
  else if (sealScore >= 76) stars = 2;

  const starMultiplier = stars === 3 ? 1.25 : stars === 2 ? 1.0 : 0.75;
  const adzeBonus = unlockedTools.includes('adze') ? 1.2 : 1.0;
  const earnedFlorins = Math.round(spec.reward * starMultiplier * adzeBonus);
  const leakDrops = stars === 3 ? 0 : stars === 2 ? 1 : 3;

  return {
    sealScore,
    toastAccuracy,
    stars,
    earnedFlorins,
    leakDrops,
  };
}

export function runWaterTest(state) {
  const { barrel } = state;
  if (barrel.stage !== 'test') return state;
  const spec = getCommission(barrel.commissionId);
  const result = evaluateBarrel(barrel, state.unlockedTools);

  const completedEntry = {
    id: `${spec.id}-${state.completedCount + 1}`,
    commissionId: spec.id,
    name: spec.name,
    charId: spec.charId,
    toastLevel: barrel.toastLevel,
    stars: result.stars,
    sealScore: result.sealScore,
    florins: result.earnedFlorins,
  };

  const completedIds = state.completedIds.includes(spec.id)
    ? state.completedIds
    : [...state.completedIds, spec.id];

  return {
    ...state,
    florins: state.florins + result.earnedFlorins,
    completedCount: state.completedCount + 1,
    completedIds,
    gallery: [completedEntry, ...state.gallery].slice(0, 24),
    barrel: {
      ...barrel,
      waterLevel: 100,
      sealScore: result.sealScore,
      toastAccuracy: result.toastAccuracy,
      stars: result.stars,
      earnedFlorins: result.earnedFlorins,
      leakDrops: result.leakDrops,
      stage: 'complete',
    },
  };
}

export function unlockTool(state, toolId) {
  const tool = TOOLS.find((t) => t.id === toolId);
  if (!tool) return { ok: false, state, reason: 'Unknown tool.' };
  if (state.unlockedTools.includes(toolId)) {
    return { ok: false, state, reason: 'Already in your cooperage.' };
  }
  if (state.florins < tool.cost) {
    return { ok: false, state, reason: `Need ${tool.cost - state.florins} more florins.` };
  }
  return {
    ok: true,
    state: {
      ...state,
      florins: state.florins - tool.cost,
      unlockedTools: [...state.unlockedTools, toolId],
    },
  };
}

export function getNextCommissionId(currentId) {
  const idx = COMMISSIONS.findIndex((c) => c.id === currentId);
  if (idx === -1) return COMMISSIONS[0].id;
  return COMMISSIONS[(idx + 1) % COMMISSIONS.length].id;
}
