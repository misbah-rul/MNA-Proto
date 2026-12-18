import {
  HideBarSet,
  Ladder,
  LaserBeam,
  MovingPlatform,
  PatrolLight,
  Platform,
  Rect,
  ZoneInfo,
} from './types';

export const WORLD_WIDTH = 800;
export const WORLD_HEIGHT = 1260;
export const VIEWPORT_WIDTH = 800;
export const VIEWPORT_HEIGHT = 560;
export const FOLLOW_ZOOM = 1.65;
export const FOLLOW_VIEW_WIDTH = VIEWPORT_WIDTH / FOLLOW_ZOOM;
export const FOLLOW_VIEW_HEIGHT = VIEWPORT_HEIGHT / FOLLOW_ZOOM;
export const WALL_THICKNESS = 24;

export function getFollowViewDimensions(
  worldW: number,
  worldH: number,
  viewportAspect: number
): { viewW: number; viewH: number } {
  const safeAspect = Math.max(0.5, viewportAspect || VIEWPORT_WIDTH / VIEWPORT_HEIGHT);
  let viewH = Math.min(worldH, FOLLOW_VIEW_HEIGHT);
  let viewW = viewH * safeAspect;
  if (viewW > worldW) {
    viewW = worldW;
    viewH = Math.min(worldH, viewW / safeAspect);
  }
  return { viewW, viewH };
}

export const PLAYER_WIDTH = 24;
export const PLAYER_STAND_HEIGHT = 44;
export const PLAYER_CROUCH_HEIGHT = 24;

export const START_SPAWN = { x: 694, y: 156 - PLAYER_STAND_HEIGHT };
export const START_BANNER_RECT: Rect = { x: 688, y: 40, w: 72, h: 24 };
export const END_GOAL_RECT: Rect = { x: 30, y: 1136, w: 78, h: 60 };

export const ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Start',
    shortTitle: 'Start',
    tip: 'You are trapped inside the arcade cabinet. Begin moving left from the upper deck.',
  },
  {
    id: 2,
    title: 'Two Routes',
    shortTitle: 'Two Routes',
    tip: 'Jump left across the upper gap, or drop below past the light and laser and climb the ladder.',
  },
  {
    id: 3,
    title: 'Crawl Space',
    shortTitle: 'Crawl Space',
    tip: 'Reach the lower-left tunnel, hold Down to crawl, and never pause—the light chases the instant you enter.',
  },
  {
    id: 4,
    title: 'Moving Platforms',
    shortTitle: 'Moving Platforms',
    tip: 'Time your jumps across both moving platforms while dodging the light. The long beam below triggers Endgame.',
  },
  {
    id: 5,
    title: 'Long Ladder',
    shortTitle: 'Long Ladder',
    tip: 'Descend the far-left ladder and pause above the blinking laser until it powers down.',
  },
  {
    id: 6,
    title: 'Hideable Bars',
    shortTitle: 'Hideable Bars',
    tip: 'Lights rush in 2.7s across 3 sets! Click/tap the unlocked bar (or press 1, 2, 3) to hide in time.',
  },
  {
    id: 7,
    title: 'Hidden Ladder',
    shortTitle: 'Hidden Ladder',
    tip: 'Descend to the glowing bottom-right trigger platform to reveal the tall ladder, then climb past 2 blinking lasers.',
  },
  {
    id: 8,
    title: 'Final Chamber',
    shortTitle: 'Final Chamber',
    tip: 'Ride the moving platforms past the lights down to END. Dropping onto the bottom laser triggers Endgame.',
  },
];

// Decorative recessed neon arch niches matching the arcade cabinet backdrop
export const ARCH_NICHES: Rect[] = [
  { x: 54, y: 74, w: 66, h: 86 },
  { x: 368, y: 74, w: 66, h: 86 },
  { x: 642, y: 74, w: 66, h: 86 },
  { x: 146, y: 196, w: 64, h: 82 },
  { x: 678, y: 212, w: 64, h: 82 },
  { x: 56, y: 422, w: 64, h: 80 },
  { x: 244, y: 428, w: 66, h: 82 },
  { x: 598, y: 428, w: 66, h: 82 },
  { x: 244, y: 516, w: 66, h: 78 },
  { x: 598, y: 516, w: 66, h: 78 },
  { x: 58, y: 716, w: 62, h: 82 },
  { x: 684, y: 716, w: 62, h: 82 },
  { x: 58, y: 882, w: 66, h: 86 },
  { x: 560, y: 874, w: 66, h: 86 },
  { x: 58, y: 1020, w: 66, h: 86 },
  { x: 664, y: 1020, w: 66, h: 86 },
];

