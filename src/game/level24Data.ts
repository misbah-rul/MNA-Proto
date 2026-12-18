import { PLAYER_STAND_HEIGHT, WORLD_WIDTH } from './levelData';
import {
  Ladder,
  MallChaseGuard,
  MallFloorGuard,
  MallHideObject,
  MallVase,
  PassingWindow,
  Platform,
  Rect,
  Slope,
  WindowGuard,
  ZoneInfo,
} from './types';

export const L24_WORLD_WIDTH = WORLD_WIDTH;
export const L24_WORLD_HEIGHT = 1580;

export const L24_BLDG_LEFT = 104;
export const L24_BLDG_RIGHT = 696;

export const L24_START_SPAWN = { x: 604, y: 158 - PLAYER_STAND_HEIGHT };
export const L24_START_BANNER_RECT: Rect = { x: 584, y: 44, w: 72, h: 24 };
export const L24_END_GOAL_RECT: Rect = { x: 616, y: 1456, w: 74, h: 64 };

export const L24_ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Arcade Window Start',
    shortTitle: 'Top Ledge',
    tip: 'Climb out of the arcade window and move left past the passing-light windows (+3% SUS) and top-left guard (+5% SUS).',
  },
  {
    id: 2,
    title: 'Upper Duct Traverse',
    shortTitle: 'Drop & Duct',
    tip: 'Drop down on the left, cross the duct ledge past passing lights, and reach the top-right wall rungs.',
  },
  {
    id: 3,
    title: 'AC Units & Planters',
    shortTitle: 'Planter Climb',
    tip: 'Climb down the right rungs, hop across AC units, and climb the wall planters while dodging randomized flower vases (+2% SUS).',
  },
  {
    id: 4,
    title: 'First Door Guard',
    shortTitle: 'Vase Distraction',
    tip: 'Do NOT touch the ladder yet! Tap/click (or press E) on the top vase to lure the door guard left for 5 seconds, then climb down fast.',
  },
  {
    id: 5,
    title: 'Second Atrium Guard',
    shortTitle: 'Lower Atrium',
    tip: 'Time the second guard looking left, descend the ladder, and hop right across the lower AC units to the rungs.',
  },
  {
    id: 6,
    title: 'Sunshade Distraction',
    shortTitle: 'Sunshade Case',
    tip: 'Avoid the 2 random window guards, jump onto the left sunshade, and tap the flower case to lure the balcony guard left.',
  },
  {
    id: 7,
    title: 'Stairwell Chase & Hide',
    shortTitle: 'Chase & Crates',
    tip: 'Drop to the balcony and sprint down the stairs! Tap the hideable crate or bin (or 1/2/3) before the chasing guard catches you.',
  },
  {
    id: 8,
    title: 'Ground Floor Escape',
    shortTitle: 'Final Sprint',
    tip: 'Descend the final stairs, hide behind the ground box while the guard looks right, then sprint right to END when he turns left.',
  },
];

