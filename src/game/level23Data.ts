import { WALL_THICKNESS, WORLD_WIDTH } from './levelData';
import {
  LaserBeam,
  MovingPlatform,
  PatrolLight,
  Platform,
  Rect,
  Slope,
  ZoneInfo,
} from './types';

export const L23_WORLD_WIDTH = WORLD_WIDTH;
export const L23_WORLD_HEIGHT = 760;

export const L23_BIKE_WIDTH = 34;
export const L23_BIKE_HEIGHT = 42;

export const L23_START_SPAWN = { x: 46, y: 652 - L23_BIKE_HEIGHT };
export const L23_START_BANNER_RECT: Rect = { x: 42, y: 562, w: 72, h: 24 };
export const L23_END_GOAL_RECT: Rect = { x: 34, y: 152, w: 74, h: 64 };

export const L23_SKULL_TRAP_POS = { x: 548, y: 274 };

export const L23_ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Start & Trench Slope',
    shortTitle: 'Platforms & Slope',
    tip: 'Hop the bike across the two platforms to the slope. Touching the trench laser adds 5% SUS every second.',
  },
  {
    id: 2,
    title: 'Lower Light & Terrace',
    shortTitle: 'Terrace Laser',
    tip: 'Hop over the patrolling light (+5% SUS), dodge the floor laser on the right (+5% SUS), then jump onto the lateral lift.',
  },
  {
    id: 3,
    title: 'Mid Platforms & Beam',
    shortTitle: 'Vertical Beam',
    tip: 'Hop left across the mid platforms and time the blinking vertical laser (+3% SUS) to reach the left lift.',
  },
  {
    id: 4,
    title: 'Fork & Skull Trap',
    shortTitle: 'Lower Safe Route',
    tip: 'Ride the left vertical lift and horizontal platform, then drop to the LOWER platform—the upper laser triggers Endgame!',
  },
  {
    id: 5,
    title: 'Top Crossing & Final Laser',
    shortTitle: 'Final Crossing',
    tip: 'Take the right lift up, cross the 3 platforms past blinking lasers (+3% SUS) without falling (Endgame), and clear the final Endgame laser to END.',
  },
];

export const L23_ARCH_NICHES: Rect[] = [
  { x: 54, y: 66, w: 62, h: 80 },
  { x: 204, y: 66, w: 62, h: 80 },
  { x: 368, y: 66, w: 62, h: 80 },
  { x: 516, y: 66, w: 62, h: 80 },
  { x: 664, y: 66, w: 62, h: 80 },
  { x: 186, y: 248, w: 60, h: 78 },
  { x: 392, y: 248, w: 60, h: 78 },
  { x: 688, y: 256, w: 60, h: 78 },
  { x: 54, y: 404, w: 60, h: 78 },
  { x: 368, y: 422, w: 62, h: 80 },
  { x: 518, y: 422, w: 62, h: 80 },
  { x: 230, y: 552, w: 58, h: 74 },
  { x: 406, y: 552, w: 58, h: 74 },
];

