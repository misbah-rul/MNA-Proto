import { PLAYER_STAND_HEIGHT } from './levelData';
import {
  Ladder,
  PassingWindow,
  Platform,
  Rect,
  TownDog,
  TownFoodSpot,
  TownGuard,
  TownHideSpot,
  TownHoverLight,
  TownPole,
  TownPushBoxes,
  TownSearchlight,
  TownStalker,
  ZoneInfo,
} from './types';

export const L25_WORLD_WIDTH = 3400;
export const L25_WORLD_HEIGHT = 640;
export const L25_GROUND_Y = 540;

export const L25_START_SPAWN = { x: 46, y: L25_GROUND_Y - PLAYER_STAND_HEIGHT };
export const L25_START_BANNER_RECT: Rect = { x: 24, y: 452, w: 72, h: 24 };
export const L25_END_GOAL_RECT: Rect = { x: 3292, y: 454, w: 78, h: 86 };
export const L25_OAR_RECT: Rect = { x: 2594, y: 382, w: 38, h: 30 };
export const L25_BOAT_DOCK_X = 2758;
export const L25_OCEAN_START_X = 2755;
export const L25_OCEAN_END_X = 3255;

export const L25_ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Mall Exit Start',
    shortTitle: 'Outside Mall',
    tip: 'Step out onto the 3 AM street and head south toward the guard tower.',
  },
  {
    id: 2,
    title: 'Guard & Searchlight',
    shortTitle: 'Searchlight',
    tip: 'Slip past the sweeping tower searchlight (+10% SUS) and the passing-light guard (+3% SUS).',
  },
  {
    id: 3,
    title: 'Mall Perimeter Fence',
    shortTitle: 'Fence Escape',
    tip: 'Wait until the perimeter guard turns away, then climb the ladder, hop the fence, and climb the house ladder before he sees you (Endgame!).',
  },
  {
    id: 4,
    title: 'Pole Crossing',
    shortTitle: 'Utility Pole',
    tip: 'Tap/click (or press E) the pole beside the balcony to bridge the gap. Wait until the guard below moves away before crossing (+5% SUS).',
  },
  {
    id: 5,
    title: 'Windows & Ladder',
    shortTitle: 'Random Light',
    tip: 'Dodge the randomized passing-light window (+3% SUS), then climb down the ladder only when the Endgame guard to your left is away.',
  },
  {
    id: 6,
    title: 'Garage & Stalker',
    shortTitle: 'Creepy Stalker',
    tip: 'Avoid the alley guard (+3% SUS), then sprint up the garage wall rungs and hide behind the right Tires, Oil Drum, or Boxes (1-3) before the stalker catches you!',
  },
  {
    id: 7,
    title: 'Boxes, Dog & Food',
    shortTitle: 'Dog & Fence',
    tip: 'Double-tap the roof boxes to drop a path down, then find the dog food on one of the 3 red spots while dodging the fence guard (+3% SUS).',
  },
  {
    id: 8,
    title: 'Hovering Light & Oar',
    shortTitle: 'Boat Oar',
    tip: 'Hide behind the bin or boxes to dodge the hovering alien light (+25% SUS). Grab the Boat Oar from the 2nd floor before boarding the boat!',
  },
  {
    id: 9,
    title: 'Lighthouse Crossing',
    shortTitle: 'Ocean Row',
    tip: 'Row across the bay past the searchlights (+10% SUS) and hovering ocean light (+25% SUS) to reach the Lighthouse!',
  },
];

