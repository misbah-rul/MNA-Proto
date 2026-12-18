export type LevelId = 21 | 22 | 23 | 24 | 25 | 26;

export type GameStatus = 'TITLE' | 'PLAYING' | 'PAUSED' | 'ENDGAME' | 'VICTORY';

export type EndgameReason =
  | 'ENDGAME_LASER'
  | 'ENDGAME_FALL'
  | 'ENDGAME_GUARD'
  | 'ENDGAME_CHASE'
  | 'ENDGAME_STALKER'
  | 'ENDGAME_DOG'
  | 'ENDGAME_ALIEN_LIGHT'
  | 'SUS_MAX'
  | null;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Platform extends Rect {
  id: string;
  oneWay?: boolean;
  isTrigger?: boolean;
  isWall?: boolean;
  isStair?: boolean;
  isTerrain?: boolean;
  kind?: 'CONCRETE' | 'DUCT' | 'AC' | 'PLANTER' | 'SUNSHADE' | 'BALCONY' | 'LEDGE';
  label?: string;
}

export interface Slope {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  fillBottomY?: number;
  isPlatformRamp?: boolean;
  kind?: 'DUCT' | 'STAIR';
}

export interface MovingPlatform extends Rect {
  id: string;
  axis?: 'X' | 'Y';
  minX: number;
  maxX: number;
  minY?: number;
  maxY?: number;
  speed: number;
  dir: 1 | -1;
  vx: number;
  vy?: number;
}

export interface Ladder extends Rect {
  id: string;
  hidden?: boolean;
  revealed: boolean;
  revealProgress: number; // 0 to 1 animation
  kind?: 'LADDER' | 'RUNGS';
}

export interface LaserBeam {
  id: string;
  vertical?: boolean;
  x1: number;
  x2: number;
  y: number;
  y1?: number;
  y2?: number;
  isEndgame: boolean;
  onDuration: number;
  offDuration: number;
  warnDuration: number;
  phaseOffset: number;
  state: 'ON' | 'WARN' | 'OFF';
  randomized?: boolean;
  randomTimer?: number;
  susDamage?: number;
  continuousPerSec?: boolean;
  label?: string;
}

export type LightBehavior = 'PATROL' | 'CRAWL_CHASER';

export interface PatrolLight {
  id: string;
  x: number;
  y: number;
  homeX: number;
  minX: number;
  maxX: number;
  speed: number;
  chaseSpeed?: number;
  dir: 1 | -1;
  radius: number;
  beamLength: number;
  behavior: LightBehavior;
  chasing: boolean;
  active: boolean;
}

export interface FallingLight {
  id: string;
  x: number;
  y: number;
  startY: number;
  endY: number;
  speed: number;
  radius: number;
  delayTimer: number;
}

export interface PathPoint {
  x: number;
  y: number;
}

export interface PathLight {
  id: string;
  kind: 'ORANGE' | 'GREEN';
  distance: number;
  speed: number;
  radius: number;
  x: number;
  y: number;
  dir: 1 | -1;
}

export interface HideBar {
  id: string;
  index: number; // 0, 1, 2
  x: number;
  y: number;
  w: number;
  h: number;
  isHideable: boolean;
  wrongFlashTimer: number;
}

export type HideSetState = 'IDLE' | 'RUSHING' | 'HIDDEN_SAFE' | 'RESOLVED_SAFE' | 'RESOLVED_HIT';

export interface HideBarSet {
  id: string;
  setIndex: number; // 0, 1, 2
  triggerMinX: number;
  triggerMaxX: number;
  triggerYMin: number;
  triggerYMax: number;
  bars: HideBar[];
  state: HideSetState;
  rushDuration: number;
  rushTimer: number;
  safeHoldTimer: number;
  hiddenBarIndex: number | null;
  leftLightStartX: number;
  rightLightStartX: number;
  leftLightX: number;
  rightLightX: number;
  lightY: number;
}

// Level 24 Mall Stealth Entities
export interface PassingWindow extends Rect {
  id: string;
  state: 'OFF' | 'WARN' | 'ON';
  timer: number;
}

export interface WindowGuard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  lookDir: 1 | -1;
  sweepTimer: number;
  sweepPeriod: number;
  coneLength: number;
  isEndgame: boolean;
  susDamage: number;
}

export interface MallVase {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  broken: boolean;
  role: 'HAZARD' | 'DISTRACT_DOOR' | 'DISTRACT_SUNSHADE';
}

export interface MallFloorGuard {
  id: string;
  x: number;
  y: number;
  homeX: number;
  distractTargetX: number;
  lookDir: 1 | -1;
  state: 'WATCHING' | 'DISTRACTED_MOVING' | 'DISTRACTED_INSPECTING' | 'RETURNING';
  distractTimer: number;
  watchLadderX?: number;
}

export interface MallChaseGuard {
  active: boolean;
  phase: 'IDLE' | 'CHASING' | 'INSPECTING' | 'RETURNING' | 'DONE';
  x: number;
  y: number;
  lookDir: 1 | -1;
  timer: number;
  speed: number;
  waypoints: PathPoint[];
  waypointIndex: number;
}

export interface MallHideObject extends Rect {
  id: string;
  index: number;
  kind: 'CRATES' | 'BIN' | 'GROUND_BOX';
  isHideable: boolean;
  wrongFlashTimer: number;
}

