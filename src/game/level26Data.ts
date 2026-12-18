import { PLAYER_STAND_HEIGHT } from './levelData';
import {
  Ladder,
  Platform,
  Rect,
  RescueAlertStalker,
  RescueFirstDog,
  RescueHideSpot,
  RescueHoverLight,
  RescueKeeper,
  RescueRooftopLight,
  RescueRooftopStalker,
  Slope,
  TownGuard,
  ZoneInfo,
} from './types';

export const L26_WORLD_WIDTH = 3400;
export const L26_WORLD_HEIGHT = 640;
export const L26_GROUND_Y = 540;
export const L26_ROOFTOP_Y = 276;
export const L26_SECOND_FLOOR_Y = 412;

export const L26_START_SPAWN = { x: 56, y: L26_GROUND_Y - PLAYER_STAND_HEIGHT };
export const L26_START_BANNER_RECT: Rect = { x: 34, y: 452, w: 72, h: 24 };
export const L26_END_GOAL_RECT: Rect = { x: 3260, y: 454, w: 78, h: 86 };

export const L26_BLOCKING_DOG_POS = { x: 1748, y: L26_GROUND_Y - 22 };
export const L26_BUILDING_DOOR_RECT: Rect = { x: 2394, y: 356, w: 28, h: 56 };

export const L26_ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Alley Entrance',
    shortTitle: 'Alley Start',
    tip: 'Step into Wrong Turn Alley—the Lighthouse Keeper left a note begging for help.',
  },
  {
    id: 2,
    title: 'First Stray Dog',
    shortTitle: 'First Dog',
    tip: 'The dog barks (+2% SUS) and follows you! Hide behind the right Sack, Dustbin, or Boxes (1-3) until it leaves left.',
  },
  {
    id: 3,
    title: 'Wrong Turn Alley',
    shortTitle: 'Shared Alley',
    tip: 'Slip past the patrolling alley creep (+3% SUS) and eerie Level 4 landmarks toward the tall brick building.',
  },
  {
    id: 4,
    title: 'Blocking Dog & Rungs',
    shortTitle: 'Dog Ahead',
    tip: 'Do NOT walk into the ferocious dog ahead (Endgame!). Hop onto the box and climb the wall rungs up to the rooftop.',
  },
  {
    id: 5,
    title: 'Rooftop Stalker & Lights',
    shortTitle: 'Rooftop Chase',
    tip: 'Tap either rooftop light [E] to switch both ON, leap the obstacles, and outrun the stalker (+3% SUS on contact).',
  },
  {
    id: 6,
    title: 'Mandatory Rooftop Key',
    shortTitle: 'Find Key',
    tip: 'Collect the randomly placed Key before descending the rooftop ladder—you can backtrack if you missed it.',
  },
  {
    id: 7,
    title: 'Locked Building Door',
    shortTitle: 'Enter Building',
    tip: 'Descend the rooftop ladder and unlock the left door [E] with your Key. Going right leads into a lethal hovering light!',
  },
  {
    id: 8,
    title: 'Alert Stalkers & Bin 1',
    shortTitle: 'Inside Building',
    tip: 'Head left past alert stalkers throwing debris (+3% SUS). Downstairs, immediately hide behind Trash Bin 1 from the hovering light!',
  },
  {
    id: 9,
    title: 'Trash Bins to Keeper',
    shortTitle: 'Reach Keeper',
    tip: 'Move right between the 2 Trash Bins whenever the hovering alien light sweeps away (contact = Endgame!).',
  },
  {
    id: 10,
    title: 'Free the Keeper',
    shortTitle: 'Rescue & Rungs',
    tip: 'Tap the Lighthouse Keeper [E] to cut his ropes, use the right Dustbin to dodge the light, and climb the wall rungs together!',
  },
  {
    id: 11,
    title: 'Upper Terrace Escape',
    shortTitle: 'Final Escape',
    tip: 'Sync with the upper hovering light across the terrace, climb down the far-right ladder, and reach END!',
  },
];

