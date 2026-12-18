import { PLAYER_STAND_HEIGHT, WALL_THICKNESS, WORLD_WIDTH } from './levelData';
import {
  FallingLight,
  LaserBeam,
  PathLight,
  PathPoint,
  Platform,
  Rect,
  ZoneInfo,
} from './types';

export const L22_WORLD_WIDTH = WORLD_WIDTH;
export const L22_WORLD_HEIGHT = 980;

export const L22_START_SPAWN = { x: 48, y: 924 - PLAYER_STAND_HEIGHT };
export const L22_START_BANNER_RECT: Rect = { x: 40, y: 814, w: 72, h: 24 };
export const L22_END_GOAL_RECT: Rect = { x: 694, y: 98, w: 74, h: 60 };

export const L22_ZONES: ZoneInfo[] = [
  {
    id: 1,
    title: 'Flight 1 · Ascent',
    shortTitle: 'Flight 1',
    tip: 'Climb right up the first staircase. Jump over orange-path lights, duck under green-path lights, and watch the 8 falling columns.',
  },
  {
    id: 2,
    title: 'Flight 2 · First Landing',
    shortTitle: 'Flight 2',
    tip: 'Wait out the random landing laser on the right (+3% SUS), then climb left up Flight 2.',
  },
  {
    id: 3,
    title: 'Flight 3 · Mid Shaft',
    shortTitle: 'Flight 3',
    tip: 'Pause briefly before Landing 2 if its laser flickers, then continue up-right across Flight 3.',
  },
  {
    id: 4,
    title: 'Flight 4 · Upper Switchback',
    shortTitle: 'Flight 4',
    tip: 'Cross Landing 3 when clear and climb up-left while dodging falling lights (+10% SUS) from above.',
  },
  {
    id: 5,
    title: 'Flight 5 · Final Push',
    shortTitle: 'Flight 5',
    tip: 'Time Landing 4 laser and climb the fifth flight straight into the top-right END portal.',
  },
];

export const L22_ARCH_NICHES: Rect[] = [
  { x: 54, y: 90, w: 66, h: 86 },
  { x: 368, y: 90, w: 66, h: 86 },
  { x: 606, y: 90, w: 66, h: 86 },
  { x: 204, y: 242, w: 64, h: 84 },
  { x: 518, y: 242, w: 64, h: 84 },
  { x: 64, y: 396, w: 64, h: 84 },
  { x: 368, y: 404, w: 66, h: 84 },
  { x: 670, y: 396, w: 64, h: 84 },
  { x: 196, y: 554, w: 66, h: 84 },
  { x: 530, y: 554, w: 66, h: 84 },
  { x: 58, y: 716, w: 64, h: 84 },
  { x: 368, y: 716, w: 66, h: 84 },
  { x: 676, y: 716, w: 64, h: 84 },
];

export const L22_FALLING_COLUMNS = [112, 200, 288, 376, 464, 552, 640, 728];

interface FlightDef {
  dir: 1 | -1;
  startX: number;
  startY: number;
  stepW: number;
  stepDy: number;
  count: number;
}

const FLIGHTS: FlightDef[] = [
  // Flight 1: Bottom-left START -> Landing 1 (right)
  { dir: 1, startX: 136, startY: 910, stepW: 64, stepDy: 14, count: 8 },
  // Flight 2: Landing 1 (right) -> Landing 2 (left)
  { dir: -1, startX: 648, startY: 750, stepW: 64, stepDy: 14, count: 8 },
  // Flight 3: Landing 2 (left) -> Landing 3 (right)
  { dir: 1, startX: 136, startY: 590, stepW: 64, stepDy: 14, count: 8 },
  // Flight 4: Landing 3 (right) -> Landing 4 (left)
  { dir: -1, startX: 648, startY: 430, stepW: 64, stepDy: 14, count: 8 },
  // Flight 5: Landing 4 (left) -> END (top-right)
  { dir: 1, startX: 136, startY: 270, stepW: 64, stepDy: 14, count: 8 },
];