export function createLevel25Platforms(): Platform[] {
  return [
    // Invisible world boundaries
    { id: 'l25-wall-top', x: 0, y: 0, w: L25_WORLD_WIDTH, h: 16, isWall: true },
    { id: 'l25-wall-left', x: -16, y: 0, w: 16, h: L25_WORLD_HEIGHT, isWall: true },
    { id: 'l25-wall-right', x: L25_WORLD_WIDTH, y: 0, w: 16, h: L25_WORLD_HEIGHT, isWall: true },

    // Main street ground up to boat dock, plus ocean island at the lighthouse
    { id: 'l25-ground-town', x: 0, y: L25_GROUND_Y, w: L25_OCEAN_START_X + 14, h: 100, isTerrain: true },
    { id: 'l25-ground-lighthouse', x: L25_OCEAN_END_X - 10, y: L25_GROUND_Y, w: L25_WORLD_WIDTH - L25_OCEAN_END_X + 20, h: 100, isTerrain: true },

    // #3 Mall perimeter chain-link fence wall & top climb ledge
    { id: 'l25-fence-wall', x: 586, y: 410, w: 12, h: 130, isWall: true },
    { id: 'l25-fence-top', x: 536, y: 400, w: 68, h: 10, oneWay: true, kind: 'LEDGE' },

    // #4 House A (2nd floor balcony)
    { id: 'l25-house-a-2f', x: 644, y: 412, w: 266, h: 12, oneWay: true, kind: 'BALCONY' },

    // #5 House B (2nd floor & windows)
    { id: 'l25-house-b-2f', x: 1032, y: 412, w: 324, h: 12, oneWay: true, kind: 'BALCONY' },

    // #6 Garage (upper floor + right exterior wall requiring pushed boxes to descend)
    { id: 'l25-garage-2f', x: 1554, y: 408, w: 292, h: 12, oneWay: true, kind: 'CONCRETE' },
    { id: 'l25-garage-right-wall', x: 1844, y: 414, w: 12, h: 126, isWall: true },

    // #8 Dockside Warehouse (2nd floor with Oar)
    { id: 'l25-dock-2f', x: 2318, y: 414, w: 366, h: 12, oneWay: true, kind: 'BALCONY' },
  ];
}

export function createLevel25Ladders(): Ladder[] {
  return [
    // #3 Mall fence climb ladder
    { id: 'l25-lad-fence', x: 548, y: 400, w: 28, h: 140, revealed: true, revealProgress: 1, kind: 'LADDER' },
    // #3 House A exterior ladder up to 2nd floor
    { id: 'l25-lad-house-a', x: 656, y: 412, w: 28, h: 128, revealed: true, revealProgress: 1, kind: 'LADDER' },
    // #5 House B right ladder down to alley
    { id: 'l25-lad-house-b', x: 1320, y: 412, w: 28, h: 128, revealed: true, revealProgress: 1, kind: 'LADDER' },
    // #6 Garage wall rungs (player & stalker climb here)
    { id: 'l25-rungs-garage', x: 1796, y: 408, w: 28, h: 132, revealed: true, revealProgress: 1, kind: 'RUNGS' },
    // #8 Dock warehouse left & right ladders
    { id: 'l25-lad-dock-l', x: 2328, y: 414, w: 28, h: 126, revealed: true, revealProgress: 1, kind: 'LADDER' },
    { id: 'l25-lad-dock-r', x: 2646, y: 414, w: 28, h: 126, revealed: true, revealProgress: 1, kind: 'LADDER' },
  ];
}

export function createLevel25Pole(): TownPole {
  return {
    x: 904,
    y: 412,
    length: 134,
    state: 'UPRIGHT',
    angle: 0,
  };
}

export function createLevel25PushBoxes(): TownPushBoxes {
  return {
    x: 1814,
    y: 368,
    w: 38,
    h: 40,
    taps: 0,
    fallenX: 1858,
    fallenY: 472,
    fallenW: 54,
    fallenH: 68,
    fallProgress: 0,
  };
}

export function createLevel25PassingWindows(): PassingWindow[] {
  // #5: Randomly pick ONE of the two windows on House B to emit passing light
  const pickFirst = Math.random() < 0.5;
  const x = pickFirst ? 1104 : 1212;
  return [
    {
      id: 'l25-rand-win',
      x,
      y: 350,
      w: 56,
      h: 46,
      state: 'OFF',
      timer: 0.9,
    },
  ];
}