export function createLevel26Platforms(): Platform[] {
  return [
    // World bounds
    { id: 'l26-wall-top', x: 0, y: 0, w: L26_WORLD_WIDTH, h: 16, isWall: true },
    { id: 'l26-wall-left', x: -16, y: 0, w: 16, h: L26_WORLD_HEIGHT, isWall: true },
    { id: 'l26-wall-right', x: L26_WORLD_WIDTH, y: 0, w: 16, h: L26_WORLD_HEIGHT, isWall: true },

    // Ground street & interior floor
    { id: 'l26-ground', x: 0, y: L26_GROUND_Y, w: L26_WORLD_WIDTH, h: 100, isTerrain: true },

    // #4 Climbable box before blocking dog + small jump crates in shared section
    { id: 'l26-climb-box', x: 1656, y: 500, w: 44, h: 40, oneWay: true, kind: 'CONCRETE' },

    // #4/#8 Exterior left wall of the 2-story building (separates blocking dog from 1st-floor interior)
    { id: 'l26-bldg-left-wall', x: 1844, y: 282, w: 14, h: 258, isWall: true },

    // #5/#6 Rooftop deck & 2 jump obstacles ("Jump! Jump!")
    { id: 'l26-rooftop', x: 1692, y: L26_ROOFTOP_Y, w: 774, h: 12, oneWay: true, kind: 'CONCRETE' },
    { id: 'l26-roof-obs-1', x: 1972, y: L26_ROOFTOP_Y - 26, w: 34, h: 26, oneWay: true, kind: 'AC' },
    { id: 'l26-roof-obs-2', x: 2144, y: L26_ROOFTOP_Y - 28, w: 36, h: 28, oneWay: true, kind: 'AC' },

    // #7/#8 2nd Floor interior corridor (open from x=1858..1990 for descending stairs!)
    { id: 'l26-2f-floor', x: 1990, y: L26_SECOND_FLOOR_Y, w: 478, h: 12, oneWay: true, kind: 'CONCRETE' },
    // #7 Locked doorway wall (removed when player unlocks door with Key)
    { id: 'l26-door-wall', x: 2402, y: L26_ROOFTOP_Y + 12, w: 12, h: 124, isWall: true },

    // #10 Right interior wall separating 1st-floor building from alley exit
    { id: 'l26-bldg-right-wall', x: 2986, y: L26_SECOND_FLOOR_Y + 12, w: 12, h: 128, isWall: true },

    // #7/#11 Upper right terrace rooftop (cross from wall rungs at 2864 to far-right ladder at 3148)
    { id: 'l26-upper-terrace', x: 2468, y: L26_SECOND_FLOOR_Y, w: 708, h: 12, oneWay: true, kind: 'BALCONY' },
  ];
}

export function createLevel26Slopes(): Slope[] {
  return [
    // Interior staircase connecting 2nd floor (x=1992, y=412) down to 1st floor (x=1882, y=540)
    {
      id: 'l26-interior-stairs',
      x1: 1882,
      y1: L26_GROUND_Y,
      x2: 1994,
      y2: L26_SECOND_FLOOR_Y,
      kind: 'STAIR',
    },
  ];
}

export function createLevel26Ladders(): Ladder[] {
  return [
    // #4 Wall rungs climbing from beside box up to rooftop
    { id: 'l26-rungs-roof', x: 1700, y: L26_ROOFTOP_Y, w: 28, h: 234, revealed: true, revealProgress: 1, kind: 'RUNGS' },
    // #7 Ladder descending from rooftop down to 2nd-floor entrance landing
    { id: 'l26-lad-entry', x: 2436, y: L26_ROOFTOP_Y, w: 28, h: 136, revealed: true, revealProgress: 1, kind: 'LADDER' },
    // #10 Right wall rungs inside 1st floor climbing up to upper terrace
    { id: 'l26-rungs-escape', x: 2864, y: L26_SECOND_FLOOR_Y, w: 28, h: 128, revealed: true, revealProgress: 1, kind: 'RUNGS' },
    // #11 Far-right exterior ladder down to street exit END
    { id: 'l26-lad-exit', x: 3146, y: L26_SECOND_FLOOR_Y, w: 28, h: 128, revealed: true, revealProgress: 1, kind: 'LADDER' },
  ];
}

export function createLevel26FirstDog(): RescueFirstDog {
  return {
    x: 266,
    y: L26_GROUND_Y - 22,
    homeX: 266,
    phase: 'IDLE',
    barkTimer: 1.5,
    waitTimer: 0,
    facing: 1,
  };
}

export function createLevel26HideSpots(): RescueHideSpot[] {
  const randomDogSpot = Math.floor(Math.random() * 3);
  return [
    // #2 First dog cover objects (1 randomly hideable out of Sack, Dustbin, Boxes)
    {
      id: 'l26-hide-sack',
      index: 0,
      zone: 'DOG_START',
      kind: 'SACK',
      x: 332,
      y: L26_GROUND_Y - 40,
      w: 40,
      h: 40,
      isHideable: randomDogSpot === 0,
      wrongFlashTimer: 0,
    },
    {
      id: 'l26-hide-dustbin-1',
      index: 1,
      zone: 'DOG_START',
      kind: 'BIN',
      x: 416,
      y: L26_GROUND_Y - 44,
      w: 38,
      h: 44,
      isHideable: randomDogSpot === 1,
      wrongFlashTimer: 0,
    },
    {
      id: 'l26-hide-boxes-1',
      index: 2,
      zone: 'DOG_START',
      kind: 'BOXES',
      x: 506,
      y: L26_GROUND_Y - 44,
      w: 46,
      h: 44,
      isHideable: randomDogSpot === 2,
      wrongFlashTimer: 0,
    },
    // #8 & #9 Two interior trash bins + #10 right dustbin (all hideable against lower hovering light)
    {
      id: 'l26-bin-interior-1',
      index: 0,
      zone: 'BUILDING',
      kind: 'BIN',
      x: 2158,
      y: L26_GROUND_Y - 44,
      w: 38,
      h: 44,
      isHideable: true,
      wrongFlashTimer: 0,
    },
    {
      id: 'l26-bin-interior-2',
      index: 1,
      zone: 'BUILDING',
      kind: 'BIN',
      x: 2528,
      y: L26_GROUND_Y - 44,
      w: 38,
      h: 44,
      isHideable: true,
      wrongFlashTimer: 0,
    },
    {
      id: 'l26-bin-keeper-right',
      index: 2,
      zone: 'BUILDING',
      kind: 'BIN',
      x: 2792,
      y: L26_GROUND_Y - 44,
      w: 38,
      h: 44,
      isHideable: true,
      wrongFlashTimer: 0,
    },
  ];
}