export function createLevel24Platforms(): Platform[] {
  return [
    // Invisible outer side safety boundaries (at building edges so player stays on exterior facade)
    { id: 'l24-wall-top', x: 0, y: 0, w: L24_WORLD_WIDTH, h: 24, isWall: true },
    { id: 'l24-wall-bottom', x: 0, y: L24_WORLD_HEIGHT - 60, w: L24_WORLD_WIDTH, h: 60, isWall: true },
    { id: 'l24-wall-left', x: 0, y: 0, w: L24_BLDG_LEFT, h: L24_WORLD_HEIGHT, isWall: true },
    { id: 'l24-wall-right', x: L24_BLDG_RIGHT, y: 0, w: L24_WORLD_WIDTH - L24_BLDG_RIGHT, h: L24_WORLD_HEIGHT, isWall: true },

    // 1. Top ledge (START on right, drop down on left)
    { id: 'l24-top-ledge-r', x: 510, y: 158, w: 170, h: 12, oneWay: true, kind: 'LEDGE' },
    { id: 'l24-top-ledge-mid', x: 256, y: 144, w: 212, h: 12, oneWay: true, kind: 'LEDGE' },
    { id: 'l24-top-ledge-l', x: 128, y: 158, w: 94, h: 12, oneWay: true, kind: 'LEDGE' },

    // 4. Drop-down & duct roof ledge (going left -> right)
    { id: 'l24-duct-left', x: 104, y: 248, w: 162, h: 12, oneWay: true, kind: 'DUCT' },
    { id: 'l24-duct-mid', x: 298, y: 230, w: 210, h: 12, oneWay: true, kind: 'DUCT' },
    { id: 'l24-duct-right', x: 528, y: 298, w: 154, h: 14, oneWay: true, kind: 'DUCT' },

    // 5. Mid-right ledge below wall rungs + 2 AC units + staggered planters
    { id: 'l24-mid-right-floor', x: 396, y: 552, w: 286, h: 12, oneWay: true, kind: 'CONCRETE' },
    { id: 'l24-ac-1', x: 538, y: 516, w: 72, h: 36, oneWay: true, kind: 'AC' },
    { id: 'l24-ac-2', x: 432, y: 516, w: 72, h: 36, oneWay: true, kind: 'AC' },

    // Staggered wall planters leading up-left to #6 top planter
    { id: 'l24-planter-1', x: 382, y: 472, w: 64, h: 10, oneWay: true, kind: 'PLANTER' },
    { id: 'l24-planter-2', x: 466, y: 428, w: 64, h: 10, oneWay: true, kind: 'PLANTER' },
    { id: 'l24-planter-3', x: 392, y: 384, w: 64, h: 10, oneWay: true, kind: 'PLANTER' },
    // Top planter / ladder head platform (#6)
    { id: 'l24-planter-top', x: 318, y: 344, w: 112, h: 12, oneWay: true, kind: 'PLANTER' },

    // 7. Lower atrium floor + 2 AC units leading to lower-right wall rungs
    { id: 'l24-atrium-floor', x: 104, y: 696, w: 542, h: 14, oneWay: true, kind: 'CONCRETE' },
    { id: 'l24-ac-3', x: 416, y: 660, w: 72, h: 36, oneWay: true, kind: 'AC' },
    { id: 'l24-ac-4', x: 518, y: 660, w: 72, h: 36, oneWay: true, kind: 'AC' },

    // 8. Right-side shelf & Sunshade canopy on the left
    { id: 'l24-sunshade-shelf', x: 510, y: 896, w: 172, h: 12, oneWay: true, kind: 'CONCRETE' },
    { id: 'l24-sunshade', x: 368, y: 882, w: 126, h: 14, oneWay: true, kind: 'SUNSHADE' },

    // 9. Balcony floor (with duct overhang and balcony railing)
    { id: 'l24-balcony-floor', x: 104, y: 1086, w: 592, h: 16, oneWay: true, kind: 'BALCONY' },

    // 9. Mid stairwell landing (Crates & Bin hiding area)
    { id: 'l24-mid-landing', x: 104, y: 1304, w: 214, h: 16, oneWay: true, kind: 'CONCRETE' },
    // Top stair entry platform on balcony
    { id: 'l24-stair-top-pad', x: 472, y: 1086, w: 88, h: 16, oneWay: true, kind: 'BALCONY' },

    // 10. Ground floor (Base of stairs -> Ground box -> END right exit)
    { id: 'l24-ground-floor', x: 104, y: 1520, w: 592, h: 20, oneWay: false, kind: 'CONCRETE' },
  ];
}

export function createLevel24Slopes(): Slope[] {
  return [
    // #1 Top ledge slight angled connectors
    { id: 'l24-slope-top-r', x1: 468, y1: 144, x2: 510, y2: 158, kind: 'DUCT' },
    { id: 'l24-slope-top-l', x1: 222, y1: 158, x2: 256, y2: 144, kind: 'DUCT' },
    // #4 Duct connectors
    { id: 'l24-slope-duct-1', x1: 266, y1: 248, x2: 298, y2: 230, kind: 'DUCT' },
    { id: 'l24-slope-duct-2', x1: 508, y1: 230, x2: 528, y2: 298, kind: 'DUCT' },
    // #9 Upper exterior staircase: Balcony (x=472, y=1086) down-left to Mid Landing (x=282, y=1304)
    { id: 'l24-stair-upper', x1: 282, y1: 1304, x2: 472, y2: 1086, kind: 'STAIR' },
    // #10 Lower exterior staircase: Mid Landing (x=268, y=1304) down-right to Ground Floor (x=448, y=1520)
    { id: 'l24-stair-lower', x1: 268, y1: 1304, x2: 448, y2: 1520, kind: 'STAIR' },
  ];
}

export function createLevel24Ladders(): Ladder[] {
  return [
    // #5 Upper-right wall rungs
    { id: 'l24-rungs-upper', x: 650, y: 298, w: 34, h: 254, revealed: true, revealProgress: 1, kind: 'RUNGS' },
    // #6 & #7 Atrium vertical ladder (must distract First Door Guard before touching!)
    { id: 'l24-atrium-ladder', x: 326, y: 344, w: 36, h: 352, revealed: true, revealProgress: 1, kind: 'LADDER' },
    // #8 Lower-right wall rungs
    { id: 'l24-rungs-lower', x: 650, y: 696, w: 34, h: 200, revealed: true, revealProgress: 1, kind: 'RUNGS' },
  ];
}