export function createLevel22Platforms(): Platform[] {
  const plats: Platform[] = [
    { id: 'l22-wall-top', x: 0, y: 0, w: L22_WORLD_WIDTH, h: WALL_THICKNESS, isWall: true },
    {
      id: 'l22-wall-bottom',
      x: 0,
      y: L22_WORLD_HEIGHT - WALL_THICKNESS,
      w: L22_WORLD_WIDTH,
      h: WALL_THICKNESS,
      isWall: true,
    },
    { id: 'l22-wall-left', x: 0, y: 0, w: WALL_THICKNESS, h: L22_WORLD_HEIGHT, isWall: true },
    {
      id: 'l22-wall-right',
      x: L22_WORLD_WIDTH - WALL_THICKNESS,
      y: 0,
      w: WALL_THICKNESS,
      h: L22_WORLD_HEIGHT,
      isWall: true,
    },

    // START Landing (bottom-left)
    { id: 'l22-start-landing', x: 24, y: 924, w: 112, h: 16, oneWay: false, isStair: true },

    // Landing 1 (right) + turnaround riser step
    { id: 'l22-landing-1', x: 648, y: 798, w: 128, h: 14, oneWay: true, isStair: true },
    { id: 'l22-turn-1', x: 706, y: 772, w: 70, h: 14, oneWay: true, isStair: true },

    // Landing 2 (left) + turnaround riser step
    { id: 'l22-landing-2', x: 24, y: 638, w: 112, h: 14, oneWay: true, isStair: true },
    { id: 'l22-turn-2', x: 24, y: 612, w: 70, h: 14, oneWay: true, isStair: true },

    // Landing 3 (right) + turnaround riser step
    { id: 'l22-landing-3', x: 648, y: 478, w: 128, h: 14, oneWay: true, isStair: true },
    { id: 'l22-turn-3', x: 706, y: 452, w: 70, h: 14, oneWay: true, isStair: true },

    // Landing 4 (left) + turnaround riser step
    { id: 'l22-landing-4', x: 24, y: 318, w: 112, h: 14, oneWay: true, isStair: true },
    { id: 'l22-turn-4', x: 24, y: 292, w: 70, h: 14, oneWay: true, isStair: true },

    // END Landing (top-right)
    { id: 'l22-end-landing', x: 648, y: 158, w: 128, h: 16, oneWay: true, isStair: true },
  ];

  // Generate the 40 individual stair steps across all 5 flights
  FLIGHTS.forEach((f, fIdx) => {
    for (let i = 0; i < f.count; i++) {
      const stepX = f.dir === 1 ? f.startX + i * f.stepW : f.startX - (i + 1) * f.stepW;
      const stepY = f.startY - i * f.stepDy;
      plats.push({
        id: `l22-f${fIdx + 1}-s${i + 1}`,
        x: stepX,
        y: stepY,
        w: f.stepW + 2,
        h: 14,
        oneWay: true,
        isStair: true,
      });
    }
  });

  return plats;
}

export function createLevel22Lasers(): LaserBeam[] {
  // 4 random-cycling lasers on the 4 intermediate landings (+3% SUS)
  const landings = [
    { id: 'l22-laser-1', x1: 652, x2: 770, y: 785 },
    { id: 'l22-laser-2', x1: 30, x2: 132, y: 625 },
    { id: 'l22-laser-3', x1: 652, x2: 770, y: 465 },
    { id: 'l22-laser-4', x1: 30, x2: 132, y: 305 },
  ];

  return landings.map((l, idx) => ({
    id: l.id,
    x1: l.x1,
    x2: l.x2,
    y: l.y,
    isEndgame: false,
    onDuration: 1.6,
    offDuration: 1.8,
    warnDuration: 0.45,
    phaseOffset: idx * 0.7,
    state: idx % 2 === 0 ? 'OFF' : 'ON',
    randomized: true,
    randomTimer: 0.8 + Math.random() * 1.4,
    susDamage: 3,
  }));
}

export function createLevel22FallingLights(): FallingLight[] {
  return L22_FALLING_COLUMNS.map((colX, idx) => ({
    id: `l22-fall-${idx}`,
    x: colX,
    y: 52 + ((idx * 173) % 420),
    startY: 52,
    endY: L22_WORLD_HEIGHT - 36,
    speed: 148 + (idx % 3) * 20,
    radius: 12,
    delayTimer: 0,
  }));
}

/**
 * Builds the continuous descending polyline from END (top-right) down all 5 flights to START (bottom-left).
 * `yOffset` = -12 for Orange-path (jump over) and -37 for Green-path (duck/crawl under).
 */