export function createInitialPlatforms(): Platform[] {
  return [
    // Outer structural boundaries
    { id: 'wall-top', x: 0, y: 0, w: WORLD_WIDTH, h: WALL_THICKNESS, isWall: true },
    { id: 'wall-bottom', x: 0, y: WORLD_HEIGHT - WALL_THICKNESS, w: WORLD_WIDTH, h: WALL_THICKNESS, isWall: true },
    { id: 'wall-left', x: 0, y: 0, w: WALL_THICKNESS, h: WORLD_HEIGHT, isWall: true },
    { id: 'wall-right', x: WORLD_WIDTH - WALL_THICKNESS, y: 0, w: WALL_THICKNESS, h: WORLD_HEIGHT, isWall: true },

    // ZONE 1 & 2: START and Two Routes
    { id: 'z1-start', x: 598, y: 156, w: 178, h: 16, oneWay: false },
    { id: 'z2-ladder-top', x: 438, y: 156, w: 76, h: 16, oneWay: true },
    { id: 'z2-mid-shelf', x: 604, y: 240, w: 172, h: 14, oneWay: true },

    // ZONE 3: Upper-left platforms + Crawl Space Ceiling (continuous from x=180..776 so Zone 2 lower route cannot skip into Zone 4)
    { id: 'z3-upper-mid', x: 266, y: 156, w: 94, h: 16, oneWay: true },
    { id: 'z3-upper-left', x: 94, y: 156, w: 92, h: 16, oneWay: true },
    { id: 'z3-left-step', x: 24, y: 242, w: 92, h: 14, oneWay: true },
    { id: 'z3-crawl-ceiling', x: 180, y: 336, w: 596, h: 18, oneWay: false },
    // Crawl space floor (clearance = 392 - 354 = 38px; player stand=44px, crouch=24px)
    { id: 'z3-crawl-floor', x: 24, y: 392, w: 648, h: 18, oneWay: false },

    // ZONE 4: Moving platforms entry & exit ledges
    { id: 'z4-right-entry', x: 660, y: 498, w: 116, h: 16, oneWay: false },
    { id: 'z4-left-ladder-top', x: 24, y: 524, w: 92, h: 16, oneWay: true },

    // ZONE 6: Hideable Bars floor (right opening x=672..776 drops to Zone 7)
    { id: 'z6-bars-floor', x: 24, y: 824, w: 648, h: 18, oneWay: false },

    // ZONE 7 & 8: Central vertical divider wall separating Zone 7 (right) and Zone 8 (left)
    { id: 'z7-divider-wall', x: 384, y: 928, w: 18, h: 308, isWall: true },
    // Top of divider wall + Chamber entry ledge (oneWay so Ladder #3 climbs smoothly onto it)
    { id: 'z7-chamber-entry', x: 320, y: 914, w: 126, h: 14, oneWay: true },

    // ZONE 7: Descending platforms on right side
    { id: 'z7-desc-a', x: 638, y: 924, w: 138, h: 14, oneWay: true },
    { id: 'z7-desc-b', x: 516, y: 1018, w: 106, h: 14, oneWay: true },
    { id: 'z7-desc-c', x: 646, y: 1096, w: 118, h: 14, oneWay: true },
    // Trigger platform (bottom-right) that reveals the hidden tall ladder
    { id: 'z7-trigger-pad', x: 668, y: 1170, w: 108, h: 16, oneWay: false, isTrigger: true, label: 'TRIGGER' },
    // Two return stepping platforms over the bottom-right laser + ladder base
    { id: 'z7-step-1', x: 568, y: 1170, w: 62, h: 14, oneWay: true },
    { id: 'z7-step-2', x: 472, y: 1170, w: 62, h: 14, oneWay: true },
    { id: 'z7-ladder-base', x: 402, y: 1170, w: 46, h: 14, oneWay: true },

    // ZONE 8: Final Chamber END platform (bottom-left)
    { id: 'z8-end-platform', x: 24, y: 1196, w: 94, h: 18, oneWay: false },
  ];
}