export function createLevel25Guards(): TownGuard[] {
  return [
    // #2 Street passing-light guard (+3% SUS)
    {
      id: 'l25-guard-street',
      x: 345,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 292,
      maxX: 438,
      speed: 62,
      dir: 1,
      coneLength: 102,
      susDamage: 3,
      isEndgame: false,
    },
    // #3 Mall perimeter Endgame guard
    {
      id: 'l25-guard-perimeter',
      x: 470,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 452,
      maxX: 566,
      speed: 58,
      dir: 1,
      coneLength: 118,
      susDamage: 0,
      isEndgame: true,
    },
    // #4 Guard patrolling under the utility pole (+5% SUS when crossing directly above)
    {
      id: 'l25-guard-under-pole',
      x: 960,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 845,
      maxX: 1070,
      speed: 74,
      dir: -1,
      coneLength: 92,
      susDamage: 5,
      isEndgame: false,
      watchPoleRange: [902, 1036],
    },
    // #5 Guard to the left of House B descent ladder (Endgame!)
    {
      id: 'l25-guard-ladder-left',
      x: 1170,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 1095,
      maxX: 1304,
      speed: 66,
      dir: 1,
      coneLength: 120,
      susDamage: 0,
      isEndgame: true,
      watchLadderX: 1334,
    },
    // #6 Alley passing-light guard before garage (+3% SUS)
    {
      id: 'l25-guard-alley',
      x: 1440,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 1388,
      maxX: 1528,
      speed: 62,
      dir: 1,
      coneLength: 98,
      susDamage: 3,
      isEndgame: false,
    },
    // #7 Guard behind fence with light (+3% SUS)
    {
      id: 'l25-guard-fence',
      x: 2140,
      y: L25_GROUND_Y - 40,
      w: 18,
      h: 40,
      minX: 1990,
      maxX: 2265,
      speed: 72,
      dir: -1,
      coneLength: 104,
      susDamage: 3,
      isEndgame: false,
      behindFence: true,
    },
  ];
}

export function createLevel25Searchlights(): TownSearchlight[] {
  return [
    // #2 Mall guard tower overhead searchlight (+10% SUS)
    {
      id: 'l25-sl-tower',
      originX: 256,
      originY: 300,
      groundY: L25_GROUND_Y,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.48,
      sweepSpeed: 1.25,
      phaseOffset: 0.3,
      beamHalfWidth: 34,
      susDamage: 10,
      kind: 'TOWER',
    },
    // #9 Mid-bay beacon lighthouse searchlight (+10% SUS, NOT Endgame)
    {
      id: 'l25-sl-reef',
      originX: 2962,
      originY: 422,
      groundY: L25_GROUND_Y + 6,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.65,
      sweepSpeed: 1.12,
      phaseOffset: 1.4,
      beamHalfWidth: 32,
      susDamage: 10,
      kind: 'LIGHTHOUSE',
    },
    // #9 Far-right main lighthouse searchlight (+10% SUS, NOT Endgame)
    {
      id: 'l25-sl-main',
      originX: 3328,
      originY: 318,
      groundY: L25_GROUND_Y + 6,
      baseAngle: Math.PI * 0.66,
      sweepAmplitude: 0.38,
      sweepSpeed: 0.92,
      phaseOffset: 2.7,
      beamHalfWidth: 36,
      susDamage: 10,
      kind: 'LIGHTHOUSE',
    },
  ];
}

export function createLevel25Stalker(): TownStalker {
  return {
    x: 1680,
    y: L25_GROUND_Y - PLAYER_STAND_HEIGHT,
    homeX: 1680,
    homeY: L25_GROUND_Y - PLAYER_STAND_HEIGHT,
    phase: 'IDLE',
    timer: 0,
    speed: 138,
  };
}