export function buildLevel22StairPath(yOffset: number): PathPoint[] {
  const pts: PathPoint[] = [];

  // Start at top-right END landing
  pts.push({ x: 734, y: 158 + yOffset });
  pts.push({ x: 648, y: 158 + yOffset });

  // Flight 5 descending (right -> left)
  pts.push({ x: 616, y: 172 + yOffset });
  pts.push({ x: 168, y: 270 + yOffset });

  // Landing 4 turnaround (left)
  pts.push({ x: 56, y: 292 + yOffset });
  pts.push({ x: 56, y: 318 + yOffset });
  pts.push({ x: 136, y: 318 + yOffset });

  // Flight 4 descending (left -> right)
  pts.push({ x: 168, y: 332 + yOffset });
  pts.push({ x: 616, y: 430 + yOffset });

  // Landing 3 turnaround (right)
  pts.push({ x: 734, y: 452 + yOffset });
  pts.push({ x: 734, y: 478 + yOffset });
  pts.push({ x: 648, y: 478 + yOffset });

  // Flight 3 descending (right -> left)
  pts.push({ x: 616, y: 492 + yOffset });
  pts.push({ x: 168, y: 590 + yOffset });

  // Landing 2 turnaround (left)
  pts.push({ x: 56, y: 612 + yOffset });
  pts.push({ x: 56, y: 638 + yOffset });
  pts.push({ x: 136, y: 638 + yOffset });

  // Flight 2 descending (left -> right)
  pts.push({ x: 168, y: 652 + yOffset });
  pts.push({ x: 616, y: 750 + yOffset });

  // Landing 1 turnaround (right)
  pts.push({ x: 734, y: 772 + yOffset });
  pts.push({ x: 734, y: 798 + yOffset });
  pts.push({ x: 648, y: 798 + yOffset });

  // Flight 1 descending (right -> left) to START
  pts.push({ x: 616, y: 812 + yOffset });
  pts.push({ x: 168, y: 910 + yOffset });
  pts.push({ x: 96, y: 924 + yOffset });

  return pts;
}

export const L22_ORANGE_PATH = buildLevel22StairPath(-12);
export const L22_GREEN_PATH = buildLevel22StairPath(-37);

export function computePolylineLength(pts: PathPoint[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return total;
}

export function samplePolyline(
  pts: PathPoint[],
  distance: number
): { x: number; y: number; dir: 1 | -1 } {
  const total = computePolylineLength(pts);
  let d = ((distance % total) + total) % total;

  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= segLen || i === pts.length - 1) {
      const t = segLen > 0 ? Math.min(1, d / segLen) : 0;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      const dir: 1 | -1 = b.x < a.x ? -1 : b.x > a.x ? 1 : -1;
      return { x, y, dir };
    }
    d -= segLen;
  }

  return { x: pts[0].x, y: pts[0].y, dir: -1 };
}

export function createLevel22PathLights(): PathLight[] {
  const totalLen = computePolylineLength(L22_ORANGE_PATH);
  const countPerTrack = 6;
  const speed = 104;
  const lights: PathLight[] = [];

  for (let i = 0; i < countPerTrack; i++) {
    const distOrange = (totalLen / countPerTrack) * i;
    const posO = samplePolyline(L22_ORANGE_PATH, distOrange);
    lights.push({
      id: `l22-orange-${i}`,
      kind: 'ORANGE',
      distance: distOrange,
      speed,
      radius: 10,
      x: posO.x,
      y: posO.y,
      dir: posO.dir,
    });

    // Green-path lights are offset by half a spacing so jump & duck hazards alternate cleanly
    const distGreen = (totalLen / countPerTrack) * (i + 0.5);
    const posG = samplePolyline(L22_GREEN_PATH, distGreen);
    lights.push({
      id: `l22-green-${i}`,
      kind: 'GREEN',
      distance: distGreen,
      speed,
      radius: 10,
      x: posG.x,
      y: posG.y,
      dir: posG.dir,
    });
  }

  return lights;
}

export function getLevel22ZoneId(y: number): number {
  if (y > 780) return 1;
  if (y > 620) return 2;
  if (y > 460) return 3;
  if (y > 300) return 4;
  return 5;
}