export function createInitialMovingPlatforms(): MovingPlatform[] {
  return [
    // Zone 4: Two moving platforms over the Upper Endgame Laser
    {
      id: 'mp-z4-right',
      x: 540,
      y: 524,
      w: 96,
      h: 14,
      minX: 430,
      maxX: 562,
      speed: 78,
      dir: -1,
      vx: 0,
    },
    {
      id: 'mp-z4-left',
      x: 205,
      y: 524,
      w: 96,
      h: 14,
      minX: 164,
      maxX: 294,
      speed: 82,
      dir: 1,
      vx: 0,
    },
    // Zone 8: Three descending moving platforms in the Final Chamber
    {
      id: 'mp-z8-top',
      x: 215,
      y: 984,
      w: 92,
      h: 14,
      minX: 112,
      maxX: 262,
      speed: 74,
      dir: -1,
      vx: 0,
    },
    {
      id: 'mp-z8-mid',
      x: 155,
      y: 1064,
      w: 92,
      h: 14,
      minX: 132,
      maxX: 274,
      speed: 86,
      dir: 1,
      vx: 0,
    },
    {
      id: 'mp-z8-low',
      x: 210,
      y: 1144,
      w: 92,
      h: 14,
      minX: 118,
      maxX: 248,
      speed: 78,
      dir: -1,
      vx: 0,
    },
  ];
}

export function createInitialLadders(): Ladder[] {
  return [
    // Zone 2: Route 2 climb ladder
    {
      id: 'ladder-z2',
      x: 452,
      y: 156,
      w: 40,
      h: 180,
      hidden: false,
      revealed: true,
      revealProgress: 1,
    },
    // Zone 5: Far-left long descent ladder
    {
      id: 'ladder-z5-long',
      x: 40,
      y: 524,
      w: 40,
      h: 300,
      hidden: false,
      revealed: true,
      revealProgress: 1,
    },
    // Zone 7: Hidden tall ladder (appears only after landing on z7-trigger-pad)
    {
      id: 'ladder-z7-hidden',
      x: 404,
      y: 914,
      w: 40,
      h: 256,
      hidden: true,
      revealed: false,
      revealProgress: 0,
    },
  ];
}

export function createInitialLasers(): LaserBeam[] {
  return [
    // Zone 2: Lower-right route laser
    {
      id: 'laser-z2-lower',
      x1: 508,
      x2: 616,
      y: 326,
      isEndgame: false,
      onDuration: 2.1,
      offDuration: 2.0,
      warnDuration: 0.45,
      phaseOffset: 0.4,
      state: 'ON',
    },
    // Zone 3: Mid-left platform laser
    {
      id: 'laser-z3-mid',
      x1: 212,
      x2: 322,
      y: 326,
      isEndgame: false,
      onDuration: 2.0,
      offDuration: 2.1,
      warnDuration: 0.45,
      phaseOffset: 1.6,
      state: 'OFF',
    },
    // Zone 3: Crawl-space left entrance floor laser
    {
      id: 'laser-z3-crawl-entry',
      x1: 30,
      x2: 146,
      y: 384,
      isEndgame: false,
      onDuration: 1.8,
      offDuration: 2.3,
      warnDuration: 0.45,
      phaseOffset: 2.1,
      state: 'OFF',
    },
    // Zone 4: UPPER LONG ENDGAME LASER (always ON)
    {
      id: 'laser-z4-endgame',
      x1: 118,
      x2: 774,
      y: 608,
      isEndgame: true,
      onDuration: 999,
      offDuration: 0,
      warnDuration: 0,
      phaseOffset: 0,
      state: 'ON',
      label: 'ENDGAME LASER',
    },
    // Zone 5: Long ladder blinking laser
    {
      id: 'laser-z5-ladder',
      x1: 26,
      x2: 774,
      y: 682,
      isEndgame: false,
      onDuration: 2.2,
      offDuration: 2.1,
      warnDuration: 0.5,
      phaseOffset: 0.2,
      state: 'ON',
    },
    // Zone 7: Bottom-right floor laser under the two return platforms
    {
      id: 'laser-z7-bottom',
      x1: 448,
      x2: 772,
      y: 1222,
      isEndgame: false,
      onDuration: 2.2,
      offDuration: 1.8,
      warnDuration: 0.45,
      phaseOffset: 0.9,
      state: 'ON',
    },
    // Zone 7: Hidden ladder climb laser 1 (lower)
    {
      id: 'laser-z7-climb-1',
      x1: 402,
      x2: 562,
      y: 1086,
      isEndgame: false,
      onDuration: 2.0,
      offDuration: 2.2,
      warnDuration: 0.5,
      phaseOffset: 0.0,
      state: 'ON',
    },
    // Zone 7: Hidden ladder climb laser 2 (upper)
    {
      id: 'laser-z7-climb-2',
      x1: 402,
      x2: 562,
      y: 986,
      isEndgame: false,
      onDuration: 2.0,
      offDuration: 2.2,
      warnDuration: 0.5,
      phaseOffset: 2.1,
      state: 'OFF',
    },
    // Zone 8: FINAL CHAMBER FLOOR ENDGAME LASER (always ON)
    {
      id: 'laser-z8-endgame',
      x1: 120,
      x2: 382,
      y: 1218,
      isEndgame: true,
      onDuration: 999,
      offDuration: 0,
      warnDuration: 0,
      phaseOffset: 0,
      state: 'ON',
      label: 'ENDGAME',
    },
  ];
}