export function createLevel23Platforms(): Platform[] {
  return [
    // Outer structural borders
    { id: 'l23-wall-top', x: 0, y: 0, w: L23_WORLD_WIDTH, h: WALL_THICKNESS, isWall: true },
    {
      id: 'l23-wall-bottom',
      x: 0,
      y: L23_WORLD_HEIGHT - WALL_THICKNESS,
      w: L23_WORLD_WIDTH,
      h: WALL_THICKNESS,
      isWall: true,
    },
    { id: 'l23-wall-left', x: 0, y: 0, w: WALL_THICKNESS, h: L23_WORLD_HEIGHT, isWall: true },
    {
      id: 'l23-wall-right',
      x: L23_WORLD_WIDTH - WALL_THICKNESS,
      y: 0,
      w: WALL_THICKNESS,
      h: L23_WORLD_HEIGHT,
      isWall: true,
    },

    // 1. START elevated dark terrain hill (bottom-left)
    { id: 'l23-start-hill', x: 24, y: 652, w: 142, h: 84, oneWay: false, isTerrain: true },

    // 2. Two hopping platforms over the trench laser
    { id: 'l23-p2-a', x: 204, y: 652, w: 84, h: 14, oneWay: true },
    { id: 'l23-p2-b', x: 326, y: 652, w: 84, h: 14, oneWay: true },

    // 4. Right terrace at the top of the slope (with Floor Laser)
    { id: 'l23-right-terrace', x: 638, y: 554, w: 138, h: 182, oneWay: false, isTerrain: true },

    // 6. Mid-tier stepping platforms (moving right -> left)
    { id: 'l23-p6-a', x: 378, y: 542, w: 78, h: 14, oneWay: true },
    { id: 'l23-p6-b', x: 264, y: 524, w: 78, h: 14, oneWay: true },
    { id: 'l23-p6-c', x: 122, y: 496, w: 108, h: 14, oneWay: true },

    // 9. Left upper landing after #7 vertical lift
    { id: 'l23-p9-entry', x: 122, y: 358, w: 124, h: 14, oneWay: true },

    // 9. UPPER TRAP platform (carries ENDGAME laser + skull warning)
    { id: 'l23-p9-upper-trap', x: 478, y: 312, w: 118, h: 14, oneWay: true },

    // 9. LOWER SAFE platform (leading to #10 right vertical lift)
    { id: 'l23-p9-lower-safe', x: 422, y: 418, w: 254, h: 16, oneWay: true },

    // 10 & 12. Top-right landing & 3 crossing platforms (moving right -> left)
    { id: 'l23-p12-a', x: 584, y: 216, w: 94, h: 14, oneWay: true },
    { id: 'l23-p12-b', x: 452, y: 216, w: 80, h: 14, oneWay: true },
    { id: 'l23-p12-c', x: 318, y: 216, w: 80, h: 14, oneWay: true },

    // 13. Top-left Final Laser & END platform
    { id: 'l23-end-deck', x: 24, y: 216, w: 214, h: 16, oneWay: false },
  ];
}

export function createLevel23Slopes(): Slope[] {
  return [
    // 2. Main upward dark terrain slope leading from trench right end to #4 terrace
    {
      id: 'l23-slope-main',
      x1: 438,
      y1: 652,
      x2: 638,
      y2: 554,
      fillBottomY: 736,
      isPlatformRamp: false,
    },
    // 6. Small left decorative/functional ramp by #6 left shelf
    {
      id: 'l23-slope-left-ramp',
      x1: 122,
      y1: 468,
      x2: 186,
      y2: 496,
      isPlatformRamp: true,
    },
    // 9. Upper skull-trap ramp leading onto the Endgame upper platform
    {
      id: 'l23-slope-trap',
      x1: 596,
      y1: 312,
      x2: 654,
      y2: 274,
      isPlatformRamp: true,
    },
  ];
}

export function createLevel23MovingPlatforms(): MovingPlatform[] {
  return [
    // 4. Lateral (horizontal) moving platform left of right terrace
    {
      id: 'l23-mp-lateral',
      axis: 'X',
      x: 520,
      y: 554,
      w: 78,
      h: 14,
      minX: 472,
      maxX: 558,
      speed: 74,
      dir: -1,
      vx: 0,
      vy: 0,
    },
    // 7. Left vertical moving platform (carries player from #6 up to #9)
    {
      id: 'l23-mp-vert-left',
      axis: 'Y',
      x: 40,
      y: 486,
      w: 68,
      h: 14,
      minX: 40,
      maxX: 40,
      minY: 358,
      maxY: 496,
      speed: 68,
      dir: -1,
      vx: 0,
      vy: 0,
    },
    // 9. Horizontal moving platform before the upper/lower fork
    {
      id: 'l23-mp-horiz-fork',
      axis: 'X',
      x: 278,
      y: 358,
      w: 84,
      h: 14,
      minX: 254,
      maxX: 354,
      speed: 78,
      dir: 1,
      vx: 0,
      vy: 0,
    },
    // 10. Right vertical moving platform (carries player from #9 lower floor up to #12 top-right)
    {
      id: 'l23-mp-vert-right',
      axis: 'Y',
      x: 696,
      y: 404,
      w: 68,
      h: 14,
      minX: 696,
      maxX: 696,
      minY: 216,
      maxY: 418,
      speed: 78,
      dir: -1,
      vx: 0,
      vy: 0,
    },
  ];
}

