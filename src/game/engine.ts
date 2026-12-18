import {
  createInitialHideBarSets,
  createInitialLadders,
  createInitialLasers,
  createInitialLights,
  createInitialMovingPlatforms,
  createInitialPlatforms,
  END_GOAL_RECT,
  getFollowViewDimensions,
  getZoneIdForPosition,
  PLAYER_CROUCH_HEIGHT,
  PLAYER_STAND_HEIGHT,
  PLAYER_WIDTH,
  START_SPAWN,
  VIEWPORT_HEIGHT,
  VIEWPORT_WIDTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './levelData';
import {
  computePolylineLength,
  createLevel22FallingLights,
  createLevel22Lasers,
  createLevel22PathLights,
  createLevel22Platforms,
  getLevel22ZoneId,
  L22_END_GOAL_RECT,
  L22_GREEN_PATH,
  L22_ORANGE_PATH,
  L22_START_SPAWN,
  L22_WORLD_HEIGHT,
  samplePolyline,
} from './level22Data';
import {
  createLevel23Lasers,
  createLevel23Lights,
  createLevel23MovingPlatforms,
  createLevel23Platforms,
  createLevel23Slopes,
  getLevel23ZoneId,
  L23_BIKE_HEIGHT,
  L23_BIKE_WIDTH,
  L23_END_GOAL_RECT,
  L23_START_SPAWN,
  L23_WORLD_HEIGHT,
} from './level23Data';
import {
  createLevel24AtriumGuards,
  createLevel24ChaseGuard,
  createLevel24HideObjects,
  createLevel24Ladders,
  createLevel24PassingWindows,
  createLevel24Platforms,
  createLevel24Slopes,
  createLevel24Vases,
  createLevel24WindowGuards,
  getLevel24ZoneId,
  L24_END_GOAL_RECT,
  L24_START_SPAWN,
  L24_WORLD_HEIGHT,
} from './level24Data';
import {
  createLevel25Dog,
  createLevel25FoodSpots,
  createLevel25Guards,
  createLevel25HideSpots,
  createLevel25HoverLights,
  createLevel25Ladders,
  createLevel25PassingWindows,
  createLevel25Platforms,
  createLevel25Pole,
  createLevel25PushBoxes,
  createLevel25Searchlights,
  createLevel25Stalker,
  getLevel25ZoneId,
  L25_BOAT_DOCK_X,
  L25_END_GOAL_RECT,
  L25_GROUND_Y,
  L25_OAR_RECT,
  L25_OCEAN_END_X,
  L25_OCEAN_START_X,
  L25_START_SPAWN,
  L25_WORLD_HEIGHT,
  L25_WORLD_WIDTH,
} from './level25Data';
import {
  createLevel26AlertStalkers,
  createLevel26AlleyGuard,
  createLevel26FirstDog,
  createLevel26HideSpots,
  createLevel26HoverLights,
  createLevel26Keeper,
  createLevel26KeyRect,
  createLevel26Ladders,
  createLevel26Platforms,
  createLevel26RooftopLights,
  createLevel26RooftopStalker,
  createLevel26Slopes,
  getLevel26ZoneId,
  L26_BLOCKING_DOG_POS,
  L26_BUILDING_DOOR_RECT,
  L26_END_GOAL_RECT,
  L26_GROUND_Y,
  L26_ROOFTOP_Y,
  L26_SECOND_FLOOR_Y,
  L26_START_SPAWN,
  L26_WORLD_HEIGHT,
  L26_WORLD_WIDTH,
} from './level26Data';
import { soundEngine } from './sound';
import {
  BestRecord,
  EndgameReason,
  FallingLight,
  FloatingCallout,
  GameSnapshot,
  GameStatus,
  HideBarSet,
  InputState,
  Ladder,
  LaserBeam,
  LevelId,
  MallChaseGuard,
  MallFloorGuard,
  MallHideObject,
  MallVase,
  MovingPlatform,
  Particle,
  PassingWindow,
  PathLight,
  PatrolLight,
  Platform,
  Player,
  Rect,
  RescueAlertStalker,
  RescueFirstDog,
  RescueHideSpot,
  RescueHoverLight,
  RescueKeeper,
  RescueRooftopLight,
  RescueRooftopStalker,
  RescueThrownObject,
  Slope,
  TownDog,
  TownFoodSpot,
  TownGuard,
  TownHideSpot,
  TownHoverLight,
  TownPole,
  TownPushBoxes,
  TownSearchlight,
  TownStalker,
  WindowGuard,
} from './types';

const GRAVITY = 1280;
const JUMP_VELOCITY = -515;
const BIKE_JUMP_VELOCITY = -542;
const RUN_SPEED = 225;
const BIKE_SPEED = 252;
const CRAWL_SPEED = 148;
const CLIMB_SPEED = 160;
const COYOTE_TIME = 0.11;
const JUMP_BUFFER_TIME = 0.11;
const INVULN_DURATION = 1.0;

function getBestRecordKey(levelId: LevelId): string {
  if (levelId === 21) return 'level21_best_record_v1';
  if (levelId === 22) return 'level22_best_record_v1';
  if (levelId === 23) return 'level23_best_record_v1';
  if (levelId === 24) return 'level24_best_record_v1';
  if (levelId === 25) return 'level25_best_record_v1';
  return 'level26_best_record_v1';
}

export function loadBestRecord(levelId: LevelId): BestRecord | null {
  try {
    const raw = localStorage.getItem(getBestRecordKey(levelId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BestRecord;
    if (typeof parsed.bestTime === 'number' && typeof parsed.lowestSus === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveBestRecord(levelId: LevelId, elapsed: number, sus: number): BestRecord {
  const existing = loadBestRecord(levelId);
  const next: BestRecord = {
    bestTime: existing ? Math.min(existing.bestTime, elapsed) : elapsed,
    lowestSus: existing ? Math.min(existing.lowestSus, sus) : sus,
    completions: (existing?.completions ?? 0) + 1,
  };
  try {
    localStorage.setItem(getBestRecordKey(levelId), JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function getSlopeYAt(slope: Slope, x: number): number | null {
  const minX = Math.min(slope.x1, slope.x2);
  const maxX = Math.max(slope.x1, slope.x2);
  if (x < minX || x > maxX) return null;
  const span = slope.x2 - slope.x1;
  if (Math.abs(span) < 0.001) return slope.y1;
  const t = (x - slope.x1) / span;
  return slope.y1 + (slope.y2 - slope.y1) * t;
}

export class Level21Engine {
  public levelId: LevelId = 21;
  public status: GameStatus = 'TITLE';
  public endgameReason: EndgameReason = null;
  public sus = 0;
  public elapsed = 0;
  public worldTime = 0;
  public cameraX = 0;
  public cameraY = 0;
  public viewportAspect = VIEWPORT_WIDTH / VIEWPORT_HEIGHT;
  public shakeTimer = 0;
  public shakeIntensity = 0;
  public damageFlashTimer = 0;
  public revealFlashTimer = 0;

  public platforms: Platform[] = [];
  public slopes: Slope[] = [];
  public movingPlatforms: MovingPlatform[] = [];
  public ladders: Ladder[] = [];
  public lasers: LaserBeam[] = [];
  public lights: PatrolLight[] = [];
  public hideBarSets: HideBarSet[] = [];
  public fallingLights: FallingLight[] = [];
  public pathLights: PathLight[] = [];

  // Level 24 Mall Entities
  public passingWindows: PassingWindow[] = [];
  public windowGuards: WindowGuard[] = [];
  public mallVases: MallVase[] = [];
  public mallDoorGuard: MallFloorGuard | null = null;
  public mallSecondGuard: WindowGuard | null = null;
  public mallBalconyGuard: MallFloorGuard | null = null;
  public mallGroundGuard: WindowGuard | null = null;
  public mallChaseGuard: MallChaseGuard | null = null;
  public mallHideObjects: MallHideObject[] = [];

  // Level 25 Nocturnal Town Entities
  public townGuards: TownGuard[] = [];
  public townSearchlights: TownSearchlight[] = [];
  public townPole: TownPole | null = null;
  public townPushBoxes: TownPushBoxes | null = null;
  public townStalker: TownStalker | null = null;
  public townHideSpots: TownHideSpot[] = [];
  public townDog: TownDog | null = null;
  public townFoodSpots: TownFoodSpot[] = [];
  public townHoverLights: TownHoverLight[] = [];
  public townHasOar = false;
  public townBoatX = L25_BOAT_DOCK_X;

  // Level 26 Rescue Mission Entities
  public rescueFirstDog: RescueFirstDog | null = null;
  public rescueHideSpots: RescueHideSpot[] = [];
  public rescueAlleyGuard: TownGuard | null = null;
  public rescueRooftopStalker: RescueRooftopStalker | null = null;
  public rescueRooftopLights: RescueRooftopLight[] = [];
  public rescueLightsOn = false;
  public rescueKeyRect: Rect | null = null;
  public rescueHasKey = false;
  public rescueDoorUnlocked = false;
  public rescueAlertStalkers: RescueAlertStalker[] = [];
  public rescueThrownObjects: RescueThrownObject[] = [];
  public rescueHoverLights: RescueHoverLight[] = [];
  public rescueKeeper: RescueKeeper | null = null;

  public player!: Player;
  public particles: Particle[] = [];
  public callouts: FloatingCallout[] = [];

  public hiddenLadderRevealed = false;
  public hoveredBarId: string | null = null;
  public lightHits = 0;
  public laserHits = 0;
  public failedHides = 0;
  public fallingHits = 0;

  private calloutIdCounter = 1;
  private thrownIdCounter = 1;
  private ladderSoundCooldown = 0;
  private continuousLaserTimer = 0;
  private oarWarnCooldown = 0;
  private doorWarnCooldown = 0;
  private wasInTopCrossing = false;
  private onRecordSaved?: (levelId: LevelId, record: BestRecord) => void;

  constructor(onRecordSaved?: (levelId: LevelId, record: BestRecord) => void) {
    this.onRecordSaved = onRecordSaved;
    this.resetWorld('TITLE', 21);
  }

  public getWorldWidth(): number {
    if (this.levelId === 25) return L25_WORLD_WIDTH;
    if (this.levelId === 26) return L26_WORLD_WIDTH;
    return WORLD_WIDTH;
  }

  public getWorldHeight(): number {
    if (this.levelId === 21) return WORLD_HEIGHT;
    if (this.levelId === 22) return L22_WORLD_HEIGHT;
    if (this.levelId === 23) return L23_WORLD_HEIGHT;
    if (this.levelId === 24) return L24_WORLD_HEIGHT;
    if (this.levelId === 25) return L25_WORLD_HEIGHT;
    return L26_WORLD_HEIGHT;
  }

  public getGoalRect(): Rect {
    if (this.levelId === 21) return END_GOAL_RECT;
    if (this.levelId === 22) return L22_END_GOAL_RECT;
    if (this.levelId === 23) return L23_END_GOAL_RECT;
    if (this.levelId === 24) return L24_END_GOAL_RECT;
    if (this.levelId === 25) return L25_END_GOAL_RECT;
    return L26_END_GOAL_RECT;
  }

  public setLevel(levelId: LevelId, nextStatus: GameStatus = 'TITLE'): void {
    this.resetWorld(nextStatus, levelId);
  }

  public resetWorld(nextStatus: GameStatus = 'PLAYING', targetLevelId?: LevelId): void {
    if (targetLevelId) {
      this.levelId = targetLevelId;
    }

    this.status = nextStatus;
    this.endgameReason = null;
    this.sus = 0;
    this.elapsed = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.damageFlashTimer = 0;
    this.revealFlashTimer = 0;
    this.hiddenLadderRevealed = false;
    this.hoveredBarId = null;
    this.lightHits = 0;
    this.laserHits = 0;
    this.failedHides = 0;
    this.fallingHits = 0;
    this.continuousLaserTimer = 0;
    this.oarWarnCooldown = 0;
    this.doorWarnCooldown = 0;
    this.wasInTopCrossing = false;
    this.cameraX = 0;
    this.particles = [];
    this.callouts = [];

    this.passingWindows = [];
    this.windowGuards = [];
    this.mallVases = [];
    this.mallDoorGuard = null;
    this.mallSecondGuard = null;
    this.mallBalconyGuard = null;
    this.mallGroundGuard = null;
    this.mallChaseGuard = null;
    this.mallHideObjects = [];

    this.townGuards = [];
    this.townSearchlights = [];
    this.townPole = null;
    this.townPushBoxes = null;
    this.townStalker = null;
    this.townHideSpots = [];
    this.townDog = null;
    this.townFoodSpots = [];
    this.townHoverLights = [];
    this.townHasOar = false;
    this.townBoatX = L25_BOAT_DOCK_X;

    this.rescueFirstDog = null;
    this.rescueHideSpots = [];
    this.rescueAlleyGuard = null;
    this.rescueRooftopStalker = null;
    this.rescueRooftopLights = [];
    this.rescueLightsOn = false;
    this.rescueKeyRect = null;
    this.rescueHasKey = false;
    this.rescueDoorUnlocked = false;
    this.rescueAlertStalkers = [];
    this.rescueThrownObjects = [];
    this.rescueHoverLights = [];
    this.rescueKeeper = null;

    if (this.levelId === 21) {
      this.platforms = createInitialPlatforms();
      this.slopes = [];
      this.movingPlatforms = createInitialMovingPlatforms();
      this.ladders = createInitialLadders();
      this.lasers = createInitialLasers();
      this.lights = createInitialLights();
      this.hideBarSets = createInitialHideBarSets();
      this.fallingLights = [];
      this.pathLights = [];

      this.player = {
        x: START_SPAWN.x,
        y: START_SPAWN.y,
        w: PLAYER_WIDTH,
        h: PLAYER_STAND_HEIGHT,
        vx: 0,
        vy: 0,
        facing: -1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: false,
      };
      this.cameraY = 0;
    } else if (this.levelId === 22) {
      this.platforms = createLevel22Platforms();
      this.slopes = [];
      this.movingPlatforms = [];
      this.ladders = [];
      this.lasers = createLevel22Lasers();
      this.lights = [];
      this.hideBarSets = [];
      this.fallingLights = createLevel22FallingLights();
      this.pathLights = createLevel22PathLights();

      this.player = {
        x: L22_START_SPAWN.x,
        y: L22_START_SPAWN.y,
        w: PLAYER_WIDTH,
        h: PLAYER_STAND_HEIGHT,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: false,
      };
      this.cameraY = Math.max(0, L22_WORLD_HEIGHT - VIEWPORT_HEIGHT);
    } else if (this.levelId === 23) {
      this.platforms = createLevel23Platforms();
      this.slopes = createLevel23Slopes();
      this.movingPlatforms = createLevel23MovingPlatforms();
      this.ladders = [];
      this.lasers = createLevel23Lasers();
      this.lights = createLevel23Lights();
      this.hideBarSets = [];
      this.fallingLights = [];
      this.pathLights = [];

      this.player = {
        x: L23_START_SPAWN.x,
        y: L23_START_SPAWN.y,
        w: L23_BIKE_WIDTH,
        h: L23_BIKE_HEIGHT,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: true,
        slopeAngle: 0,
        wheelAngle: 0,
      };
      this.cameraY = Math.max(0, L23_WORLD_HEIGHT - VIEWPORT_HEIGHT);
    } else if (this.levelId === 24) {
      this.platforms = createLevel24Platforms();
      this.slopes = createLevel24Slopes();
      this.movingPlatforms = [];
      this.ladders = createLevel24Ladders();
      this.lasers = [];
      this.lights = [];
      this.hideBarSets = [];
      this.fallingLights = [];
      this.pathLights = [];

      this.passingWindows = createLevel24PassingWindows();
      this.windowGuards = createLevel24WindowGuards();
      this.mallVases = createLevel24Vases();
      const guards = createLevel24AtriumGuards();
      this.mallDoorGuard = guards.doorGuard;
      this.mallSecondGuard = guards.secondGuard;
      this.mallBalconyGuard = guards.balconyGuard;
      this.mallGroundGuard = guards.groundGuard;
      this.mallChaseGuard = createLevel24ChaseGuard();
      this.mallHideObjects = createLevel24HideObjects();

      this.player = {
        x: L24_START_SPAWN.x,
        y: L24_START_SPAWN.y,
        w: PLAYER_WIDTH,
        h: PLAYER_STAND_HEIGHT,
        vx: 0,
        vy: 0,
        facing: -1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        hidingMallObjectId: null,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: false,
      };
      this.cameraY = 0;
    } else if (this.levelId === 25) {
      this.platforms = [
        ...createLevel25Platforms(),
        { id: 'l25-garage-roof-rail', x: 1844, y: 370, w: 10, h: 42, isWall: true },
      ];
      this.slopes = [];
      this.movingPlatforms = [];
      this.ladders = createLevel25Ladders();
      this.lasers = [];
      this.lights = [];
      this.hideBarSets = [];
      this.fallingLights = [];
      this.pathLights = [];

      this.passingWindows = createLevel25PassingWindows();
      this.townGuards = createLevel25Guards();
      this.townSearchlights = createLevel25Searchlights();
      this.townPole = createLevel25Pole();
      this.townPushBoxes = createLevel25PushBoxes();
      this.townStalker = createLevel25Stalker();
      this.townHideSpots = createLevel25HideSpots();
      this.townDog = createLevel25Dog();
      this.townFoodSpots = createLevel25FoodSpots();
      this.townHoverLights = createLevel25HoverLights();
      this.townHasOar = false;
      this.townBoatX = L25_BOAT_DOCK_X;

      this.player = {
        x: L25_START_SPAWN.x,
        y: L25_START_SPAWN.y,
        w: PLAYER_WIDTH,
        h: PLAYER_STAND_HEIGHT,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        hidingMallObjectId: null,
        hidingTownSpotId: null,
        inBoat: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: false,
      };
      this.cameraX = 0;
      this.cameraY = 0;
    } else {
      this.platforms = createLevel26Platforms();
      this.slopes = createLevel26Slopes();
      this.movingPlatforms = [];
      this.ladders = createLevel26Ladders();
      this.lasers = [];
      this.lights = [];
      this.hideBarSets = [];
      this.fallingLights = [];
      this.pathLights = [];

      this.rescueFirstDog = createLevel26FirstDog();
      this.rescueHideSpots = createLevel26HideSpots();
      this.rescueAlleyGuard = createLevel26AlleyGuard();
      this.rescueRooftopStalker = createLevel26RooftopStalker();
      this.rescueRooftopLights = createLevel26RooftopLights();
      this.rescueLightsOn = false;
      this.rescueKeyRect = createLevel26KeyRect();
      this.rescueHasKey = false;
      this.rescueDoorUnlocked = false;
      this.rescueAlertStalkers = createLevel26AlertStalkers();
      this.rescueThrownObjects = [];
      this.rescueHoverLights = createLevel26HoverLights();
      this.rescueKeeper = createLevel26Keeper();

      this.player = {
        x: L26_START_SPAWN.x,
        y: L26_START_SPAWN.y,
        w: PLAYER_WIDTH,
        h: PLAYER_STAND_HEIGHT,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: true,
        crouching: false,
        onLadder: false,
        ladderId: null,
        hidingSetId: null,
        hidingBarIndex: null,
        hidingMallObjectId: null,
        hidingTownSpotId: null,
        hidingRescueSpotId: null,
        inBoat: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animTime: 0,
        ridingPlatformId: null,
        isBike: false,
      };
      this.cameraX = 0;
      this.cameraY = 0;
    }

    this.snapCameraToPlayer();
  }

  public startGame(): void {
    this.resetWorld('PLAYING', this.levelId);
  }

  public togglePause(): void {
    if (this.status === 'PLAYING') {
      this.status = 'PAUSED';
    } else if (this.status === 'PAUSED') {
      this.status = 'PLAYING';
    }
  }

  private getMallPromptText(): string | null {
    if (this.levelId !== 24 || this.status !== 'PLAYING') return null;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;

    if (this.player.hidingMallObjectId === 'mall-ground-box') {
      return 'Hidden behind Box · Press W/Space or Move Right when Guard looks Left';
    }
    if (this.player.hidingMallObjectId) {
      return 'Hidden! Wait for the chasing guard to head back upstairs...';
    }

    for (const v of this.mallVases) {
      if (v.broken || v.role === 'HAZARD') continue;
      if (Math.hypot(pCx - (v.x + v.w / 2), pCy - (v.y + v.h / 2)) < 74) {
        return 'Click Vase or Press E to Break & Distract Guard';
      }
    }

    if (this.mallChaseGuard?.phase === 'CHASING') {
      return 'Guard Chasing! Tap Crates / Bin (or 1 / 2 / 3) to Hide!';
    }

    const gBox = this.mallHideObjects.find((o) => o.id === 'mall-ground-box');
    if (gBox && Math.hypot(pCx - (gBox.x + gBox.w / 2), pCy - (gBox.y + gBox.h / 2)) < 72) {
      return 'Click Box or Press E to Hide Behind Box';
    }

    return null;
  }

  private getTownPromptText(): string | null {
    if (this.levelId !== 25 || this.status !== 'PLAYING') return null;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;

    if (this.player.inBoat) {
      return 'Rowing to Lighthouse · Hold S/Down to duck low in the boat!';
    }

    if (this.player.hidingTownSpotId) {
      if (this.townStalker && (this.townStalker.phase === 'CLIMBING_UP' || this.townStalker.phase === 'SEARCHING_TOP')) {
        return 'Hidden from Stalker! Wait for him to descend the wall rungs...';
      }
      return 'Hidden! Press A/D, W/Space, or E to emerge when safe';
    }

    if (this.townStalker && (this.townStalker.phase === 'CHASING_GROUND' || this.townStalker.phase === 'CLIMBING_UP' || this.townStalker.phase === 'SEARCHING_TOP')) {
      if (pCy < 430) {
        return 'Stalker Climbing! Hide behind Tires [1], Oil Drum [2], or Boxes [3]!';
      }
      return 'Creepy Stalker Chasing! Climb the garage wall rungs immediately!';
    }

    if (this.townPole && this.townPole.state === 'UPRIGHT' && Math.hypot(pCx - this.townPole.x, pCy - (this.townPole.y - 30)) < 110) {
      return 'Click Pole or Press E to knock it across to the next balcony';
    }

    if (
      this.townPushBoxes &&
      this.townPushBoxes.taps < 2 &&
      this.townStalker?.phase === 'DONE' &&
      Math.hypot(pCx - (this.townPushBoxes.x + this.townPushBoxes.w / 2), pCy - (this.townPushBoxes.y + this.townPushBoxes.h / 2)) < 95
    ) {
      return this.townPushBoxes.taps === 0
        ? 'Double-tap Roof Boxes (Click twice or press E twice) to drop path down'
        : 'Tap Boxes ONCE MORE to push them down!';
    }

    if (this.townDog?.active && !this.townDog.fed) {
      return 'Dog Barking (+2% SUS / 3s)! Check the Red Spots for Dog Food!';
    }

    for (const spot of this.townHideSpots) {
      if (spot.zone === 'DOCK' && Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) < 75) {
        return 'Click Shelter or Press E to hide from the Hovering Light';
      }
    }

    if (!this.townHasOar && pCx > 2300 && pCx < 2760) {
      return 'Climb to 2nd Floor for the Boat Oar before rowing to the Lighthouse';
    }

    return null;
  }

  private getRescuePromptText(): string | null {
    if (this.levelId !== 26 || this.status !== 'PLAYING') return null;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    const pBot = this.player.y + this.player.h;

    if (this.player.hidingRescueSpotId) {
      if (this.rescueFirstDog && (this.rescueFirstDog.phase === 'WAITING' || this.rescueFirstDog.phase === 'CHASING')) {
        return 'Hidden from Dog! Wait until it walks away to the left...';
      }
      return 'Hidden behind Trash Bin! Press A/D, W/Space, or E when light passes';
    }

    if (this.rescueFirstDog?.phase === 'CHASING') {
      return 'Dog Chasing! Hide behind Sack [1], Dustbin [2], or Boxes [3]!';
    }

    if (pBot <= L26_ROOFTOP_Y + 18 && pCx >= 1700 && pCx <= 2460) {
      if (!this.rescueLightsOn) {
        return 'Rooftop Dark! Tap either Light or press E to turn BOTH lights ON';
      }
      if (!this.rescueHasKey) {
        return 'Grab the mandatory Key on the rooftop before descending!';
      }
      return 'Key collected! Descend the right ladder into the 2nd-floor door';
    }

    if (!this.rescueDoorUnlocked && pBot > L26_ROOFTOP_Y + 20 && pBot <= L26_SECOND_FLOOR_Y + 16 && pCx >= 2370 && pCx <= 2500) {
      return this.rescueHasKey
        ? 'Click Door or press E to unlock & enter the building!'
        : 'Door Locked! Climb back up the ladder to find the Key!';
    }

    if (this.rescueKeeper && !this.rescueKeeper.freed && pBot > 440 && Math.hypot(pCx - this.rescueKeeper.x, pCy - this.rescueKeeper.y) < 110) {
      return 'Click Lighthouse Keeper or press E to untie ropes!';
    }

    if (this.rescueKeeper?.freed && pBot > 440) {
      return 'Keeper Freed! Hide behind the Dustbin if needed, then climb the Wall Rungs together!';
    }

    if (this.rescueKeeper?.freed && pBot <= L26_SECOND_FLOOR_Y + 18 && pCx >= 2460) {
      return 'Sync with the Upper Hovering Light, cross right & climb down the Escape Ladder!';
    }

    for (const spot of this.rescueHideSpots) {
      if (spot.zone === 'BUILDING' && Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) < 75) {
        return 'Click Trash Bin or press E to hide from Hovering Light';
      }
    }

    return null;
  }

  public getSnapshot(): GameSnapshot {
    const activeSet = this.hideBarSets.find((s) => s.state === 'RUSHING');
    const chaser = this.lights.find((l) => l.behavior === 'CRAWL_CHASER');
    const hideSetsCleared = this.hideBarSets.filter(
      (s) => s.state === 'RESOLVED_SAFE' || s.state === 'HIDDEN_SAFE'
    ).length;

    const pCenterX = this.player.x + this.player.w / 2;
    const pBottomY = this.player.y + this.player.h;
    const zoneId =
      this.levelId === 21
        ? getZoneIdForPosition(pCenterX, this.player.y + this.player.h / 2)
        : this.levelId === 22
          ? getLevel22ZoneId(pBottomY)
          : this.levelId === 23
            ? getLevel23ZoneId(pCenterX, pBottomY)
            : this.levelId === 24
              ? getLevel24ZoneId(pCenterX, pBottomY)
              : this.levelId === 25
                ? getLevel25ZoneId(pCenterX)
                : getLevel26ZoneId(pCenterX, pBottomY);

    return {
      levelId: this.levelId,
      status: this.status,
      endgameReason: this.endgameReason,
      sus: this.sus,
      elapsed: this.elapsed,
      zoneId,
      hiddenLadderRevealed: this.hiddenLadderRevealed,
      activeHideSetIndex: activeSet ? activeSet.setIndex : null,
      activeHideTimer: activeSet ? Math.max(0, activeSet.rushTimer) : 0,
      activeHideDuration: activeSet ? activeSet.rushDuration : 2.75,
      crawlChaseActive: Boolean(chaser?.chasing),
      hideSetsCleared,
      lightHits: this.lightHits,
      laserHits: this.laserHits,
      failedHides: this.failedHides,
      fallingHits: this.fallingHits,
      mallDoorDistractTimer:
        this.mallDoorGuard && this.mallDoorGuard.state !== 'WATCHING'
          ? Math.max(0, this.mallDoorGuard.distractTimer)
          : 0,
      mallChaseActive: this.mallChaseGuard?.phase === 'CHASING',
      mallHiddenInSpot: Boolean(this.player.hidingMallObjectId),
      mallPromptText: this.getMallPromptText(),
      townHasOar: this.townHasOar,
      townInBoat: Boolean(this.player.inBoat),
      townDogFollowing: Boolean(this.townDog?.active && !this.townDog.fed),
      townDogFed: Boolean(this.townDog?.fed),
      townStalkerActive: Boolean(
        this.townStalker &&
          (this.townStalker.phase === 'CHASING_GROUND' ||
            this.townStalker.phase === 'CLIMBING_UP' ||
            this.townStalker.phase === 'SEARCHING_TOP')
      ),
      townPoleFallen: this.townPole?.state === 'FALLEN',
      townBoxesFallen: (this.townPushBoxes?.taps ?? 0) >= 2,
      townPromptText: this.getTownPromptText(),
      rescueLightsOn: this.rescueLightsOn,
      rescueHasKey: this.rescueHasKey,
      rescueDoorUnlocked: this.rescueDoorUnlocked,
      rescueKeeperFreed: Boolean(this.rescueKeeper?.freed),
      rescueDogChasing: this.rescueFirstDog?.phase === 'CHASING',
      rescuePromptText: this.getRescuePromptText(),
    };
  }

  public handlePointerMove(worldX: number, worldY: number): boolean {
    let foundId: string | null = null;
    if (this.status === 'PLAYING') {
      if (this.levelId === 21) {
        for (const set of this.hideBarSets) {
          if (set.state === 'RUSHING' || set.state === 'IDLE') {
            for (const bar of set.bars) {
              if (
                worldX >= bar.x - 8 &&
                worldX <= bar.x + bar.w + 8 &&
                worldY >= bar.y - 8 &&
                worldY <= bar.y + bar.h + 8
              ) {
                foundId = bar.id;
                break;
              }
            }
          }
          if (foundId) break;
        }
      } else if (this.levelId === 24) {
        for (const v of this.mallVases) {
          if (v.broken || v.role === 'HAZARD') continue;
          if (
            worldX >= v.x - 14 &&
            worldX <= v.x + v.w + 14 &&
            worldY >= v.y - 14 &&
            worldY <= v.y + v.h + 14
          ) {
            foundId = v.id;
            break;
          }
        }
          if (!foundId) {
            for (const obj of this.mallHideObjects) {
              if (
                worldX >= obj.x - 10 &&
                worldX <= obj.x + obj.w + 10 &&
                worldY >= obj.y - 10 &&
                worldY <= obj.y + obj.h + 10
              ) {
                foundId = obj.id;
                break;
              }
            }
          }
      } else if (this.levelId === 25) {
        if (this.townPole && this.townPole.state === 'UPRIGHT') {
          const poleRect = {
            x: this.townPole.x - 14,
            y: this.townPole.y - this.townPole.length - 10,
            w: 28,
            h: this.townPole.length + 14,
          };
          if (worldX >= poleRect.x && worldX <= poleRect.x + poleRect.w && worldY >= poleRect.y && worldY <= poleRect.y + poleRect.h) {
            foundId = 'l25-pole';
          }
        }
        if (!foundId && this.townPushBoxes && this.townPushBoxes.taps < 2) {
          const pb = this.townPushBoxes;
          if (worldX >= pb.x - 14 && worldX <= pb.x + pb.w + 14 && worldY >= pb.y - 14 && worldY <= pb.y + pb.h + 14) {
            foundId = 'l25-push-boxes';
          }
        }
        if (!foundId) {
          for (const spot of this.townHideSpots) {
            if (worldX >= spot.x - 10 && worldX <= spot.x + spot.w + 10 && worldY >= spot.y - 10 && worldY <= spot.y + spot.h + 10) {
              foundId = spot.id;
              break;
            }
          }
        }
        if (!foundId) {
          for (const f of this.townFoodSpots) {
            if (!f.checked && Math.hypot(worldX - f.x, worldY - f.y) < 22) {
              foundId = f.id;
              break;
            }
          }
        }
      } else if (this.levelId === 26) {
        for (const spot of this.rescueHideSpots) {
          if (worldX >= spot.x - 10 && worldX <= spot.x + spot.w + 10 && worldY >= spot.y - 10 && worldY <= spot.y + spot.h + 10) {
            foundId = spot.id;
            break;
          }
        }
        if (!foundId && !this.rescueLightsOn) {
          for (const rl of this.rescueRooftopLights) {
            if (Math.hypot(worldX - rl.x, worldY - rl.y) < 26) {
              foundId = rl.id;
              break;
            }
          }
        }
        if (!foundId && !this.rescueDoorUnlocked) {
          const dr = L26_BUILDING_DOOR_RECT;
          if (worldX >= dr.x - 14 && worldX <= dr.x + dr.w + 14 && worldY >= dr.y - 10 && worldY <= dr.y + dr.h + 10) {
            foundId = 'l26-door';
          }
        }
        if (!foundId && this.rescueKeeper && !this.rescueKeeper.freed) {
          const k = this.rescueKeeper;
          if (worldX >= k.x - 16 && worldX <= k.x + 34 && worldY >= k.y - 12 && worldY <= k.y + 46) {
            foundId = 'l26-keeper';
          }
        }
      }
    }
    this.hoveredBarId = foundId;
    return foundId !== null;
  }

  public handleCanvasClick(worldX: number, worldY: number): boolean {
    if (this.status !== 'PLAYING') return false;

    if (this.levelId === 21) {
      for (const set of this.hideBarSets) {
        if (set.state !== 'RUSHING') continue;
        for (const bar of set.bars) {
          if (
            worldX >= bar.x - 10 &&
            worldX <= bar.x + bar.w + 10 &&
            worldY >= bar.y - 10 &&
            worldY <= bar.y + bar.h + 10
          ) {
            this.attemptHideInBar(set, bar.index);
            return true;
          }
        }
      }
      return false;
    }

    if (this.levelId === 24) {
      // 1. Click distraction vases (#6 top planter vase or #8 sunshade flower case)
      for (const v of this.mallVases) {
        if (v.broken || v.role === 'HAZARD') continue;
        if (
          worldX >= v.x - 16 &&
          worldX <= v.x + v.w + 16 &&
          worldY >= v.y - 16 &&
          worldY <= v.y + v.h + 16
        ) {
          return this.triggerMallVaseDistraction(v);
        }
      }

      // 2. Click Crates / Bin (#9) or Ground Box (#10)
      for (const obj of this.mallHideObjects) {
        if (
          worldX >= obj.x - 10 &&
          worldX <= obj.x + obj.w + 10 &&
          worldY >= obj.y - 10 &&
          worldY <= obj.y + obj.h + 10
        ) {
          return this.attemptHideInMallObject(obj);
        }
      }
    }

    if (this.levelId === 25) {
      // 1. Click upright utility pole (#4)
      if (this.townPole && this.townPole.state === 'UPRIGHT') {
        const tp = this.townPole;
        if (worldX >= tp.x - 24 && worldX <= tp.x + 24 && worldY >= tp.y - tp.length - 14 && worldY <= tp.y + 14) {
          return this.triggerTownPoleDrop();
        }
      }

      // 2. Click pushable garage boxes (#7)
      if (this.townPushBoxes && this.townPushBoxes.taps < 2) {
        const pb = this.townPushBoxes;
        if (worldX >= pb.x - 18 && worldX <= pb.x + pb.w + 18 && worldY >= pb.y - 18 && worldY <= pb.y + pb.h + 18) {
          return this.triggerTownBoxTap();
        }
      }

      // 3. Click hide spots (#6 Garage Top or #8 Dock)
      for (const spot of this.townHideSpots) {
        if (
          worldX >= spot.x - 12 &&
          worldX <= spot.x + spot.w + 12 &&
          worldY >= spot.y - 12 &&
          worldY <= spot.y + spot.h + 12
        ) {
          return this.attemptHideInTownSpot(spot);
        }
      }

      // 4. Click red dog food spots (#7)
      for (const f of this.townFoodSpots) {
        if (!f.checked && Math.hypot(worldX - f.x, worldY - f.y) < 28) {
          return this.checkTownFoodSpot(f);
        }
      }
    }

    if (this.levelId === 26) {
      // 1. Click rooftop lights (#5)
      if (!this.rescueLightsOn) {
        for (const rl of this.rescueRooftopLights) {
          if (Math.hypot(worldX - rl.x, worldY - rl.y) < 32) {
            return this.triggerRescueLightsOn();
          }
        }
      }

      // 2. Click building entrance door (#7)
      if (!this.rescueDoorUnlocked) {
        const dr = L26_BUILDING_DOOR_RECT;
        if (worldX >= dr.x - 16 && worldX <= dr.x + dr.w + 16 && worldY >= dr.y - 12 && worldY <= dr.y + dr.h + 12) {
          return this.triggerRescueDoorUnlock();
        }
      }

      // 3. Click Lighthouse Keeper (#10)
      if (this.rescueKeeper && !this.rescueKeeper.freed) {
        const k = this.rescueKeeper;
        if (worldX >= k.x - 20 && worldX <= k.x + 38 && worldY >= k.y - 14 && worldY <= k.y + 48) {
          return this.triggerFreeKeeper();
        }
      }

      // 4. Click hide spots (#2 First Dog cover or #8/#9/#10 Trash Bins)
      for (const spot of this.rescueHideSpots) {
        if (
          worldX >= spot.x - 12 &&
          worldX <= spot.x + spot.w + 12 &&
          worldY >= spot.y - 12 &&
          worldY <= spot.y + spot.h + 12
        ) {
          return this.attemptHideInRescueSpot(spot);
        }
      }
    }

    return false;
  }

  private triggerMallVaseDistraction(v: MallVase): boolean {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (v.x + v.w / 2), pCy - (v.y + v.h / 2)) > 110) {
      this.addCallout(v.x + v.w / 2, v.y - 12, 'GET CLOSER TO TAP!', '#FBBF24');
      return true;
    }

    v.broken = true;
    soundEngine.playBarHide();
    this.spawnBurst(v.x + v.w / 2, v.y + v.h / 2, '#FBBF24', 14);

    if (v.role === 'DISTRACT_DOOR' && this.mallDoorGuard) {
      this.mallDoorGuard.state = 'DISTRACTED_MOVING';
      this.mallDoorGuard.lookDir = -1;
      this.mallDoorGuard.distractTimer = 5.0;
      this.addCallout(v.x, v.y - 16, 'GUARD DISTRACTED · 5.0s!', '#34D399');
      return true;
    }

    if (v.role === 'DISTRACT_SUNSHADE' && this.mallBalconyGuard) {
      this.mallBalconyGuard.state = 'DISTRACTED_MOVING';
      this.mallBalconyGuard.lookDir = -1;
      this.mallBalconyGuard.distractTimer = 4.5;
      this.addCallout(v.x, v.y - 16, 'BALCONY GUARD LURED LEFT!', '#34D399');
      return true;
    }

    return false;
  }

  private attemptHideInMallObject(obj: MallHideObject): boolean {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (obj.x + obj.w / 2), pCy - (obj.y + obj.h / 2)) > 125) {
      this.addCallout(obj.x + obj.w / 2, obj.y - 12, 'MOVE CLOSER TO HIDE!', '#FBBF24');
      return true;
    }

    if (obj.kind === 'GROUND_BOX') {
      if (this.player.hidingMallObjectId === obj.id) {
        this.player.hidingMallObjectId = null;
        return true;
      }
      this.player.hidingMallObjectId = obj.id;
      this.player.x = obj.x + (obj.w - this.player.w) / 2;
      this.player.y = obj.y + obj.h - PLAYER_STAND_HEIGHT;
      this.player.vx = 0;
      this.player.vy = 0;
      soundEngine.playBarHide();
      this.addCallout(obj.x + obj.w / 2, obj.y - 12, 'HIDDEN BEHIND BOX!', '#34D399');
      return true;
    }

    if (obj.isHideable) {
      this.player.hidingMallObjectId = obj.id;
      this.player.x = obj.x + (obj.w - this.player.w) / 2;
      this.player.y = obj.y + obj.h - PLAYER_STAND_HEIGHT;
      this.player.vx = 0;
      this.player.vy = 0;
      soundEngine.playBarHide();
      this.addCallout(obj.x + obj.w / 2, obj.y - 12, 'HIDDEN!', '#34D399');
      this.spawnBurst(obj.x + obj.w / 2, obj.y + obj.h / 2, '#34D399', 10);
    } else {
      obj.wrongFlashTimer = 0.45;
      soundEngine.playBarLocked();
      this.addCallout(obj.x + obj.w / 2, obj.y - 10, 'SEALED!', '#F87171');
      this.triggerShake(0.12, 3);
    }
    return true;
  }

  private attemptHideInBar(set: HideBarSet, barIndex: number): void {
    if (set.state !== 'RUSHING') return;
    const bar = set.bars[barIndex];
    if (!bar) return;

    if (bar.isHideable) {
      set.state = 'HIDDEN_SAFE';
      set.hiddenBarIndex = barIndex;
      set.safeHoldTimer = 1.05;
      this.player.hidingSetId = set.id;
      this.player.hidingBarIndex = barIndex;
      this.player.x = bar.x + (bar.w - this.player.w) / 2;
      this.player.y = bar.y + bar.h - PLAYER_STAND_HEIGHT;
      this.player.h = PLAYER_STAND_HEIGHT;
      this.player.crouching = false;
      this.player.vx = 0;
      this.player.vy = 0;
      soundEngine.playBarHide();
      this.addCallout(bar.x + bar.w / 2, bar.y - 12, 'HIDDEN!', '#34D399');
      this.spawnBurst(bar.x + bar.w / 2, bar.y + bar.h / 2, '#F59E0B', 10);
    } else {
      bar.wrongFlashTimer = 0.45;
      soundEngine.playBarLocked();
      this.addCallout(bar.x + bar.w / 2, bar.y - 10, 'LOCKED!', '#F87171');
      this.triggerShake(0.12, 3);
    }
  }

  public update(dt: number, input: InputState): void {
    const safeDt = Math.min(dt, 0.05);
    this.worldTime += safeDt;

    if (this.status !== 'PLAYING') {
      this.updateLasers(safeDt, this.worldTime);
      this.updateParticles(safeDt);
      if (this.status === 'TITLE') {
        if (this.levelId === 21 || this.levelId === 23) {
          this.updateMovingPlatforms(safeDt);
          this.updatePatrolLightsAmbient(safeDt);
        } else if (this.levelId === 22) {
          this.updateLevel22Lights(safeDt);
        } else if (this.levelId === 24) {
          this.updateLevel24Entities(safeDt, input, false);
        } else if (this.levelId === 25) {
          this.updateLevel25Entities(safeDt, false);
        } else {
          this.updateLevel26Entities(safeDt, false);
        }
      }
      return;
    }

    this.elapsed += safeDt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
    if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - safeDt);
    if (this.revealFlashTimer > 0) this.revealFlashTimer = Math.max(0, this.revealFlashTimer - safeDt);
    if (this.player.invulnTimer > 0) this.player.invulnTimer = Math.max(0, this.player.invulnTimer - safeDt);
    if (this.ladderSoundCooldown > 0) this.ladderSoundCooldown = Math.max(0, this.ladderSoundCooldown - safeDt);
    if (this.oarWarnCooldown > 0) this.oarWarnCooldown = Math.max(0, this.oarWarnCooldown - safeDt);
    if (this.doorWarnCooldown > 0) this.doorWarnCooldown = Math.max(0, this.doorWarnCooldown - safeDt);

    for (const ladder of this.ladders) {
      if (ladder.revealed && ladder.revealProgress < 1) {
        ladder.revealProgress = Math.min(1, ladder.revealProgress + safeDt * 2.4);
      }
    }

    const platformDeltas = this.updateMovingPlatforms(safeDt);
    this.updateLasers(safeDt, this.elapsed);

    if (this.levelId === 21) {
      this.updateHideBarSets(safeDt, input);
    }

    if (this.levelId === 24) {
      this.handleLevel24Interactions(input);
    }

    if (this.levelId === 25) {
      this.handleLevel25Interactions(input);
    }

    if (this.levelId === 26) {
      this.handleLevel26Interactions(input);
    }

    // Allow player to pop out of Ground Floor Box (#10) with Jump or Left/Right
    if (this.player.hidingMallObjectId === 'mall-ground-box') {
      if (input.left || input.right || input.jumpPressed) {
        this.player.hidingMallObjectId = null;
      }
    }

    // Allow player to pop out of Town hiding spots (Dock anytime, Garage once stalker isn't searching top)
    if (this.player.hidingTownSpotId) {
      const spot = this.townHideSpots.find((s) => s.id === this.player.hidingTownSpotId);
      const canPopOut =
        spot?.zone === 'DOCK' ||
        (this.townStalker && this.townStalker.phase !== 'CLIMBING_UP' && this.townStalker.phase !== 'SEARCHING_TOP');
      if (canPopOut && (input.left || input.right || input.jumpPressed)) {
        this.player.hidingTownSpotId = null;
      }
    }

    // Allow player to pop out of Rescue hiding spots (Building bins anytime, Dog start once dog is leaving/gone)
    if (this.player.hidingRescueSpotId) {
      const spot = this.rescueHideSpots.find((s) => s.id === this.player.hidingRescueSpotId);
      const canPopOut =
        spot?.zone === 'BUILDING' ||
        (this.rescueFirstDog && (this.rescueFirstDog.phase === 'LEAVING_LEFT' || this.rescueFirstDog.phase === 'GONE'));
      if (canPopOut && (input.left || input.right || input.jumpPressed)) {
        this.player.hidingRescueSpotId = null;
      }
    }

    if (!this.player.hidingSetId && !this.player.hidingMallObjectId && !this.player.hidingTownSpotId && !this.player.hidingRescueSpotId) {
      this.updatePlayer(safeDt, input, platformDeltas);
    }

    if (this.levelId === 21 || this.levelId === 23) {
      this.updateLights(safeDt);
    } else if (this.levelId === 22) {
      this.updateLevel22Lights(safeDt);
    } else if (this.levelId === 24) {
      this.updateLevel24Entities(safeDt, input, true);
    } else if (this.levelId === 25) {
      this.updateLevel25Entities(safeDt, true);
    } else {
      this.updateLevel26Entities(safeDt, true);
    }

    this.checkHazards(safeDt);

    const goalRect = this.getGoalRect();
    if (this.status === 'PLAYING' && rectsOverlap(this.player, goalRect)) {
      this.status = 'VICTORY';
      soundEngine.playVictory();
      this.spawnBurst(goalRect.x + goalRect.w / 2, goalRect.y + goalRect.h / 2, '#10B981', 36);
      this.spawnBurst(goalRect.x + goalRect.w / 2, goalRect.y + goalRect.h / 2, '#F59E0B', 20);
      const record = saveBestRecord(this.levelId, this.elapsed, this.sus);
      this.onRecordSaved?.(this.levelId, record);
    }

    this.updateParticles(safeDt);
    this.updateCallouts(safeDt);
    this.updateCamera(safeDt);
  }

  private handleLevel24Interactions(input: InputState): void {
    // Keyboard shortcuts: 1/2/3 for mid-landing Crates/Bin, E for nearest vase or hiding box
    if (input.barKeyPressed !== null && this.mallChaseGuard?.phase === 'CHASING') {
      const target = this.mallHideObjects.find((o) => o.index === input.barKeyPressed);
      if (target) {
        this.attemptHideInMallObject(target);
      }
    }

    if (input.interactPressed) {
      const pCx = this.player.x + this.player.w / 2;
      const pCy = this.player.y + this.player.h / 2;

      for (const v of this.mallVases) {
        if (v.broken || v.role === 'HAZARD') continue;
        if (Math.hypot(pCx - (v.x + v.w / 2), pCy - (v.y + v.h / 2)) < 90) {
          this.triggerMallVaseDistraction(v);
          return;
        }
      }

      for (const obj of this.mallHideObjects) {
        if (Math.hypot(pCx - (obj.x + obj.w / 2), pCy - (obj.y + obj.h / 2)) < 85) {
          this.attemptHideInMallObject(obj);
          return;
        }
      }
    }
  }

  private updateLevel24Entities(dt: number, _input: InputState, gameplayActive: boolean): void {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;

    // 1. Passing-light windows (randomly activate when player is nearby)
    for (const pw of this.passingWindows) {
      const dist = Math.hypot(pCx - (pw.x + pw.w / 2), pCy - (pw.y + pw.h / 2));
      const nearby = !gameplayActive || dist < 190;
      pw.timer -= dt;
      if (pw.timer <= 0) {
        if (pw.state === 'OFF') {
          if (nearby) {
            pw.state = 'WARN';
            pw.timer = 0.42;
          } else {
            pw.timer = 0.5;
          }
        } else if (pw.state === 'WARN') {
          pw.state = 'ON';
          pw.timer = 1.0 + Math.random() * 1.1;
        } else {
          pw.state = 'OFF';
          pw.timer = 1.2 + Math.random() * 1.6;
        }
      }
    }

    // 2. Window Guards sweep left/right
    for (const wg of this.windowGuards) {
      wg.sweepTimer -= dt;
      if (wg.sweepTimer <= 0) {
        wg.lookDir = wg.lookDir === 1 ? -1 : 1;
        wg.sweepTimer = wg.sweepPeriod;
      }
    }

    // 3. Second Atrium Guard & Ground Floor Guard sweep left/right
    if (this.mallSecondGuard) {
      this.mallSecondGuard.sweepTimer -= dt;
      if (this.mallSecondGuard.sweepTimer <= 0) {
        this.mallSecondGuard.lookDir = this.mallSecondGuard.lookDir === 1 ? -1 : 1;
        this.mallSecondGuard.sweepTimer = this.mallSecondGuard.sweepPeriod;
      }
    }

    if (this.mallGroundGuard) {
      this.mallGroundGuard.sweepTimer -= dt;
      if (this.mallGroundGuard.sweepTimer <= 0) {
        this.mallGroundGuard.lookDir = this.mallGroundGuard.lookDir === 1 ? -1 : 1;
        this.mallGroundGuard.sweepTimer = this.mallGroundGuard.sweepPeriod;
      }
    }

    // 4. First Door Guard (#6) 5s distraction state machine
    if (this.mallDoorGuard) {
      const dg = this.mallDoorGuard;
      if (dg.state === 'DISTRACTED_MOVING') {
        dg.x = Math.max(dg.distractTargetX, dg.x - 140 * dt);
        dg.lookDir = -1;
        dg.distractTimer -= dt;
        if (dg.x <= dg.distractTargetX) {
          dg.state = 'DISTRACTED_INSPECTING';
        }
      } else if (dg.state === 'DISTRACTED_INSPECTING') {
        dg.lookDir = -1;
        dg.distractTimer -= dt;
        if (dg.distractTimer <= 0) {
          dg.state = 'RETURNING';
          dg.lookDir = 1;
        }
      } else if (dg.state === 'RETURNING') {
        dg.x = Math.min(dg.homeX, dg.x + 125 * dt);
        dg.lookDir = 1;
        if (dg.x >= dg.homeX) {
          dg.x = dg.homeX;
          dg.state = 'WATCHING';
        }
      }
    }

    // 5. Balcony Guard (#8 -> #9 Chase trigger)
    if (this.mallBalconyGuard) {
      const bg = this.mallBalconyGuard;
      if (bg.state === 'DISTRACTED_MOVING') {
        bg.x = Math.max(bg.distractTargetX, bg.x - 155 * dt);
        bg.lookDir = -1;
        if (bg.x <= bg.distractTargetX) {
          bg.state = 'DISTRACTED_INSPECTING';
        }
      } else if (bg.state === 'DISTRACTED_INSPECTING') {
        bg.distractTimer -= dt;
      }
    }

    // 6. Hide objects flash timer
    for (const obj of this.mallHideObjects) {
      if (obj.wrongFlashTimer > 0) {
        obj.wrongFlashTimer = Math.max(0, obj.wrongFlashTimer - dt);
      }
    }

    if (!gameplayActive) return;

    // Trigger Chase (#9) once player drops onto the balcony after distracting balcony guard
    if (
      this.mallChaseGuard &&
      this.mallChaseGuard.phase === 'IDLE' &&
      this.mallBalconyGuard &&
      this.mallBalconyGuard.state !== 'WATCHING' &&
      this.player.y + this.player.h >= 1040 &&
      this.player.y + this.player.h <= 1120
    ) {
      this.mallChaseGuard.active = true;
      this.mallChaseGuard.phase = 'CHASING';
      this.mallChaseGuard.x = this.mallBalconyGuard.x;
      this.mallChaseGuard.y = 1034;
      this.mallChaseGuard.waypointIndex = 0;
      soundEngine.playChaseAlert();
      this.addCallout(
        this.player.x + this.player.w / 2,
        this.player.y - 18,
        'CHASE STARTED! RUN DOWNSTAIRS & HIDE!',
        '#FB7185'
      );
    }

    // Update Chase Guard (#9)
    if (this.mallChaseGuard && this.mallChaseGuard.active) {
      const cg = this.mallChaseGuard;
      if (cg.phase === 'CHASING') {
        const target = cg.waypoints[cg.waypointIndex];
        if (target) {
          const dx = target.x - cg.x;
          const dy = target.y - cg.y;
          const dist = Math.hypot(dx, dy);
          cg.lookDir = dx >= 0 ? 1 : -1;
          if (dist <= 6) {
            cg.x = target.x;
            cg.y = target.y;
            cg.waypointIndex += 1;
          } else {
            cg.x += (dx / dist) * cg.speed * dt;
            cg.y += (dy / dist) * cg.speed * dt;
          }
        }

        // Caught unhidden player
        if (!this.player.hidingMallObjectId) {
          const guardRect: Rect = { x: cg.x - 12, y: cg.y, w: 28, h: 52 };
          if (rectsOverlap(this.player, guardRect)) {
            this.triggerEndgame('ENDGAME_CHASE');
            return;
          }
        }

        // Reached the crates/bin area
        if (cg.waypointIndex >= cg.waypoints.length) {
          if (!this.player.hidingMallObjectId) {
            this.triggerEndgame('ENDGAME_CHASE');
            return;
          }
          cg.phase = 'INSPECTING';
          cg.timer = 1.9;
          cg.lookDir = -1;
          this.addCallout(cg.x, cg.y - 14, 'GUARD INSPECTING...', '#FBBF24');
        }
      } else if (cg.phase === 'INSPECTING') {
        cg.timer -= dt;
        cg.lookDir = Math.floor(cg.timer * 3) % 2 === 0 ? -1 : 1;
        if (cg.timer <= 0) {
          cg.phase = 'RETURNING';
          cg.waypointIndex = cg.waypoints.length - 2;
          this.player.hidingMallObjectId = null;
          soundEngine.playHideCleared();
          this.addCallout(this.player.x, this.player.y - 14, 'COAST CLEAR · HEAD DOWNSTAIRS!', '#34D399');
        }
      } else if (cg.phase === 'RETURNING') {
        const target = cg.waypoints[cg.waypointIndex];
        if (!target) {
          cg.phase = 'DONE';
          cg.active = false;
        } else {
          const dx = target.x - cg.x;
          const dy = target.y - cg.y;
          const dist = Math.hypot(dx, dy);
          cg.lookDir = dx >= 0 ? 1 : -1;
          if (dist <= 6) {
            cg.waypointIndex -= 1;
          } else {
            cg.x += (dx / dist) * 145 * dt;
            cg.y += (dy / dist) * 145 * dt;
          }
        }
      }
    }
  }

  private triggerTownPoleDrop(): boolean {
    if (!this.townPole || this.townPole.state !== 'UPRIGHT') return false;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - this.townPole.x, pCy - (this.townPole.y - 30)) > 140) {
      this.addCallout(this.townPole.x, this.townPole.y - 40, 'MOVE CLOSER TO POLE!', '#FBBF24');
      return true;
    }
    this.townPole.state = 'FALLING';
    soundEngine.playBoxFall();
    this.addCallout(this.townPole.x + 56, this.townPole.y - 26, 'POLE BRIDGE DROPPED!', '#34D399');
    return true;
  }

  private triggerTownBoxTap(): boolean {
    const pb = this.townPushBoxes;
    if (!pb || pb.taps >= 2) return false;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (pb.x + pb.w / 2), pCy - (pb.y + pb.h / 2)) > 120) {
      this.addCallout(pb.x + pb.w / 2, pb.y - 14, 'MOVE CLOSER TO BOXES!', '#FBBF24');
      return true;
    }
    if (this.townStalker && this.townStalker.phase !== 'DONE') {
      this.addCallout(pb.x, pb.y - 16, 'WAIT UNTIL STALKER LEAVES!', '#FB7185');
      return true;
    }

    pb.taps += 1;
    if (pb.taps === 1) {
      soundEngine.playBarLocked();
      this.addCallout(pb.x + pb.w / 2, pb.y - 14, 'TAP AGAIN TO DROP BOXES!', '#FBBF24');
    } else {
      soundEngine.playBoxFall();
      this.platforms = this.platforms.filter((pl) => pl.id !== 'l25-garage-roof-rail');
      this.platforms.push({
        id: 'l25-pushed-boxes-step',
        x: pb.fallenX,
        y: pb.fallenY,
        w: pb.fallenW,
        h: pb.fallenH,
        oneWay: true,
        kind: 'CONCRETE',
      });
      this.spawnBurst(pb.fallenX + pb.fallenW / 2, pb.fallenY + 12, '#D97706', 14);
      this.addCallout(pb.fallenX + 20, pb.fallenY - 16, 'PATH CREATED! DESCEND TO GROUND', '#34D399');
    }
    return true;
  }

  private attemptHideInTownSpot(spot: TownHideSpot): boolean {
    if (this.player.hidingTownSpotId === spot.id) {
      this.player.hidingTownSpotId = null;
      return true;
    }

    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) > 125) {
      this.addCallout(spot.x + spot.w / 2, spot.y - 12, 'MOVE CLOSER TO HIDE!', '#FBBF24');
      return true;
    }

    if (spot.isHideable) {
      this.player.hidingTownSpotId = spot.id;
      this.player.x = spot.x + (spot.w - this.player.w) / 2;
      this.player.y = spot.y + spot.h - PLAYER_STAND_HEIGHT;
      this.player.crouching = false;
      this.player.h = PLAYER_STAND_HEIGHT;
      this.player.vx = 0;
      this.player.vy = 0;
      soundEngine.playBarHide();
      this.addCallout(spot.x + spot.w / 2, spot.y - 14, 'HIDDEN!', '#34D399');
      this.spawnBurst(spot.x + spot.w / 2, spot.y + spot.h / 2, '#34D399', 10);
    } else {
      spot.wrongFlashTimer = 0.45;
      soundEngine.playBarLocked();
      this.addCallout(spot.x + spot.w / 2, spot.y - 10, 'CANNOT HIDE HERE!', '#F87171');
      this.triggerShake(0.12, 3);
    }
    return true;
  }

  private checkTownFoodSpot(spot: TownFoodSpot): boolean {
    if (spot.checked) return false;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - spot.x, pCy - spot.y) > 95) {
      this.addCallout(spot.x, spot.y - 16, 'GET CLOSER TO CHECK!', '#FBBF24');
      return true;
    }

    spot.checked = true;
    if (spot.hasFood && this.townDog) {
      this.townDog.fed = true;
      this.townDog.active = false;
      soundEngine.playHideCleared();
      this.spawnBurst(spot.x, spot.y, '#34D399', 14);
      this.addCallout(spot.x, spot.y - 18, 'DOG FOOD FOUND! DOG QUIETED', '#34D399');
    } else {
      soundEngine.playBarLocked();
      this.addCallout(spot.x, spot.y - 16, 'EMPTY RED SPOT!', '#F87171');
    }
    return true;
  }

  private handleLevel25Interactions(input: InputState): void {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;

    if (input.barKeyPressed !== null) {
      const targetZone = pCy < 440 && pCx < 1900 ? 'GARAGE_TOP' : 'DOCK';
      const spot = this.townHideSpots.find((s) => s.zone === targetZone && s.index === input.barKeyPressed);
      if (spot) {
        this.attemptHideInTownSpot(spot);
        return;
      }
    }

    if (input.interactPressed) {
      if (this.player.hidingTownSpotId) {
        this.player.hidingTownSpotId = null;
        return;
      }

      if (this.townPole && this.townPole.state === 'UPRIGHT' && Math.hypot(pCx - this.townPole.x, pCy - (this.townPole.y - 30)) < 115) {
        this.triggerTownPoleDrop();
        return;
      }

      if (
        this.townPushBoxes &&
        this.townPushBoxes.taps < 2 &&
        Math.hypot(pCx - (this.townPushBoxes.x + this.townPushBoxes.w / 2), pCy - (this.townPushBoxes.y + this.townPushBoxes.h / 2)) < 95
      ) {
        this.triggerTownBoxTap();
        return;
      }

      for (const spot of this.townHideSpots) {
        if (Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) < 85) {
          this.attemptHideInTownSpot(spot);
          return;
        }
      }

      for (const f of this.townFoodSpots) {
        if (!f.checked && Math.hypot(pCx - f.x, pCy - f.y) < 70) {
          this.checkTownFoodSpot(f);
          return;
        }
      }
    }
  }

  private updateLevel25Entities(dt: number, gameplayActive: boolean): void {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;

    // 1. Passing-light window (#5)
    for (const pw of this.passingWindows) {
      const nearby = !gameplayActive || Math.hypot(pCx - (pw.x + pw.w / 2), pCy - (pw.y + pw.h / 2)) < 180;
      pw.timer -= dt;
      if (pw.timer <= 0) {
        if (pw.state === 'OFF') {
          if (nearby) {
            pw.state = 'WARN';
            pw.timer = 0.42;
          } else {
            pw.timer = 0.5;
          }
        } else if (pw.state === 'WARN') {
          pw.state = 'ON';
          pw.timer = 1.1 + Math.random() * 0.85;
        } else {
          pw.state = 'OFF';
          pw.timer = 1.0 + Math.random() * 1.1;
        }
      }
    }

    // 2. Patrolling Guards
    for (const g of this.townGuards) {
      g.x += g.dir * g.speed * dt;
      if (g.x <= g.minX) {
        g.x = g.minX;
        g.dir = 1;
      } else if (g.x >= g.maxX) {
        g.x = g.maxX;
        g.dir = -1;
      }
    }

    // 3. Falling pole animation (#4)
    if (this.townPole && this.townPole.state === 'FALLING') {
      this.townPole.angle = Math.min(Math.PI / 2, this.townPole.angle + dt * 3.4);
      if (this.townPole.angle >= Math.PI / 2) {
        this.townPole.state = 'FALLEN';
        this.platforms.push({
          id: 'l25-fallen-pole',
          x: 902,
          y: 412,
          w: 134,
          h: 10,
          oneWay: true,
          kind: 'LEDGE',
        });
      }
    }

    // 4. Push boxes tumble (#7)
    if (this.townPushBoxes && this.townPushBoxes.taps >= 2 && this.townPushBoxes.fallProgress < 1) {
      this.townPushBoxes.fallProgress = Math.min(1, this.townPushBoxes.fallProgress + dt * 3.2);
    }

    // 5. Hide spot wrong-flash decay
    for (const spot of this.townHideSpots) {
      if (spot.wrongFlashTimer > 0) {
        spot.wrongFlashTimer = Math.max(0, spot.wrongFlashTimer - dt);
      }
    }

    // 6. Hovering alien lights (#8 dock & #9 ocean)
    for (const hl of this.townHoverLights) {
      hl.x += hl.dir * hl.speed * dt;
      if (hl.x <= hl.minX) {
        hl.x = hl.minX;
        hl.dir = 1;
      } else if (hl.x >= hl.maxX) {
        hl.x = hl.maxX;
        hl.dir = -1;
      }
      hl.y = hl.baseY + Math.sin(this.worldTime * 2.5 + hl.x * 0.01) * 14;
    }

    if (!gameplayActive) return;

    // 7. Collect Boat Oar (#8)
    if (!this.townHasOar && rectsOverlap(this.player, L25_OAR_RECT)) {
      this.townHasOar = true;
      soundEngine.playLadderReveal();
      this.spawnBurst(L25_OAR_RECT.x + 18, L25_OAR_RECT.y + 14, '#FBBF24', 16);
      this.addCallout(L25_OAR_RECT.x, L25_OAR_RECT.y - 16, 'BOAT OAR COLLECTED!', '#34D399');
    }

    // 8. Check red food spots automatically on walkover (#7)
    for (const f of this.townFoodSpots) {
      if (!f.checked && Math.hypot(pCx - f.x, this.player.y + this.player.h - f.y) < 28) {
        this.checkTownFoodSpot(f);
      }
    }

    // 9. Creepy Stalker (#6 Garage)
    if (this.townStalker) {
      const st = this.townStalker;
      if (st.phase === 'IDLE' && this.player.x >= 1565 && this.player.y + this.player.h > 425) {
        st.phase = 'CHASING_GROUND';
        soundEngine.playChaseAlert();
        this.addCallout(st.x, st.y - 20, 'STALKER! CLIMB WALL RUNGS!', '#FB7185');
      } else if (st.phase === 'CHASING_GROUND') {
        const targetX = this.player.y + this.player.h <= 425 ? 1801 : Math.min(1801, Math.max(this.player.x, 1680));
        const dx = targetX - st.x;
        st.x += Math.sign(dx) * Math.min(Math.abs(dx), st.speed * dt);
        if (!this.player.hidingTownSpotId && Math.hypot(st.x - this.player.x, st.y - this.player.y) < 22) {
          this.triggerEndgame('ENDGAME_STALKER');
          return;
        }
        if (Math.abs(st.x - 1801) < 5 && this.player.y + this.player.h <= 435) {
          st.phase = 'CLIMBING_UP';
        }
      } else if (st.phase === 'CLIMBING_UP') {
        st.y -= 130 * dt;
        if (!this.player.hidingTownSpotId && Math.hypot(st.x - this.player.x, st.y - this.player.y) < 22) {
          this.triggerEndgame('ENDGAME_STALKER');
          return;
        }
        if (st.y <= 408 - PLAYER_STAND_HEIGHT) {
          st.y = 408 - PLAYER_STAND_HEIGHT;
          st.phase = 'SEARCHING_TOP';
          st.timer = 2.6;
        }
      } else if (st.phase === 'SEARCHING_TOP') {
        if (st.x > 1630) {
          st.x -= 118 * dt;
        }
        if (!this.player.hidingTownSpotId && this.player.y + this.player.h <= 430 && Math.abs(st.x - this.player.x) < 26) {
          this.triggerEndgame('ENDGAME_STALKER');
          return;
        }
        st.timer -= dt;
        if (st.timer <= 0) {
          if (!this.player.hidingTownSpotId && this.player.y + this.player.h <= 430) {
            this.triggerEndgame('ENDGAME_STALKER');
            return;
          }
          st.phase = 'CLIMBING_DOWN';
          this.player.hidingTownSpotId = null;
          soundEngine.playHideCleared();
          this.addCallout(st.x, st.y - 16, 'STALKER LEAVING! DOUBLE-TAP BOXES', '#34D399');
        }
      } else if (st.phase === 'CLIMBING_DOWN') {
        if (st.x < 1801) {
          st.x = Math.min(1801, st.x + 125 * dt);
        } else {
          st.y = Math.min(st.homeY, st.y + 135 * dt);
          if (st.y >= st.homeY) {
            st.y = st.homeY;
            st.phase = 'RETURNING';
          }
        }
      } else if (st.phase === 'RETURNING') {
        const dx = st.homeX - st.x;
        if (Math.abs(dx) <= 4) {
          st.x = st.homeX;
          st.phase = 'DONE';
        } else {
          st.x += Math.sign(dx) * 110 * dt;
        }
      }
    }

    // 10. Stray Dog (#7) — follows player and barks every 3 seconds (+2% SUS) unless fed
    if (this.townDog && !this.townDog.fed) {
      const dog = this.townDog;
      if (!dog.active && this.player.x >= 1890) {
        dog.active = true;
        dog.barkTimer = 1.4;
        soundEngine.playDogBark();
        this.addCallout(dog.x, dog.y - 16, 'DOG FOLLOWING! FIND FOOD ON RED SPOTS!', '#FBBF24');
      }
      if (dog.active) {
        const maxFollowX = L25_OCEAN_START_X - 24;
        const targetX = Math.min(maxFollowX, this.player.x - this.player.facing * 28);
        const dx = targetX - dog.x;
        if (Math.abs(dx) > 6) {
          dog.facing = dx > 0 ? 1 : -1;
          dog.x += Math.sign(dx) * Math.min(Math.abs(dx), 192 * dt);
        }

        dog.barkTimer -= dt;
        if (dog.barkTimer <= 0) {
          dog.barkTimer = 3.0;
          this.applySusDamage(2, 'DOG BARK', 'DOG', false);
        }
      }
    }
  }

  private triggerRescueLightsOn(): boolean {
    if (this.rescueLightsOn) return false;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    const nearLight = this.rescueRooftopLights.some((rl) => Math.hypot(pCx - rl.x, pCy - rl.y) < 165);
    if (!nearLight && this.player.y + this.player.h > L26_ROOFTOP_Y + 30) {
      this.addCallout(pCx, pCy - 18, 'REACH ROOFTOP TO SWITCH LIGHTS ON!', '#FBBF24');
      return true;
    }
    this.rescueLightsOn = true;
    soundEngine.playBarHide();
    for (const rl of this.rescueRooftopLights) {
      this.spawnBurst(rl.x, rl.y, '#FDE047', 12);
    }
    this.addCallout(pCx, this.player.y - 18, 'BOTH ROOFTOP LIGHTS ON!', '#FDE047');
    return true;
  }

  private triggerRescueDoorUnlock(): boolean {
    if (this.rescueDoorUnlocked) return false;
    const dr = L26_BUILDING_DOOR_RECT;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (dr.x + dr.w / 2), pCy - (dr.y + dr.h / 2)) > 115) {
      this.addCallout(dr.x, dr.y - 16, 'MOVE CLOSER TO DOOR!', '#FBBF24');
      return true;
    }
    if (!this.rescueHasKey) {
      soundEngine.playBarLocked();
      this.addCallout(dr.x, dr.y - 16, 'LOCKED! COLLECT ROOFTOP KEY FIRST!', '#F87171');
      return true;
    }
    this.rescueDoorUnlocked = true;
    this.platforms = this.platforms.filter((pl) => pl.id !== 'l26-door-wall');
    soundEngine.playLadderReveal();
    this.spawnBurst(dr.x + dr.w / 2, dr.y + dr.h / 2, '#34D399', 16);
    this.addCallout(dr.x, dr.y - 18, 'BUILDING UNLOCKED! GO LEFT INSIDE', '#34D399');
    return true;
  }

  private triggerFreeKeeper(): boolean {
    if (!this.rescueKeeper || this.rescueKeeper.freed) return false;
    const k = this.rescueKeeper;
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (k.x + 9), pCy - (k.y + 20)) > 105) {
      this.addCallout(k.x, k.y - 18, 'GET CLOSER TO UNTIE KEEPER!', '#FBBF24');
      return true;
    }
    k.freed = true;
    soundEngine.playHideCleared();
    this.spawnBurst(k.x + 9, k.y + 20, '#34D399', 18);
    this.addCallout(k.x, k.y - 20, 'KEEPER FREED! CLIMB RIGHT WALL RUNGS!', '#34D399');
    return true;
  }

  private attemptHideInRescueSpot(spot: RescueHideSpot): boolean {
    if (this.player.hidingRescueSpotId === spot.id) {
      this.player.hidingRescueSpotId = null;
      return true;
    }

    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    if (Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) > 125) {
      this.addCallout(spot.x + spot.w / 2, spot.y - 14, 'MOVE CLOSER TO HIDE!', '#FBBF24');
      return true;
    }

    if (spot.isHideable) {
      this.player.hidingRescueSpotId = spot.id;
      this.player.x = spot.x + (spot.w - this.player.w) / 2;
      this.player.y = spot.y + spot.h - PLAYER_STAND_HEIGHT;
      this.player.crouching = false;
      this.player.h = PLAYER_STAND_HEIGHT;
      this.player.vx = 0;
      this.player.vy = 0;
      soundEngine.playBarHide();
      this.addCallout(spot.x + spot.w / 2, spot.y - 14, 'HIDDEN!', '#34D399');
      this.spawnBurst(spot.x + spot.w / 2, spot.y + spot.h / 2, '#34D399', 10);
    } else {
      spot.wrongFlashTimer = 0.45;
      soundEngine.playBarLocked();
      this.addCallout(spot.x + spot.w / 2, spot.y - 12, 'CANNOT HIDE HERE!', '#F87171');
      this.triggerShake(0.12, 3);
    }
    return true;
  }

  private handleLevel26Interactions(input: InputState): void {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    const pBot = this.player.y + this.player.h;

    if (input.barKeyPressed !== null) {
      const targetZone = pCx < 650 ? 'DOG_START' : 'BUILDING';
      const spot = this.rescueHideSpots.find((s) => s.zone === targetZone && s.index === input.barKeyPressed);
      if (spot) {
        this.attemptHideInRescueSpot(spot);
        return;
      }
    }

    if (input.interactPressed) {
      if (this.player.hidingRescueSpotId) {
        const spot = this.rescueHideSpots.find((s) => s.id === this.player.hidingRescueSpotId);
        if (spot?.zone === 'BUILDING' || this.rescueFirstDog?.phase === 'GONE' || this.rescueFirstDog?.phase === 'LEAVING_LEFT') {
          this.player.hidingRescueSpotId = null;
        }
        return;
      }

      if (!this.rescueLightsOn && pBot <= L26_ROOFTOP_Y + 25 && pCx >= 1700 && pCx <= 2450) {
        this.triggerRescueLightsOn();
        return;
      }

      if (!this.rescueDoorUnlocked) {
        const dr = L26_BUILDING_DOOR_RECT;
        if (Math.hypot(pCx - (dr.x + dr.w / 2), pCy - (dr.y + dr.h / 2)) < 95) {
          this.triggerRescueDoorUnlock();
          return;
        }
      }

      if (this.rescueKeeper && !this.rescueKeeper.freed && Math.hypot(pCx - (this.rescueKeeper.x + 9), pCy - (this.rescueKeeper.y + 20)) < 95) {
        this.triggerFreeKeeper();
        return;
      }

      for (const spot of this.rescueHideSpots) {
        if (Math.hypot(pCx - (spot.x + spot.w / 2), pCy - (spot.y + spot.h / 2)) < 85) {
          this.attemptHideInRescueSpot(spot);
          return;
        }
      }
    }
  }

  private updateLevel26Entities(dt: number, gameplayActive: boolean): void {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    const pBot = this.player.y + this.player.h;

    // 1. Alley patrolling creep (#3)
    if (this.rescueAlleyGuard) {
      const g = this.rescueAlleyGuard;
      g.x += g.dir * g.speed * dt;
      if (g.x <= g.minX) {
        g.x = g.minX;
        g.dir = 1;
      } else if (g.x >= g.maxX) {
        g.x = g.maxX;
        g.dir = -1;
      }
    }

    // 2. Hovering Alien Lights (#7, #8, #9, #10, #11)
    for (const hl of this.rescueHoverLights) {
      hl.x += hl.dir * hl.speed * dt;
      if (hl.x <= hl.minX) {
        hl.x = hl.minX;
        hl.dir = 1;
      } else if (hl.x >= hl.maxX) {
        hl.x = hl.maxX;
        hl.dir = -1;
      }
      hl.y = hl.baseY + Math.sin(this.worldTime * 2.6 + hl.x * 0.015) * 9;
    }

    // 3. Hide spot flash decay
    for (const spot of this.rescueHideSpots) {
      if (spot.wrongFlashTimer > 0) {
        spot.wrongFlashTimer = Math.max(0, spot.wrongFlashTimer - dt);
      }
    }

    // 4. Thrown objects physics
    for (let i = this.rescueThrownObjects.length - 1; i >= 0; i--) {
      const obj = this.rescueThrownObjects[i];
      obj.x += obj.vx * dt;
      obj.y += obj.vy * dt;
      obj.vy += 520 * dt;
      obj.life -= dt;
      if (
        gameplayActive &&
        !this.player.hidingRescueSpotId &&
        this.player.invulnTimer <= 0 &&
        Math.hypot(obj.x - pCx, obj.y - pCy) < 16
      ) {
        this.rescueThrownObjects.splice(i, 1);
        this.lightHits += 1;
        this.applySusDamage(3, 'THROWN DEBRIS', 'LASER');
        continue;
      }
      if (obj.life <= 0 || obj.y >= L26_GROUND_Y) {
        this.rescueThrownObjects.splice(i, 1);
      }
    }

    if (!gameplayActive) return;

    // 5. First Stray Dog (#2)
    if (this.rescueFirstDog) {
      const dog = this.rescueFirstDog;
      if (dog.phase === 'IDLE' && pCx >= 215 && !this.player.hidingRescueSpotId) {
        dog.phase = 'CHASING';
        dog.barkTimer = 1.1;
        soundEngine.playDogBark();
        this.addCallout(dog.x, dog.y - 18, 'DOG FOLLOWING! HIDE BEHIND OBJECT (1-3)!', '#FBBF24');
      } else if (dog.phase === 'CHASING') {
        const hidInDogZone = this.player.hidingRescueSpotId && pCx < 620;
        if (hidInDogZone) {
          dog.phase = 'WAITING';
          dog.waitTimer = 1.35;
          this.addCallout(dog.x, dog.y - 16, 'DOG LOST SCENT · STAY HIDDEN!', '#34D399');
        } else {
          const targetX = Math.min(580, this.player.x - this.player.facing * 26);
          const dx = targetX - dog.x;
          if (Math.abs(dx) > 5) {
            dog.facing = dx > 0 ? 1 : -1;
            dog.x += Math.sign(dx) * Math.min(Math.abs(dx), 192 * dt);
          }
          dog.barkTimer -= dt;
          if (dog.barkTimer <= 0) {
            dog.barkTimer = 2.6;
            this.applySusDamage(2, 'DOG BARK', 'DOG', false);
          }
        }
      } else if (dog.phase === 'WAITING') {
        dog.waitTimer -= dt;
        if (dog.waitTimer <= 0) {
          dog.phase = 'LEAVING_LEFT';
          dog.facing = -1;
          this.player.hidingRescueSpotId = null;
          soundEngine.playHideCleared();
          this.addCallout(dog.x, dog.y - 16, 'DOG WALKED AWAY LEFT · SAFE!', '#34D399');
        }
      } else if (dog.phase === 'LEAVING_LEFT') {
        dog.facing = -1;
        dog.x -= 155 * dt;
        if (dog.x <= 85) {
          dog.phase = 'GONE';
        }
      }
    }

    // 6. Rooftop Stalker (#5 — stops chasing once player reaches right ladder/beyond rooftop)
    if (this.rescueRooftopStalker) {
      const st = this.rescueRooftopStalker;
      if (!st.active && !st.stopped && pBot <= L26_ROOFTOP_Y + 14 && pCx >= 1720) {
        st.active = true;
        soundEngine.playChaseAlert();
        this.addCallout(st.x, st.y - 18, 'ROOFTOP STALKER! TAP LIGHTS & GRAB KEY!', '#FB7185');
      }
      if (st.active && !st.stopped) {
        if (pCx >= 2438 || pBot > L26_ROOFTOP_Y + 46) {
          st.stopped = true;
          this.addCallout(st.x, st.y - 16, 'STALKER STOPPED AT ROOFTOP EDGE', '#34D399');
        } else {
          const targetX = Math.max(st.minX, Math.min(st.maxX, this.player.x));
          const dx = targetX - st.x;
          if (Math.abs(dx) > 4) {
            st.facing = dx > 0 ? 1 : -1;
            st.x += Math.sign(dx) * Math.min(Math.abs(dx), st.speed * dt);
          }
          if (
            this.player.invulnTimer <= 0 &&
            pBot <= L26_ROOFTOP_Y + 16 &&
            Math.abs(st.x + 9 - pCx) < 22 &&
            Math.abs(st.y + 21 - pCy) < 28
          ) {
            this.lightHits += 1;
            this.applySusDamage(3, 'ROOFTOP STALKER', 'LASER');
          }
        }
      }
    }

    // 7. Collect Mandatory Rooftop Key (#6)
    if (!this.rescueHasKey && this.rescueKeyRect && rectsOverlap(this.player, this.rescueKeyRect)) {
      this.rescueHasKey = true;
      soundEngine.playLadderReveal();
      this.spawnBurst(this.rescueKeyRect.x + 12, this.rescueKeyRect.y + 8, '#FBBF24', 18);
      this.addCallout(this.rescueKeyRect.x, this.rescueKeyRect.y - 16, 'KEY COLLECTED!', '#34D399');
    }

    // 8. Building Entrance Door auto-unlock with Key or warning (#7)
    if (!this.rescueDoorUnlocked && pBot > L26_ROOFTOP_Y + 20 && pBot <= L26_SECOND_FLOOR_Y + 16 && pCx >= 2392 && pCx <= 2448) {
      if (this.rescueHasKey && this.player.vx < 0) {
        this.triggerRescueDoorUnlock();
      } else if (!this.rescueHasKey && this.doorWarnCooldown <= 0 && this.player.vx < 0) {
        this.doorWarnCooldown = 1.6;
        soundEngine.playBarLocked();
        this.addCallout(2402, 344, 'KEY NEEDED! CLIMB BACK UP TO ROOFTOP!', '#F87171');
      }
    }

    // 9. Alert Stalkers Inside Building throwing debris (#8)
    for (const ast of this.rescueAlertStalkers) {
      const onSameFloor =
        ast.floor === 2
          ? pBot <= L26_SECOND_FLOOR_Y + 20 && pBot > L26_ROOFTOP_Y + 25 && pCx >= 1860 && pCx <= 2410
          : pBot > L26_SECOND_FLOOR_Y + 25 && pCx >= 1860 && pCx <= 2720;
      if (!onSameFloor || Math.abs(pCx - ast.x) > 225 || this.player.hidingRescueSpotId) {
        continue;
      }
      ast.throwTimer -= dt;
      if (ast.throwTimer <= 0) {
        ast.throwTimer = 1.35;
        const dir = pCx >= ast.x ? 1 : -1;
        this.rescueThrownObjects.push({
          id: this.thrownIdCounter++,
          x: ast.x + dir * 10,
          y: ast.y + 12,
          vx: dir * Math.max(125, Math.min(230, Math.abs(pCx - ast.x) * 1.45)),
          vy: -165,
          life: 1.4,
        });
      }
    }

    // 10. Freed Lighthouse Keeper following player smoothly (#10 & #11)
    if (this.rescueKeeper && this.rescueKeeper.freed) {
      const k = this.rescueKeeper;
      if (this.player.hidingRescueSpotId) {
        const spot = this.rescueHideSpots.find((s) => s.id === this.player.hidingRescueSpotId);
        if (spot) {
          k.x += (spot.x + 10 - k.x) * Math.min(1, dt * 10);
          k.y += (spot.y + spot.h - PLAYER_STAND_HEIGHT - k.y) * Math.min(1, dt * 10);
        }
      } else {
        const targetX = this.player.onLadder ? this.player.x : this.player.x - this.player.facing * 20;
        const targetY = this.player.onLadder ? this.player.y + 14 : this.player.y + this.player.h - PLAYER_STAND_HEIGHT;
        const dx = targetX - k.x;
        const dy = targetY - k.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          k.facing = dx >= 0 ? 1 : -1;
          const step = Math.min(dist, 245 * dt);
          k.x += (dx / dist) * step;
          k.y += (dy / dist) * step;
        }
      }
    }
  }

  private updateMovingPlatforms(dt: number): Map<string, { dx: number; dy: number }> {
    const deltas = new Map<string, { dx: number; dy: number }>();
    for (const mp of this.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;

      if (mp.axis === 'Y') {
        const minY = mp.minY ?? mp.y;
        const maxY = mp.maxY ?? mp.y;
        mp.y += mp.dir * mp.speed * dt;
        if (mp.y <= minY) {
          mp.y = minY;
          mp.dir = 1;
        } else if (mp.y >= maxY) {
          mp.y = maxY;
          mp.dir = -1;
        }
        mp.vx = 0;
        mp.vy = (mp.y - prevY) / Math.max(dt, 0.0001);
      } else {
        mp.x += mp.dir * mp.speed * dt;
        if (mp.x <= mp.minX) {
          mp.x = mp.minX;
          mp.dir = 1;
        } else if (mp.x >= mp.maxX) {
          mp.x = mp.maxX;
          mp.dir = -1;
        }
        mp.vx = (mp.x - prevX) / Math.max(dt, 0.0001);
        mp.vy = 0;
      }

      deltas.set(mp.id, { dx: mp.x - prevX, dy: mp.y - prevY });
    }
    return deltas;
  }

  private updateLasers(dt: number, timeSec: number): void {
    for (const laser of this.lasers) {
      if (laser.isEndgame && laser.offDuration === 0) {
        laser.state = 'ON';
        continue;
      }

      if (laser.randomized) {
        laser.randomTimer = (laser.randomTimer ?? 1.2) - dt;
        if (laser.randomTimer <= 0) {
          if (laser.state === 'OFF') {
            laser.state = 'WARN';
            laser.randomTimer = 0.45;
          } else if (laser.state === 'WARN') {
            laser.state = 'ON';
            laser.randomTimer = 1.0 + Math.random() * 1.3;
          } else {
            laser.state = 'OFF';
            laser.randomTimer = 1.1 + Math.random() * 1.5;
          }
        }
        continue;
      }

      const cycle = laser.onDuration + laser.offDuration;
      const t = (timeSec + laser.phaseOffset) % cycle;
      if (t < laser.onDuration) {
        laser.state = 'ON';
      } else if (t >= cycle - laser.warnDuration) {
        laser.state = 'WARN';
      } else {
        laser.state = 'OFF';
      }
    }
  }

  private updatePatrolLightsAmbient(dt: number): void {
    for (const light of this.lights) {
      if (light.behavior !== 'PATROL') continue;
      light.x += light.dir * light.speed * dt;
      if (light.x <= light.minX) {
        light.x = light.minX;
        light.dir = 1;
      } else if (light.x >= light.maxX) {
        light.x = light.maxX;
        light.dir = -1;
      }
    }
  }

  private updateLevel22Lights(dt: number): void {
    for (const fl of this.fallingLights) {
      if (fl.delayTimer > 0) {
        fl.delayTimer = Math.max(0, fl.delayTimer - dt);
        continue;
      }
      fl.y += fl.speed * dt;
      if (fl.y >= fl.endY) {
        fl.y = fl.startY;
        fl.delayTimer = 0.35;
      }
    }

    const orangeLen = computePolylineLength(L22_ORANGE_PATH);
    const greenLen = computePolylineLength(L22_GREEN_PATH);

    for (const pl of this.pathLights) {
      const len = pl.kind === 'ORANGE' ? orangeLen : greenLen;
      const path = pl.kind === 'ORANGE' ? L22_ORANGE_PATH : L22_GREEN_PATH;
      pl.distance = (pl.distance + pl.speed * dt) % len;
      const sample = samplePolyline(path, pl.distance);
      pl.x = sample.x;
      pl.y = sample.y;
      pl.dir = sample.dir;
    }
  }

  private updateHideBarSets(dt: number, input: InputState): void {
    const pCenterX = this.player.x + this.player.w / 2;
    const pBottomY = this.player.y + this.player.h;

    for (const set of this.hideBarSets) {
      for (const bar of set.bars) {
        if (bar.wrongFlashTimer > 0) {
          bar.wrongFlashTimer = Math.max(0, bar.wrongFlashTimer - dt);
        }
      }

      if (set.state === 'IDLE') {
        if (
          pCenterX >= set.triggerMinX &&
          pCenterX <= set.triggerMaxX &&
          pBottomY >= set.triggerYMin &&
          pBottomY <= set.triggerYMax
        ) {
          set.state = 'RUSHING';
          set.rushTimer = set.rushDuration;
          set.leftLightX = set.leftLightStartX;
          set.rightLightX = set.rightLightStartX;
          soundEngine.playRushStart();
          const midBar = set.bars[1];
          this.addCallout(
            midBar.x + midBar.w / 2,
            midBar.y - 26,
            `SET ${set.setIndex + 1}/3 · TAP BAR TO HIDE!`,
            '#FBBF24'
          );
        }
      } else if (set.state === 'RUSHING') {
        if (input.barKeyPressed !== null) {
          this.attemptHideInBar(set, input.barKeyPressed);
        } else if (input.interactPressed) {
          let closestIdx = 0;
          let minDist = Infinity;
          set.bars.forEach((b, idx) => {
            const d = Math.abs(b.x + b.w / 2 - pCenterX);
            if (d < minDist) {
              minDist = d;
              closestIdx = idx;
            }
          });
          this.attemptHideInBar(set, closestIdx);
        }

        if (set.state === 'RUSHING') {
          set.rushTimer -= dt;
          const progress = Math.min(1, 1 - set.rushTimer / set.rushDuration);
          const targetX = set.bars[1].x + set.bars[1].w / 2;
          set.leftLightX = set.leftLightStartX + (targetX - 16 - set.leftLightStartX) * progress;
          set.rightLightX = set.rightLightStartX + (targetX + 16 - set.rightLightStartX) * progress;

          if (set.rushTimer <= 0) {
            set.state = 'RESOLVED_HIT';
            this.failedHides += 1;
            this.applySusDamage(10, 'FAILED HIDE', 'LASER');
          }
        }
      } else if (set.state === 'HIDDEN_SAFE') {
        set.safeHoldTimer -= dt;
        const holdProgress = 1 - Math.max(0, set.safeHoldTimer) / 1.05;
        const midX = set.bars[1].x + set.bars[1].w / 2;
        set.leftLightX = midX - 24 + holdProgress * 120;
        set.rightLightX = midX + 24 - holdProgress * 120;

        if (set.safeHoldTimer <= 0) {
          set.state = 'RESOLVED_SAFE';
          this.player.hidingSetId = null;
          this.player.hidingBarIndex = null;
          soundEngine.playHideCleared();
          const midBar = set.bars[1];
          this.addCallout(
            midBar.x + midBar.w / 2,
            midBar.y - 18,
            set.setIndex < 2 ? 'SAFE · KEEP MOVING!' : 'ALL 3 SETS CLEARED!',
            '#34D399'
          );
        }
      }
    }
  }

  private canStandUp(): boolean {
    const p = this.player;
    const standTop = p.y + p.h - PLAYER_STAND_HEIGHT;
    const standRect: Rect = {
      x: p.x + 1,
      y: standTop,
      w: p.w - 2,
      h: PLAYER_STAND_HEIGHT - 1,
    };
    for (const plat of this.platforms) {
      if (plat.oneWay) continue;
      if (rectsOverlap(standRect, plat)) {
        return false;
      }
    }
    return true;
  }

  private findOverlappingLadder(allowTopMount: boolean): Ladder | null {
    const p = this.player;
    const pCenterX = p.x + p.w / 2;
    const pBottom = p.y + p.h;
    const pTop = p.y;

    for (const ladder of this.ladders) {
      if (!ladder.revealed) continue;
      const withinX = pCenterX >= ladder.x - 8 && pCenterX <= ladder.x + ladder.w + 8;
      if (!withinX) continue;

      if (allowTopMount) {
        if (pBottom >= ladder.y - 8 && pTop <= ladder.y + ladder.h) {
          return ladder;
        }
      } else {
        if (pBottom > ladder.y + 4 && pTop < ladder.y + ladder.h - 2) {
          return ladder;
        }
      }
    }
    return null;
  }

  private updatePlayer(
    dt: number,
    input: InputState,
    platformDeltas: Map<string, { dx: number; dy: number }>
  ): void {
    const p = this.player;
    const worldH = this.getWorldHeight();

    if (p.grounded && p.ridingPlatformId) {
      const delta = platformDeltas.get(p.ridingPlatformId);
      if (delta) {
        p.x += delta.dx;
        p.y += delta.dy;
      }
    }

    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (!p.onLadder && this.ladders.length > 0) {
      if (input.up) {
        const lad = this.findOverlappingLadder(false);
        if (lad && p.y + p.h > lad.y + 6) {
          this.mountLadder(lad);
        }
      } else if (input.down) {
        const lad = this.findOverlappingLadder(true);
        if (lad && p.y + p.h < lad.y + lad.h - 4) {
          if (p.y + p.h >= lad.y - 8 && p.y + p.h <= lad.y + lad.h - 4) {
            this.mountLadder(lad);
          }
        }
      }
    }

    if (p.onLadder) {
      const ladder = this.ladders.find((l) => l.id === p.ladderId && l.revealed);
      if (!ladder) {
        p.onLadder = false;
        p.ladderId = null;
      } else {
        // Level 24 Rule #6: Touching/climbing atrium ladder while First Door Guard is watching triggers ENDGAME
        if (
          this.levelId === 24 &&
          ladder.id === 'l24-atrium-ladder' &&
          this.mallDoorGuard &&
          this.mallDoorGuard.state === 'WATCHING' &&
          p.y + p.h > 350 &&
          p.y < 510
        ) {
          this.triggerEndgame('ENDGAME_GUARD');
          return;
        }

        p.crouching = false;
        p.h = PLAYER_STAND_HEIGHT;
        p.grounded = false;
        p.ridingPlatformId = null;

        let climbY = 0;
        if (input.up) climbY -= CLIMB_SPEED;
        if (input.down) climbY += CLIMB_SPEED;

        let climbX = 0;
        if (input.left) {
          climbX -= RUN_SPEED * 0.65;
          p.facing = -1;
        }
        if (input.right) {
          climbX += RUN_SPEED * 0.65;
          p.facing = 1;
        }

        if (climbX === 0 && climbY !== 0) {
          const targetX = ladder.x + (ladder.w - p.w) / 2;
          p.x += (targetX - p.x) * Math.min(1, dt * 14);
        } else {
          p.x += climbX * dt;
        }

        p.y += climbY * dt;
        p.vx = climbX;
        p.vy = climbY;

        if (Math.abs(climbY) > 10) {
          p.animTime += dt * 8;
          if (this.ladderSoundCooldown <= 0) {
            soundEngine.playLadderStep();
            this.ladderSoundCooldown = 0.22;
          }
        }

        if (p.jumpBufferTimer > 0 && !input.down) {
          p.onLadder = false;
          p.ladderId = null;
          p.vy = JUMP_VELOCITY * 0.88;
          p.jumpBufferTimer = 0;
          soundEngine.playJump();
        } else {
          if (p.y + p.h <= ladder.y + 3 && input.up) {
            p.y = ladder.y - p.h;
            p.vy = 0;
            p.onLadder = false;
            p.ladderId = null;
            p.grounded = true;
          } else if (p.y + p.h >= ladder.y + ladder.h) {
            p.y = ladder.y + ladder.h - p.h;
            p.vy = 0;
            p.onLadder = false;
            p.ladderId = null;
            p.grounded = true;
          } else if (p.x + p.w / 2 < ladder.x - 10 || p.x + p.w / 2 > ladder.x + ladder.w + 10) {
            p.onLadder = false;
            p.ladderId = null;
          }
        }

        this.resolveSolidHorizontal();
        return;
      }
    }

    if (!p.isBike) {
      const wantsCrouch = input.down;
      if (wantsCrouch && !p.crouching) {
        const bottom = p.y + p.h;
        p.crouching = true;
        p.h = PLAYER_CROUCH_HEIGHT;
        p.y = bottom - p.h;
      } else if (!wantsCrouch && p.crouching) {
        if (this.canStandUp()) {
          const bottom = p.y + p.h;
          p.crouching = false;
          p.h = PLAYER_STAND_HEIGHT;
          p.y = bottom - p.h;
        }
      }
    }

    const baseSpeed = p.isBike ? BIKE_SPEED : p.crouching ? CRAWL_SPEED : RUN_SPEED;
    let targetVx = 0;
    if (input.left) {
      targetVx -= baseSpeed;
      p.facing = -1;
    }
    if (input.right) {
      targetVx += baseSpeed;
      p.facing = 1;
    }

    if (p.isBike) {
      const accel = p.grounded ? 16 : 10;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
      if (Math.abs(targetVx) === 0 && Math.abs(p.vx) < 6) p.vx = 0;
      p.wheelAngle = (p.wheelAngle ?? 0) + (p.vx * dt) / 8;
    } else {
      p.vx = targetVx;
    }

    if (Math.abs(p.vx) > 5 && p.grounded) {
      p.animTime += dt * (p.crouching ? 8 : 11);
    }

    let dropThroughOneWay = false;
    if (input.down && input.jumpPressed && p.grounded && !p.ridingPlatformId) {
      const standingOnOneWay = this.platforms.some(
        (plat) =>
          plat.oneWay &&
          p.x + p.w > plat.x + 2 &&
          p.x < plat.x + plat.w - 2 &&
          Math.abs(p.y + p.h - plat.y) < 4
      );
      if (standingOnOneWay) {
        dropThroughOneWay = true;
        p.y += 6;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
      }
    }

    if (!dropThroughOneWay && !p.inBoat && p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && !p.crouching) {
      p.vy = p.isBike ? BIKE_JUMP_VELOCITY : JUMP_VELOCITY;
      p.grounded = false;
      p.ridingPlatformId = null;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      soundEngine.playJump();
      this.spawnBurst(
        p.x + p.w / 2,
        p.y + p.h,
        this.levelId === 22 ? '#FCA5A5' : '#60A5FA',
        5
      );
    }

    if (!input.jumpHeld && p.vy < -210) {
      p.vy *= 0.85;
    }

    const wasGrounded = p.grounded;
    const prevBottomBeforeMove = p.y + p.h;
    p.x += p.vx * dt;
    this.resolveSolidHorizontal();

    let autoStepped = false;
    if (this.levelId === 22 && wasGrounded && Math.abs(p.vx) > 0) {
      let bestStepTop: number | null = null;
      for (const plat of this.platforms) {
        if (!plat.isStair) continue;
        if (p.x + p.w > plat.x + 2 && p.x < plat.x + plat.w - 2) {
          const rise = prevBottomBeforeMove - plat.y;
          if (rise > 1 && rise <= 28) {
            if (bestStepTop === null || plat.y < bestStepTop) {
              bestStepTop = plat.y;
            }
          }
        }
      }
      if (bestStepTop !== null) {
        p.y = bestStepTop - p.h;
        p.vy = 0;
        p.grounded = true;
        autoStepped = true;
      }
    }

    const prevBottom = p.y + p.h;
    if (!autoStepped && !p.inBoat) {
      p.vy = Math.min(740, p.vy + GRAVITY * dt);
      p.y += p.vy * dt;
    }

    p.grounded = autoStepped;
    p.ridingPlatformId = null;
    let currentSlopeAngle = 0;

    for (const plat of this.platforms) {
      if (!rectsOverlap(p, plat)) continue;

      if (plat.oneWay) {
        if (p.vy >= 0 && prevBottom <= plat.y + 9) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.grounded = true;
        }
      } else {
        if (p.vy >= 0 && prevBottom <= plat.y + 15) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.grounded = true;
          if (plat.isTrigger && !this.hiddenLadderRevealed) {
            this.revealHiddenLadder();
          }
        } else if (p.vy < 0 && p.y - p.vy * dt >= plat.y + plat.h - 14) {
          p.y = plat.y + plat.h;
          p.vy = 0;
        }
      }
    }

    if (this.slopes.length > 0 && p.vy >= 0) {
      const pCenterX = p.x + p.w / 2;
      for (const slope of this.slopes) {
        const sy = getSlopeYAt(slope, pCenterX);
        if (sy === null) continue;
        const snapAllowance = wasGrounded ? 20 : 12;
        if (prevBottom <= sy + snapAllowance && p.y + p.h >= sy - 2) {
          p.y = sy - p.h;
          p.vy = 0;
          p.grounded = true;
          currentSlopeAngle = Math.atan2(slope.y2 - slope.y1, slope.x2 - slope.x1);
        }
      }
    }

    if (p.vy >= 0) {
      for (const mp of this.movingPlatforms) {
        if (
          p.x + p.w > mp.x + 2 &&
          p.x < mp.x + mp.w - 2 &&
          prevBottom <= mp.y + 14 &&
          p.y + p.h >= mp.y - 2
        ) {
          p.y = mp.y - p.h;
          p.vy = 0;
          p.grounded = true;
          p.ridingPlatformId = mp.id;
        }
      }
    }

    if (p.isBike) {
      const targetAngle = p.grounded ? currentSlopeAngle : Math.max(-0.22, Math.min(0.22, p.vy * 0.00045)) * p.facing;
      p.slopeAngle = (p.slopeAngle ?? 0) + (targetAngle - (p.slopeAngle ?? 0)) * Math.min(1, dt * 14);
    }

    const minX = this.levelId === 24 ? 104 : 16;
    const maxX = this.levelId === 24 ? 696 - p.w : this.getWorldWidth() - 16 - p.w;
    p.x = Math.max(minX, Math.min(maxX, p.x));
    p.y = Math.max(24, Math.min(worldH - 24 - p.h, p.y));

    if (this.levelId === 25) {
      if (!p.inBoat && p.x + p.w > L25_OCEAN_START_X && p.x < L25_OCEAN_END_X) {
        if (!this.townHasOar) {
          p.x = L25_OCEAN_START_X - p.w;
          if (this.oarWarnCooldown <= 0) {
            this.oarWarnCooldown = 1.6;
            soundEngine.playBarLocked();
            this.addCallout(p.x - 10, p.y - 16, 'NEED BOAT OAR FROM 2ND FLOOR!', '#FBBF24');
          }
        } else {
          p.inBoat = true;
          p.onLadder = false;
          p.ladderId = null;
          p.vy = 0;
          p.grounded = true;
          this.townBoatX = L25_OCEAN_START_X + 6;
          this.addCallout(p.x + 20, p.y - 18, 'ROW TO LIGHTHOUSE! AVOID LIGHTS!', '#38BDF8');
        }
      } else if (p.inBoat) {
        p.vy = 0;
        p.grounded = true;
        p.y = L25_GROUND_Y - p.h + Math.sin(this.worldTime * 3.5) * 2;
        this.townBoatX = p.x - 14;
        if (p.x + p.w / 2 >= L25_OCEAN_END_X + 6) {
          p.inBoat = false;
          this.townBoatX = L25_OCEAN_END_X - 44;
          p.y = L25_GROUND_Y - p.h;
          this.addCallout(p.x, p.y - 18, 'LANDED! REACH THE LIGHTHOUSE!', '#34D399');
        } else if (p.x < L25_OCEAN_START_X) {
          p.inBoat = false;
          this.townBoatX = L25_BOAT_DOCK_X;
          p.y = L25_GROUND_Y - p.h;
        }
      }
    }

    if (this.levelId === 23) {
      const pCx = p.x + p.w / 2;
      if (p.grounded && p.y + p.h <= 228 && pCx >= 260 && pCx <= 645) {
        this.wasInTopCrossing = true;
      } else if (p.y + p.h > 300) {
        this.wasInTopCrossing = false;
      }

      if (this.wasInTopCrossing && p.y + p.h > 266 && pCx >= 238 && pCx <= 618) {
        this.triggerEndgame('ENDGAME_FALL');
      }
    }
  }

  private mountLadder(ladder: Ladder): void {
    const p = this.player;
    if (p.crouching) {
      const bottom = p.y + p.h;
      p.crouching = false;
      p.h = PLAYER_STAND_HEIGHT;
      p.y = bottom - p.h;
    }
    p.onLadder = true;
    p.ladderId = ladder.id;
    p.grounded = false;
    p.ridingPlatformId = null;
    p.vx = 0;
    p.vy = 0;
    p.x = ladder.x + (ladder.w - p.w) / 2;
  }

  private resolveSolidHorizontal(): void {
    const p = this.player;
    for (const plat of this.platforms) {
      if (plat.oneWay) continue;
      if (rectsOverlap(p, plat)) {
        if (plat.isTerrain && p.y + p.h - plat.y <= 16 && p.vy >= 0) {
          p.y = plat.y - p.h;
          p.grounded = true;
          continue;
        }
        if (p.vx > 0) {
          p.x = plat.x - p.w;
        } else if (p.vx < 0) {
          p.x = plat.x + plat.w;
        } else {
          const overlapLeft = p.x + p.w - plat.x;
          const overlapRight = plat.x + plat.w - p.x;
          if (overlapLeft < overlapRight) {
            p.x = plat.x - p.w;
          } else {
            p.x = plat.x + plat.w;
          }
        }
      }
    }
  }

  private revealHiddenLadder(): void {
    this.hiddenLadderRevealed = true;
    this.revealFlashTimer = 0.55;
    const hiddenLad = this.ladders.find((l) => l.id === 'ladder-z7-hidden');
    if (hiddenLad) {
      hiddenLad.revealed = true;
      hiddenLad.revealProgress = 0.05;
      for (let i = 0; i < 8; i++) {
        this.spawnBurst(
          hiddenLad.x + hiddenLad.w / 2,
          hiddenLad.y + (hiddenLad.h / 8) * i,
          '#FBBF24',
          5
        );
      }
    }
    soundEngine.playLadderReveal();
    this.triggerShake(0.25, 4);
    this.addCallout(this.player.x + this.player.w / 2, this.player.y - 24, 'HIDDEN LADDER REVEALED!', '#FBBF24');
  }

  private updateLights(dt: number): void {
    const p = this.player;
    const playerInCrawlSpace =
      p.x + p.w > 176 && p.x < 668 && p.y >= 344 && p.y + p.h <= 400;

    for (const light of this.lights) {
      if (!light.active) continue;

      if (light.behavior === 'PATROL') {
        light.x += light.dir * light.speed * dt;
        if (light.x <= light.minX) {
          light.x = light.minX;
          light.dir = 1;
        } else if (light.x >= light.maxX) {
          light.x = light.maxX;
          light.dir = -1;
        }
      } else if (light.behavior === 'CRAWL_CHASER') {
        if (playerInCrawlSpace) {
          if (!light.chasing) {
            light.chasing = true;
            light.dir = 1;
            soundEngine.playChaseAlert();
            this.addCallout(p.x + p.w / 2, p.y - 16, 'KEEP CRAWLING! LIGHT CHASING!', '#FB7185');
          }
          const chaseSpd = light.chaseSpeed ?? 150;
          light.x = Math.min(light.maxX, light.x + chaseSpd * dt);
        } else {
          light.chasing = false;
          if (light.x > light.homeX) {
            light.dir = -1;
            light.x = Math.max(light.homeX, light.x - 190 * dt);
          } else {
            light.dir = 1;
          }
        }
      }
    }
  }

  private getGuardSightRect(wg: WindowGuard): Rect {
    const cy = wg.y + wg.h * 0.45;
    if (wg.lookDir === 1) {
      return { x: wg.x + wg.w * 0.5, y: cy - 20, w: wg.coneLength, h: 46 };
    }
    return { x: wg.x + wg.w * 0.5 - wg.coneLength, y: cy - 20, w: wg.coneLength, h: 46 };
  }

  private getTownGuardSightRect(g: TownGuard): Rect {
    const cy = g.y + g.h * 0.45;
    if (g.dir === 1) {
      return { x: g.x + g.w * 0.5, y: cy - 18, w: g.coneLength, h: 40 };
    }
    return { x: g.x + g.w * 0.5 - g.coneLength, y: cy - 18, w: g.coneLength, h: 40 };
  }

  private checkHazards(dt: number): void {
    const p = this.player;
    if (p.hidingSetId || p.hidingMallObjectId || p.hidingTownSpotId) return;

    const pHit: Rect = {
      x: p.x + 3,
      y: p.y + 3,
      w: p.w - 6,
      h: p.h - 4,
    };

    if (this.levelId === 26) {
      const pCx = p.x + p.w / 2;
      const pCy = p.y + p.h / 2;
      const pBot = p.y + p.h;

      // 1. Dog Ahead blocking ground corridor (#4 -> ENDGAME if walked into!)
      if (pCx >= 1726 && pCx <= 1844 && pBot > 486 && !p.onLadder) {
        soundEngine.playDogBark();
        this.triggerEndgame('ENDGAME_DOG');
        return;
      }

      // 2. Hovering Mysterious Alien Lights (#7, #8, #9, #10, #11 -> ENDGAME on contact!)
      for (const hl of this.rescueHoverLights) {
        const playerSafeOnRungs = p.onLadder && pBot > L26_SECOND_FLOOR_Y + 6;
        if (hl.floor === 'UPPER' && playerSafeOnRungs) continue;

        if (Math.hypot(pCx - hl.x, pCy - hl.y) < hl.radius + 13) {
          soundEngine.playAlienLightHit();
          this.triggerEndgame('ENDGAME_ALIEN_LIGHT');
          return;
        }

        if (this.rescueKeeper?.freed) {
          const kCx = this.rescueKeeper.x + 9;
          const kCy = this.rescueKeeper.y + 21;
          if (hl.floor === 'UPPER' && kCy > L26_SECOND_FLOOR_Y) continue;
          if (Math.hypot(kCx - hl.x, kCy - hl.y) < hl.radius + 11) {
            soundEngine.playAlienLightHit();
            this.triggerEndgame('ENDGAME_ALIEN_LIGHT');
            return;
          }
        }
      }

      if (p.invulnTimer > 0) return;

      // 3. Shared Section patrolling alley creep (#3 -> +3% SUS)
      if (this.rescueAlleyGuard && rectsOverlap(pHit, this.getTownGuardSightRect(this.rescueAlleyGuard))) {
        this.lightHits += 1;
        this.applySusDamage(this.rescueAlleyGuard.susDamage, 'ALLEY CREEP', 'ALIEN_LIGHT');
        return;
      }

      return;
    }

    if (this.levelId === 25) {
      const pCx = p.x + p.w / 2;
      const pCy = p.y + p.h / 2;
      const pBot = p.y + p.h;

      // 1. Endgame guards (#3 Mall perimeter & #5 House B ladder-left)
      for (const g of this.townGuards) {
        if (!g.isEndgame) continue;
        if (g.id === 'l25-guard-perimeter') {
          if (pCx >= 445 && pCx <= 690 && pBot > 420 && rectsOverlap(pHit, this.getTownGuardSightRect(g))) {
            this.triggerEndgame('ENDGAME_GUARD');
            return;
          }
        } else if (g.id === 'l25-guard-ladder-left') {
          const onOrUnderLadder = pCx >= 1255 && pCx <= 1368 && pBot > 422;
          if (onOrUnderLadder && (rectsOverlap(pHit, this.getTownGuardSightRect(g)) || Math.abs(g.x - 1328) < 105)) {
            this.triggerEndgame('ENDGAME_GUARD');
            return;
          }
        }
      }

      if (p.invulnTimer > 0) return;

      // 2. Hovering mysterious alien lights (+25% SUS + strange alien sound)
      for (const hl of this.townHoverLights) {
        if (Math.hypot(pCx - hl.x, pCy - hl.y) < hl.radius + 14) {
          this.lightHits += 1;
          this.applySusDamage(hl.susDamage, 'ALIEN LIGHT', 'ALIEN_LIGHT');
          return;
        }
      }

      // 3. Searchlights (#2 tower +10% SUS, #9 ocean/lighthouse +10% SUS — NOT Endgame)
      for (const sl of this.townSearchlights) {
        const angle = sl.baseAngle + Math.sin(this.worldTime * sl.sweepSpeed + sl.phaseOffset) * sl.sweepAmplitude;
        const dirX = Math.cos(angle);
        const dirY = Math.sin(angle);
        if (dirY > 0.15 && pCy > sl.originY && pBot <= sl.groundY + 14) {
          const beamX = sl.originX + (dirX / dirY) * (pCy - sl.originY);
          if (Math.abs(pCx - beamX) < sl.beamHalfWidth * 0.72) {
            this.laserHits += 1;
            this.applySusDamage(sl.susDamage, 'SEARCHLIGHT', 'ALIEN_LIGHT');
            return;
          }
        }
      }

      // 4. Randomized passing-light window (#5, +3% SUS)
      for (const pw of this.passingWindows) {
        if (pw.state !== 'ON') continue;
        const lightRect: Rect = { x: pw.x - 4, y: pw.y, w: pw.w + 8, h: pw.h + 26 };
        if (rectsOverlap(pHit, lightRect)) {
          this.lightHits += 1;
          this.applySusDamage(3, 'PASSING WINDOW LIGHT', 'ALIEN_LIGHT');
          return;
        }
      }

      // 5. Non-endgame patrolling guards (#2 +3%, #4 under pole +5%, #6 alley +3%, #7 fence +3%)
      for (const g of this.townGuards) {
        if (g.isEndgame) continue;
        if (g.watchPoleRange) {
          const [minPx, maxPx] = g.watchPoleRange;
          const onPole = pCx >= minPx && pCx <= maxPx && pBot <= 426;
          const guardBelow = g.x + g.w / 2 >= minPx - 8 && g.x + g.w / 2 <= maxPx + 8;
          if (onPole && guardBelow) {
            this.lightHits += 1;
            this.applySusDamage(g.susDamage, 'GUARD BELOW POLE', 'ALIEN_LIGHT');
            return;
          }
        } else if (rectsOverlap(pHit, this.getTownGuardSightRect(g))) {
          this.lightHits += 1;
          this.applySusDamage(g.susDamage, g.behindFence ? 'FENCE GUARD LIGHT' : 'GUARD LIGHT', 'ALIEN_LIGHT');
          return;
        }
      }

      return;
    }

    if (this.levelId === 24) {
      // 1. Endgame guards (First Door Guard on ladder, Second Atrium Guard, Balcony Guard if not distracted, Ground Guard)
      if (this.mallDoorGuard && this.mallDoorGuard.state === 'WATCHING') {
        const dg = this.mallDoorGuard;
        const watchZone: Rect = { x: dg.x, y: 344, w: 145, h: 156 };
        if (rectsOverlap(pHit, watchZone)) {
          this.triggerEndgame('ENDGAME_GUARD');
          return;
        }
      }

      if (this.mallSecondGuard && this.mallSecondGuard.lookDir === 1) {
        if (rectsOverlap(pHit, this.getGuardSightRect(this.mallSecondGuard))) {
          this.triggerEndgame('ENDGAME_GUARD');
          return;
        }
      }

      if (this.mallBalconyGuard && this.mallBalconyGuard.state === 'WATCHING') {
        const balconyDropZone: Rect = { x: 470, y: 970, w: 226, h: 120 };
        if (rectsOverlap(pHit, balconyDropZone)) {
          this.triggerEndgame('ENDGAME_GUARD');
          return;
        }
      }

      if (this.mallGroundGuard) {
        if (rectsOverlap(pHit, this.getGuardSightRect(this.mallGroundGuard))) {
          this.triggerEndgame('ENDGAME_GUARD');
          return;
        }
      }

      // 2. Fragile hazard flower vases (+2% SUS)
      for (const v of this.mallVases) {
        if (v.broken || v.role !== 'HAZARD') continue;
        if (rectsOverlap(pHit, v)) {
          v.broken = true;
          this.applySusDamage(2, 'BROKE VASE', 'LASER', false);
          this.spawnBurst(v.x + v.w / 2, v.y + v.h / 2, '#D97706', 8);
        }
      }

      if (p.invulnTimer > 0) return;

      // 3. Passing-light windows (+3% SUS)
      for (const pw of this.passingWindows) {
        if (pw.state !== 'ON') continue;
        const lightRect: Rect = { x: pw.x - 4, y: pw.y, w: pw.w + 8, h: pw.h + 26 };
        if (rectsOverlap(pHit, lightRect)) {
          this.lightHits += 1;
          this.applySusDamage(3, 'PASSING WINDOW LIGHT', 'LIGHT');
          return;
        }
      }

      // 4. Window guards (+5% SUS)
      for (const wg of this.windowGuards) {
        if (rectsOverlap(pHit, this.getGuardSightRect(wg))) {
          this.lightHits += 1;
          this.applySusDamage(wg.susDamage, 'WINDOW GUARD', 'LIGHT');
          return;
        }
      }

      return;
    }

    let touchingContinuousLaser = false;

    for (const laser of this.lasers) {
      if (laser.state !== 'ON') continue;

      const beamRect: Rect = laser.vertical
        ? {
            x: laser.x1 - 5,
            y: laser.y1 ?? laser.y - 40,
            w: 10,
            h: (laser.y2 ?? laser.y + 40) - (laser.y1 ?? laser.y - 40),
          }
        : {
            x: laser.x1,
            y: laser.y - 5,
            w: laser.x2 - laser.x1,
            h: 10,
          };

      if (rectsOverlap(pHit, beamRect)) {
        if (laser.isEndgame) {
          this.triggerEndgame('ENDGAME_LASER');
          return;
        }
        if (laser.continuousPerSec) {
          touchingContinuousLaser = true;
          this.continuousLaserTimer -= dt;
          if (this.continuousLaserTimer <= 0) {
            this.continuousLaserTimer = 1.0;
            this.laserHits += 1;
            this.applySusDamage(laser.susDamage ?? 5, 'TRENCH LASER / SEC', 'LASER', false);
          }
          continue;
        }
        if (p.invulnTimer <= 0) {
          const dmg = laser.susDamage ?? 10;
          this.laserHits += 1;
          this.applySusDamage(dmg, laser.vertical ? 'VERTICAL LASER' : 'LASER BEAM', 'LASER');
          return;
        }
      }
    }

    if (!touchingContinuousLaser) {
      this.continuousLaserTimer = 0.05;
    }

    if (p.invulnTimer > 0) return;

    for (const light of this.lights) {
      if (!light.active) continue;
      const orbRect: Rect = {
        x: light.x - light.radius + 2,
        y: light.y - light.radius + 2,
        w: (light.radius - 2) * 2,
        h: (light.radius - 2) * 2,
      };
      const coreLen = 20;
      const beamRect: Rect =
        light.dir === 1
          ? { x: light.x + light.radius - 2, y: light.y - 9, w: coreLen, h: 18 }
          : { x: light.x - light.radius - coreLen + 2, y: light.y - 9, w: coreLen, h: 18 };

      if (rectsOverlap(pHit, orbRect) || rectsOverlap(pHit, beamRect)) {
        this.lightHits += 1;
        this.applySusDamage(5, 'LIGHT CONTACT', 'LIGHT');
        if (light.behavior === 'CRAWL_CHASER') {
          light.x = Math.max(light.homeX, light.x - 58);
        }
        return;
      }
    }

    for (const fl of this.fallingLights) {
      if (fl.delayTimer > 0) continue;
      const flRect: Rect = {
        x: fl.x - fl.radius + 2,
        y: fl.y - fl.radius + 2,
        w: (fl.radius - 2) * 2,
        h: (fl.radius - 2) * 2,
      };
      if (rectsOverlap(pHit, flRect)) {
        this.fallingHits += 1;
        this.applySusDamage(10, 'FALLING LIGHT', 'LIGHT');
        return;
      }
    }

    for (const pl of this.pathLights) {
      const plRect: Rect = {
        x: pl.x - pl.radius + 1,
        y: pl.y - pl.radius + 1,
        w: (pl.radius - 1) * 2,
        h: (pl.radius - 1) * 2,
      };
      if (rectsOverlap(pHit, plRect)) {
        this.lightHits += 1;
        const label = pl.kind === 'ORANGE' ? 'ORANGE LIGHT' : 'GREEN LIGHT';
        this.applySusDamage(5, label, 'LIGHT');
        return;
      }
    }
  }

  private applySusDamage(
    amount: number,
    source: string,
    soundType: 'LIGHT' | 'LASER' | 'ALIEN_LIGHT' | 'DOG',
    grantInvuln = true
  ): void {
    this.sus = Math.min(100, this.sus + amount);
    if (grantInvuln) {
      this.player.invulnTimer = INVULN_DURATION;
    }
    this.damageFlashTimer = 0.28;
    this.triggerShake(0.22, amount >= 10 ? 7 : 4);

    if (soundType === 'ALIEN_LIGHT') {
      soundEngine.playAlienLightHit();
    } else if (soundType === 'DOG') {
      soundEngine.playDogBark();
    } else if (soundType === 'LIGHT') {
      soundEngine.playLightHit();
    } else {
      soundEngine.playLaserHit();
    }

    this.addCallout(
      this.player.x + this.player.w / 2,
      this.player.y - 12,
      `+${amount}% SUS · ${source}`,
      amount >= 10 ? '#F87171' : '#FBBF24'
    );
    this.spawnBurst(
      this.player.x + this.player.w / 2,
      this.player.y + this.player.h / 2,
      amount >= 10 ? '#EF4444' : '#F8FAFC',
      14
    );

    if (this.sus >= 100) {
      this.triggerEndgame('SUS_MAX');
    }
  }

  private triggerEndgame(reason: EndgameReason): void {
    this.status = 'ENDGAME';
    this.endgameReason = reason;
    this.damageFlashTimer = 0.55;
    this.triggerShake(0.42, 11);
    soundEngine.playEndgame();
    this.spawnBurst(
      this.player.x + this.player.w / 2,
      this.player.y + this.player.h / 2,
      '#EF4444',
      34
    );
  }

  private triggerShake(duration: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private addCallout(x: number, y: number, text: string, color: string): void {
    this.callouts.push({
      id: this.calloutIdCounter++,
      x: Math.max(96, Math.min(this.getWorldWidth() - 96, x)),
      y,
      text,
      color,
      life: 1.45,
      maxLife: 1.45,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: 2 + Math.random() * 3.5,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private updateCallouts(dt: number): void {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.y -= 28 * dt;
      c.life -= dt;
      if (c.life <= 0) {
        this.callouts.splice(i, 1);
      }
    }
  }

  private getCameraTargets(): { x: number; y: number } {
    const worldW = this.getWorldWidth();
    const worldH = this.getWorldHeight();
    const { viewW, viewH } = getFollowViewDimensions(worldW, worldH, this.viewportAspect);
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    const leadX = this.levelId === 25 || this.levelId === 26 ? 0.38 : 0.5;
    const maxCamX = Math.max(0, worldW - viewW);
    const maxCamY = Math.max(0, worldH - viewH);
    const targetX = Math.max(0, Math.min(maxCamX, pCx - viewW * leadX));
    const targetY = Math.max(0, Math.min(maxCamY, pCy - viewH * 0.54));
    return { x: targetX, y: targetY };
  }

  private snapCameraToPlayer(): void {
    const target = this.getCameraTargets();
    this.cameraX = target.x;
    this.cameraY = target.y;
  }

  private updateCamera(dt: number): void {
    const target = this.getCameraTargets();
    const lerp = Math.min(1, dt * 7.5);
    this.cameraX += (target.x - this.cameraX) * lerp;
    this.cameraY += (target.y - this.cameraY) * lerp;
  }
}