export function createInitialLights(): PatrolLight[] {
  return [
    // Zone 3: Upper-left patrolling light
    {
      id: 'light-z3-upper',
      x: 78,
      y: 108,
      homeX: 78,
      minX: 52,
      maxX: 416,
      speed: 96,
      dir: 1,
      radius: 14,
      beamLength: 52,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // Zone 2: Lower-right route light
    {
      id: 'light-z2-lower',
      x: 718,
      y: 300,
      homeX: 718,
      minX: 515,
      maxX: 742,
      speed: 88,
      dir: -1,
      radius: 14,
      beamLength: 48,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // Zone 3: Mid-left platform light
    {
      id: 'light-z3-mid',
      x: 386,
      y: 300,
      homeX: 386,
      minX: 196,
      maxX: 418,
      speed: 84,
      dir: -1,
      radius: 14,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // Zone 3: CRAWL SPACE CHASER LIGHT (waits on left, chases fast the instant player enters crawl space)
    {
      id: 'light-z3-chaser',
      x: 56,
      y: 374,
      homeX: 56,
      minX: 52,
      maxX: 662,
      speed: 70,
      chaseSpeed: 152,
      dir: 1,
      radius: 13,
      beamLength: 56,
      behavior: 'CRAWL_CHASER',
      chasing: false,
      active: true,
    },
    // Zone 4: Moving platforms horizontal patrolling light
    {
      id: 'light-z4-patrol',
      x: 92,
      y: 470,
      homeX: 92,
      minX: 62,
      maxX: 715,
      speed: 122,
      dir: 1,
      radius: 14,
      beamLength: 56,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    // Zone 8: Final chamber patrolling lights (3 tiers)
    {
      id: 'light-z8-top',
      x: 62,
      y: 944,
      homeX: 62,
      minX: 50,
      maxX: 344,
      speed: 74,
      dir: 1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    {
      id: 'light-z8-mid',
      x: 320,
      y: 1024,
      homeX: 320,
      minX: 50,
      maxX: 344,
      speed: 84,
      dir: -1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
    {
      id: 'light-z8-low',
      x: 84,
      y: 1106,
      homeX: 84,
      minX: 50,
      maxX: 344,
      speed: 78,
      dir: 1,
      radius: 13,
      beamLength: 46,
      behavior: 'PATROL',
      chasing: false,
      active: true,
    },
  ];
}

export function createInitialHideBarSets(): HideBarSet[] {
  const setConfigs = [
    { id: 'hide-set-1', startX: 138, triggerMinX: 106, triggerMaxX: 280, leftLightX: 72, rightLightX: 292 },
    { id: 'hide-set-2', startX: 328, triggerMinX: 298, triggerMaxX: 470, leftLightX: 274, rightLightX: 482 },
    { id: 'hide-set-3', startX: 518, triggerMinX: 488, triggerMaxX: 660, leftLightX: 464, rightLightX: 668 },
  ];

  return setConfigs.map((cfg, setIndex) => {
    const hideableIdx = Math.floor(Math.random() * 3);
    const barW = 36;
    const barH = 74;
    const barGap = 12;
    const barY = 824 - barH;

    const bars = [0, 1, 2].map((index) => ({
      id: `${cfg.id}-bar-${index}`,
      index,
      x: cfg.startX + index * (barW + barGap),
      y: barY,
      w: barW,
      h: barH,
      isHideable: index === hideableIdx,
      wrongFlashTimer: 0,
    }));

    return {
      id: cfg.id,
      setIndex,
      triggerMinX: cfg.triggerMinX,
      triggerMaxX: cfg.triggerMaxX,
      triggerYMin: 740,
      triggerYMax: 830,
      bars,
      state: 'IDLE',
      rushDuration: 2.75,
      rushTimer: 2.75,
      safeHoldTimer: 0,
      hiddenBarIndex: null,
      leftLightStartX: cfg.leftLightX,
      rightLightStartX: cfg.rightLightX,
      leftLightX: cfg.leftLightX,
      rightLightX: cfg.rightLightX,
      lightY: 786,
    };
  });
}

export function getZoneIdForPosition(x: number, y: number): number {
  if (y < 200 && x >= 560) return 1;
  if (y < 342 && x >= 435) return 2;
  if (y < 430) return 3;
  if (y < 615) return 4;
  if (y < 755) return 5;
  if (y < 848) return 6;
  if (x >= 388) return 7;
  return 8;
}