export function createLevel23Lasers(): LaserBeam[] {
  return [
    // 2. Bottom trench continuous laser (+5% SUS EVERY second player is on it)
    {
      id: 'l23-laser-trench',
      x1: 168,
      x2: 436,
      y: 726,
      isEndgame: false,
      onDuration: 999,
      offDuration: 0,
      warnDuration: 0,
      phaseOffset: 0,
      state: 'ON',
      susDamage: 5,
      continuousPerSec: true,
    },
    // 4. Right terrace floor laser (flips ON/OFF, +5% SUS)
    {
      id: 'l23-laser-terrace',
      x1: 644,
      x2: 770,
      y: 544,
      isEndgame: false,
      onDuration: 1.9,
      offDuration: 2.0,
      warnDuration: 0.45,
      phaseOffset: 0.4,
      state: 'ON',
      susDamage: 5,
    },
    // 6. Mid-left vertical blinking laser (flips ON/OFF, +3% SUS)
    {
      id: 'l23-laser-vert-mid',
      vertical: true,
      x1: 245,
      x2: 245,
      y: 468,
      y1: 416,
      y2: 520,
      isEndgame: false,
      onDuration: 1.8,
      offDuration: 2.1,
      warnDuration: 0.45,
      phaseOffset: 1.0,
      state: 'ON',
      susDamage: 3,
    },
    // 9. Upper platform ENDGAME laser (continuous trap!)
    {
      id: 'l23-laser-upper-endgame',
      x1: 482,
      x2: 594,
      y: 302,
      isEndgame: true,
      onDuration: 999,
      offDuration: 0,
      warnDuration: 0,
      phaseOffset: 0,
      state: 'ON',
      label: 'ENDGAME',
    },
    // 12. Top crossing vertical blinking lasers (3% SUS on touch)
    {
      id: 'l23-laser-top-v1',
      vertical: true,
      x1: 556,
      x2: 556,
      y: 120,
      y1: 26,
      y2: 210,
      isEndgame: false,
      onDuration: 1.7,
      offDuration: 2.1,
      warnDuration: 0.45,
      phaseOffset: 0.2,
      state: 'ON',
      susDamage: 3,
    },
    {
      id: 'l23-laser-top-v2',
      vertical: true,
      x1: 424,
      x2: 424,
      y: 120,
      y1: 26,
      y2: 210,
      isEndgame: false,
      onDuration: 1.7,
      offDuration: 2.1,
      warnDuration: 0.45,
      phaseOffset: 1.8,
      state: 'OFF',
      susDamage: 3,
    },
    {
      id: 'l23-laser-top-v3',
      vertical: true,
      x1: 274,
      x2: 274,
      y: 120,
      y1: 26,
      y2: 210,
      isEndgame: false,
      onDuration: 1.7,
      offDuration: 2.1,
      warnDuration: 0.45,
      phaseOffset: 0.9,
      state: 'ON',
      susDamage: 3,
    },
    // 13. Final laser before END (flips ON/OFF, triggers ENDGAME on touch!)
    {
      id: 'l23-laser-final-endgame',
      x1: 118,
      x2: 230,
      y: 206,
      isEndgame: true,
      onDuration: 1.75,
      offDuration: 1.95,
      warnDuration: 0.45,
      phaseOffset: 0.5,
      state: 'ON',
      randomized: false,
      label: 'ENDGAME',
    },
  ];
}

export function createLevel23Lights(): PatrolLight[] {
  return [
    // 3. Lower patrolling light (+5% SUS)
    {
      id: 'l23-light-3',
      x: 420,
      y: 610,
      homeX: 420,
      minX: 218,
      maxX: 492,
      speed: 92,
      dir: -1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // 5. Mid-right patrolling light (+5% SUS)
    {
      id: 'l23-light-5',
      x: 680,
      y: 504,
      homeX: 680,
      minX: 464,
      maxX: 742,
      speed: 96,
      dir: -1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // 8. Upper-mid patrolling light (+5% SUS)
    {
      id: 'l23-light-8',
      x: 640,
      y: 376,
      homeX: 640,
      minX: 444,
      maxX: 742,
      speed: 102,
      dir: -1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // 11. Top-right patrolling light (+5% SUS)
    {
      id: 'l23-light-11',
      x: 690,
      y: 174,
      homeX: 690,
      minX: 486,
      maxX: 742,
      speed: 98,
      dir: -1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
  ];
}

export function getLevel23ZoneId(x: number, y: number): number {
  if (y > 580) return 1;
  if (y > 505 && x >= 460) return 2;
  if (y > 435) return 3;
  if (y > 265) return 4;
  return 5;
}