export function createLevel24PassingWindows(): PassingWindow[] {
  const mk = (id: string, x: number, y: number, w = 52, h = 50): PassingWindow => ({
    id,
    x,
    y,
    w,
    h,
    state: 'OFF',
    timer: 1.0 + Math.random() * 1.4,
  });

  return [
    // Row 1 (Top ledge #2)
    mk('pw-top-1', 274, 82),
    mk('pw-top-2', 334, 82),
    mk('pw-top-3', 394, 82),
    // Row 2 (Duct ledge #4)
    mk('pw-duct-1', 274, 174),
    mk('pw-duct-2', 334, 174),
    mk('pw-duct-3', 394, 174),
    // Row 3 (Above atrium #2 left)
    mk('pw-mid-1', 124, 282),
    mk('pw-mid-2', 184, 282),
    mk('pw-mid-3', 244, 282),
    // Row 4 (Lower balcony left & right)
    mk('pw-bal-1', 126, 984),
    mk('pw-bal-2', 186, 984),
    mk('pw-bal-3', 246, 984),
    mk('pw-bal-4', 474, 984),
    mk('pw-bal-5', 534, 984),
    mk('pw-bal-6', 594, 984),
  ];
}

export function createLevel24WindowGuards(): WindowGuard[] {
  // Section #8 has two pairs of windows; 1 guard is randomly placed in one window per pair
  const pair1Right = Math.random() < 0.5;
  const pair2Right = Math.random() < 0.5;

  return [
    // #3 Top-left window guard
    {
      id: 'wg-top-left',
      x: 142,
      y: 84,
      w: 44,
      h: 64,
      lookDir: 1,
      sweepTimer: 1.5,
      sweepPeriod: 2.8,
      coneLength: 105,
      isEndgame: false,
      susDamage: 5,
    },
    // #4 Upper-right duct window guard
    {
      id: 'wg-upper-right',
      x: 562,
      y: 222,
      w: 44,
      h: 64,
      lookDir: -1,
      sweepTimer: 0.8,
      sweepPeriod: 2.6,
      coneLength: 112,
      isEndgame: false,
      susDamage: 5,
    },
    // #5 Mid-right window guard (near planters & AC)
    {
      id: 'wg-mid-right',
      x: 562,
      y: 416,
      w: 44,
      h: 64,
      lookDir: -1,
      sweepTimer: 1.2,
      sweepPeriod: 2.5,
      coneLength: 110,
      isEndgame: false,
      susDamage: 5,
    },
    // #7 Lower-right window guard (near lower AC units)
    {
      id: 'wg-lower-right',
      x: 562,
      y: 590,
      w: 44,
      h: 64,
      lookDir: -1,
      sweepTimer: 0.5,
      sweepPeriod: 2.7,
      coneLength: 108,
      isEndgame: false,
      susDamage: 5,
    },
    // #8 Pair 1 (randomly left or right window at y=740)
    {
      id: 'wg-pair-1',
      x: pair1Right ? 580 : 494,
      y: 740,
      w: 44,
      h: 64,
      lookDir: 1,
      sweepTimer: 1.1,
      sweepPeriod: 2.4,
      coneLength: 98,
      isEndgame: false,
      susDamage: 5,
    },
    // #8 Pair 2 (randomly left or right window at y=812)
    {
      id: 'wg-pair-2',
      x: pair2Right ? 580 : 494,
      y: 812,
      w: 44,
      h: 64,
      lookDir: 1,
      sweepTimer: 1.9,
      sweepPeriod: 2.6,
      coneLength: 98,
      isEndgame: false,
      susDamage: 5,
    },
  ];
}

export function createLevel24Vases(): MallVase[] {
  // Randomized hazard flower vases on the 3 staggered planters (#5)
  const planterSlots = [
    { x: 404, y: 454 },
    { x: 488, y: 410 },
    { x: 414, y: 366 },
  ];
  const hazardIdx1 = Math.floor(Math.random() * 3);
  const hazardIdx2 = (hazardIdx1 + 1 + Math.floor(Math.random() * 2)) % 3;

  const vases: MallVase[] = [
    {
      id: `vase-hazard-${hazardIdx1}`,
      x: planterSlots[hazardIdx1].x,
      y: planterSlots[hazardIdx1].y,
      w: 18,
      h: 18,
      broken: false,
      role: 'HAZARD',
    },
    {
      id: `vase-hazard-${hazardIdx2}`,
      x: planterSlots[hazardIdx2].x,
      y: planterSlots[hazardIdx2].y,
      w: 18,
      h: 18,
      broken: false,
      role: 'HAZARD',
    },
    // #6 Distraction vase on top planter (tap/click or press E to break!)
    {
      id: 'vase-distract-door',
      x: 386,
      y: 324,
      w: 22,
      h: 20,
      broken: false,
      role: 'DISTRACT_DOOR',
    },
    // #8 Distraction flower case on the sunshade (tap/click or press E to break!)
    {
      id: 'vase-distract-sunshade',
      x: 404,
      y: 862,
      w: 24,
      h: 20,
      broken: false,
      role: 'DISTRACT_SUNSHADE',
    },
  ];

  return vases;
}