// Level 25 Nocturnal Town Entities
export interface TownGuard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  speed: number;
  dir: 1 | -1;
  coneLength: number;
  susDamage: number;
  isEndgame: boolean;
  watchLadderX?: number;
  watchPoleRange?: [number, number];
  behindFence?: boolean;
}

export interface TownSearchlight {
  id: string;
  originX: number;
  originY: number;
  groundY: number;
  baseAngle: number; // radians downward (PI/2 = straight down)
  sweepAmplitude: number;
  sweepSpeed: number;
  phaseOffset: number;
  beamHalfWidth: number;
  susDamage: number;
  kind: 'TOWER' | 'LIGHTHOUSE';
}

export interface TownPole {
  x: number; // pivot bottom x
  y: number; // balcony floor y
  length: number;
  state: 'UPRIGHT' | 'FALLING' | 'FALLEN';
  angle: number; // 0 = upright (-PI/2), PI/2 = flat right
}

export interface TownStalker {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  phase: 'IDLE' | 'CHASING_GROUND' | 'CLIMBING_UP' | 'SEARCHING_TOP' | 'CLIMBING_DOWN' | 'RETURNING' | 'DONE';
  timer: number;
  speed: number;
}

export interface TownHideSpot extends Rect {
  id: string;
  index: number;
  zone: 'GARAGE_TOP' | 'DOCK';
  kind: 'TIRES' | 'OIL_DRUM' | 'BOXES' | 'BIN';
  isHideable: boolean;
  wrongFlashTimer: number;
}

export interface TownPushBoxes extends Rect {
  taps: number; // 0 = standing, 1 = shifted/creaking, 2 = fallen
  fallenX: number;
  fallenY: number;
  fallenW: number;
  fallenH: number;
  fallProgress: number;
}

export interface TownDog {
  x: number;
  y: number;
  active: boolean;
  fed: boolean;
  barkTimer: number;
  facing: 1 | -1;
}

export interface TownFoodSpot {
  id: string;
  x: number;
  y: number;
  hasFood: boolean;
  checked: boolean;
}

export interface TownHoverLight {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  baseY: number;
  speed: number;
  dir: 1 | -1;
  radius: number;
  susDamage: number;
  section: 'DOCK' | 'OCEAN';
}

// Level 26 Rescue Mission Entities
export interface RescueFirstDog {
  x: number;
  y: number;
  homeX: number;
  phase: 'IDLE' | 'CHASING' | 'WAITING' | 'LEAVING_LEFT' | 'GONE';
  barkTimer: number;
  waitTimer: number;
  facing: 1 | -1;
}

export interface RescueHideSpot extends Rect {
  id: string;
  index: number;
  zone: 'DOG_START' | 'BUILDING';
  kind: 'SACK' | 'BIN' | 'BOXES';
  isHideable: boolean;
  wrongFlashTimer: number;
}

export interface RescueRooftopStalker {
  x: number;
  y: number;
  homeX: number;
  minX: number;
  maxX: number;
  speed: number;
  active: boolean;
  stopped: boolean;
  facing: 1 | -1;
}

export interface RescueRooftopLight {
  id: string;
  x: number;
  y: number;
}

export interface RescueAlertStalker {
  id: string;
  x: number;
  y: number;
  floor: 1 | 2;
  throwTimer: number;
}

export interface RescueThrownObject {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface RescueHoverLight {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  baseY: number;
  speed: number;
  dir: 1 | -1;
  radius: number;
  floor: 'UPPER' | 'LOWER';
}

export interface RescueKeeper {
  x: number;
  y: number;
  freed: boolean;
  facing: 1 | -1;
}

export interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  crouching: boolean;
  onLadder: boolean;
  ladderId: string | null;
  hidingSetId: string | null;
  hidingBarIndex: number | null;
  hidingMallObjectId?: string | null;
  hidingTownSpotId?: string | null;
  hidingRescueSpotId?: string | null;
  inBoat?: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  invulnTimer: number;
  animTime: number;
  ridingPlatformId: string | null;
  isBike?: boolean;
  slopeAngle?: number;
  wheelAngle?: number;
}

export interface ZoneInfo {
  id: number;
  title: string;
  shortTitle: string;
  tip: string;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  interactPressed: boolean;
  barKeyPressed: 0 | 1 | 2 | null;
}

export interface GameSnapshot {
  levelId: LevelId;
  status: GameStatus;
  endgameReason: EndgameReason;
  sus: number;
  elapsed: number;
  zoneId: number;
  hiddenLadderRevealed: boolean;
  activeHideSetIndex: number | null;
  activeHideTimer: number;
  activeHideDuration: number;
  crawlChaseActive: boolean;
  hideSetsCleared: number;
  lightHits: number;
  laserHits: number;
  failedHides: number;
  fallingHits: number;
  mallDoorDistractTimer: number;
  mallChaseActive: boolean;
  mallHiddenInSpot: boolean;
  mallPromptText: string | null;
  townHasOar: boolean;
  townInBoat: boolean;
  townDogFollowing: boolean;
  townDogFed: boolean;
  townStalkerActive: boolean;
  townPoleFallen: boolean;
  townBoxesFallen: boolean;
  townPromptText: string | null;
  rescueLightsOn: boolean;
  rescueHasKey: boolean;
  rescueDoorUnlocked: boolean;
  rescueKeeperFreed: boolean;
  rescueDogChasing: boolean;
  rescuePromptText: string | null;
}

export interface BestRecord {
  bestTime: number;
  lowestSus: number;
  completions: number;
}