export function createLevel26AlleyGuard(): TownGuard {
  // #3 Patrolling creep in the Level 4 shared alley section (+3% SUS)
  return {
    id: 'l26-alley-creep',
    x: 890,
    y: L26_GROUND_Y - 40,
    w: 18,
    h: 40,
    minX: 810,
    maxX: 1120,
    speed: 68,
    dir: 1,
    coneLength: 105,
    susDamage: 3,
    isEndgame: false,
  };
}

export function createLevel26RooftopStalker(): RescueRooftopStalker {
  return {
    x: 1775,
    y: L26_ROOFTOP_Y - PLAYER_STAND_HEIGHT,
    homeX: 1775,
    minX: 1715,
    maxX: 2425,
    speed: 128,
    active: false,
    stopped: false,
    facing: 1,
  };
}

export function createLevel26RooftopLights(): RescueRooftopLight[] {
  return [
    { id: 'l26-roof-light-1', x: 1898, y: L26_ROOFTOP_Y - 52 },
    { id: 'l26-roof-light-2', x: 2218, y: L26_ROOFTOP_Y - 52 },
  ];
}

export function createLevel26KeyRect(): Rect {
  // #6 Mandatory key randomly placed along the rooftop
  const spots = [1915, 2068, 2305];
  const chosenX = spots[Math.floor(Math.random() * spots.length)];
  return { x: chosenX, y: L26_ROOFTOP_Y - 22, w: 24, h: 16 };
}

export function createLevel26AlertStalkers(): RescueAlertStalker[] {
  return [
    // #8 Standing doorway stalker on 2nd floor
    {
      id: 'l26-alert-2f',
      x: 2152,
      y: L26_SECOND_FLOOR_Y - 42,
      floor: 2,
      throwTimer: 0.7,
    },
    // #8 Couch stalker on 1st floor
    {
      id: 'l26-alert-1f',
      x: 2046,
      y: L26_GROUND_Y - 38,
      floor: 1,
      throwTimer: 0.9,
    },
  ];
}

export function createLevel26HoverLights(): RescueHoverLight[] {
  return [
    // #7 & #11 Upper floor hovering light (ENDGAME on contact!)
    {
      id: 'l26-hover-upper',
      x: 2740,
      y: L26_SECOND_FLOOR_Y - 52,
      minX: 2515,
      maxX: 3105,
      baseY: L26_SECOND_FLOOR_Y - 52,
      speed: 108,
      dir: 1,
      radius: 15,
      floor: 'UPPER',
    },
    // #8, #9, #10 1st floor interior hovering light (ENDGAME on contact!)
    {
      id: 'l26-hover-lower',
      x: 2420,
      y: L26_GROUND_Y - 56,
      minX: 2120,
      maxX: 2895,
      baseY: L26_GROUND_Y - 56,
      speed: 118,
      dir: -1,
      radius: 15,
      floor: 'LOWER',
    },
  ];
}

export function createLevel26Keeper(): RescueKeeper {
  return {
    x: 2714,
    y: L26_GROUND_Y - PLAYER_STAND_HEIGHT,
    freed: false,
    facing: -1,
  };
}

export function getLevel26ZoneId(x: number, yBottom: number): number {
  if (x < 200) return 1;
  if (x < 610) return 2;
  if (x < 1575) return 3;
  if (x < 1760 && yBottom > 340) return 4;
  if (yBottom <= 295 && x < 2040) return 5;
  if (yBottom <= 295) return 6;
  if (x >= 2380 && x <= 2500 && yBottom <= 430) return 7;
  if (x < 2450 && yBottom > 320 && yBottom <= 550) return 8;
  if (yBottom > 440 && x < 2690) return 9;
  if (yBottom > 440 && x >= 2690) return 10;
  return 11;
}