export function createLevel24AtriumGuards(): {
  doorGuard: MallFloorGuard;
  secondGuard: WindowGuard;
  balconyGuard: MallFloorGuard;
  groundGuard: WindowGuard;
} {
  return {
    // #6 First Door Guard (upper atrium, watches right toward ladder; lured left for 5s by vase)
    doorGuard: {
      id: 'guard-door-1',
      x: 274,
      y: 446,
      homeX: 274,
      distractTargetX: 132,
      lookDir: 1,
      state: 'WATCHING',
      distractTimer: 0,
      watchLadderX: 365,
    },
    // #7 Second Guard (lower atrium, alternates looking LEFT and RIGHT; looking RIGHT sees ladder/ACs -> ENDGAME)
    secondGuard: {
      id: 'guard-atrium-2',
      x: 226,
      y: 598,
      w: 26,
      h: 52,
      lookDir: -1,
      sweepTimer: 2.2,
      sweepPeriod: 2.4,
      coneLength: 195,
      isEndgame: true,
      susDamage: 100,
    },
    // #8 Balcony Guard (watches right drop; lured left by sunshade flower case, then initiates chase #9)
    balconyGuard: {
      id: 'guard-balcony',
      x: 432,
      y: 1034,
      homeX: 432,
      distractTargetX: 146,
      lookDir: 1,
      state: 'WATCHING',
      distractTimer: 0,
    },
    // #10 Ground Floor Guard (looks LEFT and RIGHT; spots player -> ENDGAME)
    groundGuard: {
      id: 'guard-ground',
      x: 470,
      y: 1468,
      w: 26,
      h: 52,
      lookDir: 1,
      sweepTimer: 2.4,
      sweepPeriod: 2.6,
      coneLength: 185,
      isEndgame: true,
      susDamage: 100,
    },
  };
}

export function createLevel24ChaseGuard(): MallChaseGuard {
  return {
    active: false,
    phase: 'IDLE',
    x: 150,
    y: 1034,
    lookDir: 1,
    timer: 0,
    speed: 172,
    waypoints: [
      { x: 472, y: 1034 },
      { x: 282, y: 1252 },
      { x: 188, y: 1252 },
    ],
    waypointIndex: 0,
  };
}

export function createLevel24HideObjects(): MallHideObject[] {
  // 3 objects on the mid-landing (#9): Crate Stack 1, Crate Stack 2, Recycling Bin (1 randomly hideable!)
  const hideableIdx = Math.floor(Math.random() * 3);

  return [
    {
      id: 'mall-hide-0',
      index: 0,
      kind: 'CRATES',
      x: 118,
      y: 1244,
      w: 44,
      h: 60,
      isHideable: hideableIdx === 0,
      wrongFlashTimer: 0,
    },
    {
      id: 'mall-hide-1',
      index: 1,
      kind: 'CRATES',
      x: 174,
      y: 1252,
      w: 42,
      h: 52,
      isHideable: hideableIdx === 1,
      wrongFlashTimer: 0,
    },
    {
      id: 'mall-hide-2',
      index: 2,
      kind: 'BIN',
      x: 228,
      y: 1248,
      w: 40,
      h: 56,
      isHideable: hideableIdx === 2,
      wrongFlashTimer: 0,
    },
    // #10 Ground floor hiding box (always hideable when ground guard looks right)
    {
      id: 'mall-ground-box',
      index: 3,
      kind: 'GROUND_BOX',
      x: 344,
      y: 1466,
      w: 46,
      h: 54,
      isHideable: true,
      wrongFlashTimer: 0,
    },
  ];
}

export function getLevel24ZoneId(x: number, y: number): number {
  if (y < 190) return 1;
  if (y < 320) return 2;
  if (y < 570 && x > 380) return 3;
  if (y < 510 && x <= 380) return 4;
  if (y < 720) return 5;
  if (y < 930) return 6;
  if (y < 1340) return 7;
  return 8;
}