export function createLevel25HideSpots(): TownHideSpot[] {
  const randomGarageIdx = Math.floor(Math.random() * 3);
  return [
    // #6 Garage upper floor (1 of 3 randomly hideable)
    {
      id: 'l25-hide-tires',
      index: 0,
      zone: 'GARAGE_TOP',
      kind: 'TIRES',
      x: 1580,
      y: 368,
      w: 44,
      h: 40,
      isHideable: randomGarageIdx === 0,
      wrongFlashTimer: 0,
    },
    {
      id: 'l25-hide-oil',
      index: 1,
      zone: 'GARAGE_TOP',
      kind: 'OIL_DRUM',
      x: 1652,
      y: 368,
      w: 38,
      h: 40,
      isHideable: randomGarageIdx === 1,
      wrongFlashTimer: 0,
    },
    {
      id: 'l25-hide-boxes',
      index: 2,
      zone: 'GARAGE_TOP',
      kind: 'BOXES',
      x: 1718,
      y: 368,
      w: 44,
      h: 40,
      isHideable: randomGarageIdx === 2,
      wrongFlashTimer: 0,
    },
    // #8 Dockside hiding shelters (Recycling bin & boxes — all hideable against hovering light)
    {
      id: 'l25-hide-dock-bin',
      index: 0,
      zone: 'DOCK',
      kind: 'BIN',
      x: 2404,
      y: L25_GROUND_Y - 42,
      w: 38,
      h: 42,
      isHideable: true,
      wrongFlashTimer: 0,
    },
    {
      id: 'l25-hide-dock-boxes1',
      index: 1,
      zone: 'DOCK',
      kind: 'BOXES',
      x: 2510,
      y: L25_GROUND_Y - 42,
      w: 44,
      h: 42,
      isHideable: true,
      wrongFlashTimer: 0,
    },
    {
      id: 'l25-hide-dock-boxes2',
      index: 2,
      zone: 'DOCK',
      kind: 'BOXES',
      x: 2688,
      y: L25_GROUND_Y - 42,
      w: 44,
      h: 42,
      isHideable: true,
      wrongFlashTimer: 0,
    },
  ];
}

export function createLevel25Dog(): TownDog {
  return {
    x: 1958,
    y: L25_GROUND_Y - 22,
    active: false,
    fed: false,
    barkTimer: 1.6,
    facing: -1,
  };
}

export function createLevel25FoodSpots(): TownFoodSpot[] {
  const randomIdx = Math.floor(Math.random() * 3);
  return [
    { id: 'l25-food-1', x: 1998, y: L25_GROUND_Y - 8, hasFood: randomIdx === 0, checked: false },
    { id: 'l25-food-2', x: 2118, y: L25_GROUND_Y - 8, hasFood: randomIdx === 1, checked: false },
    { id: 'l25-food-3', x: 2236, y: L25_GROUND_Y - 8, hasFood: randomIdx === 2, checked: false },
  ];
}

export function createLevel25HoverLights(): TownHoverLight[] {
  return [
    // #8 Hovering mysterious light patrolling between dock building and boat (+25% SUS)
    {
      id: 'l25-hover-dock',
      x: 2620,
      y: 478,
      minX: 2335,
      maxX: 2738,
      baseY: 478,
      speed: 122,
      dir: -1,
      radius: 15,
      susDamage: 25,
      section: 'DOCK',
    },
    // #9 Hovering creepy light above the ocean (+25% SUS)
    {
      id: 'l25-hover-ocean',
      x: 3090,
      y: 492,
      minX: 2815,
      maxX: 3220,
      baseY: 492,
      speed: 112,
      dir: -1,
      radius: 16,
      susDamage: 25,
      section: 'OCEAN',
    },
  ];
}

export function getLevel25ZoneId(x: number): number {
  if (x < 175) return 1;
  if (x < 465) return 2;
  if (x < 710) return 3;
  if (x < 1045) return 4;
  if (x < 1375) return 5;
  if (x < 1830) return 6;
  if (x < 2310) return 7;
  if (x < 2760) return 8;
  return 9;
}
