import { drawAnimatedCharacterSprite } from './characterSprite';
import { Level21Engine } from './engine';
import {
  ARCH_NICHES,
  END_GOAL_RECT,
  getFollowViewDimensions,
  START_BANNER_RECT,
  WALL_THICKNESS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './levelData';
import {
  L22_ARCH_NICHES,
  L22_END_GOAL_RECT,
  L22_FALLING_COLUMNS,
  L22_GREEN_PATH,
  L22_ORANGE_PATH,
  L22_START_BANNER_RECT,
  L22_WORLD_HEIGHT,
  L22_WORLD_WIDTH,
} from './level22Data';
import {
  L23_ARCH_NICHES,
  L23_END_GOAL_RECT,
  L23_SKULL_TRAP_POS,
  L23_START_BANNER_RECT,
  L23_WORLD_HEIGHT,
  L23_WORLD_WIDTH,
} from './level23Data';
import {
  L24_BLDG_LEFT,
  L24_BLDG_RIGHT,
  L24_END_GOAL_RECT,
  L24_START_BANNER_RECT,
  L24_WORLD_HEIGHT,
  L24_WORLD_WIDTH,
} from './level24Data';
import {
  L25_END_GOAL_RECT,
  L25_GROUND_Y,
  L25_OAR_RECT,
  L25_OCEAN_END_X,
  L25_OCEAN_START_X,
  L25_START_BANNER_RECT,
  L25_WORLD_HEIGHT,
  L25_WORLD_WIDTH,
} from './level25Data';
import {
  L26_BLOCKING_DOG_POS,
  L26_BUILDING_DOOR_RECT,
  L26_END_GOAL_RECT,
  L26_GROUND_Y,
  L26_ROOFTOP_Y,
  L26_SECOND_FLOOR_Y,
  L26_START_BANNER_RECT,
  L26_WORLD_HEIGHT,
  L26_WORLD_WIDTH,
} from './level26Data';
import {
  FallingLight,
  HideBarSet,
  Ladder,
  LaserBeam,
  LevelId,
  MallHideObject,
  MallVase,
  MovingPlatform,
  PassingWindow,
  PathLight,
  PathPoint,
  PatrolLight,
  Platform,
  Player,
  Rect,
  RescueHideSpot,
  Slope,
  TownGuard,
  TownHideSpot,
  TownHoverLight,
  TownSearchlight,
  WindowGuard,
} from './types';

export type CameraMode = 'FOLLOW' | 'OVERVIEW';

export function renderGame(
  ctx: CanvasRenderingContext2D,
  engine: Level21Engine,
  cameraMode: CameraMode
): void {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const worldW = engine.getWorldWidth();
  const worldH = engine.getWorldHeight();

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#050B1A';
  ctx.fillRect(0, 0, cw, ch);

  ctx.save();

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  if (cameraMode === 'OVERVIEW') {
    scale = Math.min(cw / worldW, ch / worldH);
    offsetX = (cw - worldW * scale) / 2;
    offsetY = (ch - worldH * scale) / 2;
  } else {
    const { viewW, viewH } = getFollowViewDimensions(worldW, worldH, cw / ch);
    scale = Math.min(cw / viewW, ch / viewH);
    offsetX = (cw - viewW * scale) / 2 - engine.cameraX * scale;
    offsetY = (ch - viewH * scale) / 2 - engine.cameraY * scale;
  }

  if (engine.shakeTimer > 0) {
    const mag = engine.shakeIntensity * (engine.shakeTimer / 0.35);
    offsetX += (Math.random() - 0.5) * mag * 2 * scale;
    offsetY += (Math.random() - 0.5) * mag * 2 * scale;
  }

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  if (engine.levelId === 26) {
    renderLevel26World(ctx, engine);
  } else if (engine.levelId === 25) {
    renderLevel25World(ctx, engine);
  } else if (engine.levelId === 24) {
    renderLevel24World(ctx, engine);
  } else {
    // 1. Industrial arcade cabinet interior background
    drawBackdrop(ctx, engine.levelId, worldW, worldH, engine.worldTime);

    // 2. Level-specific guide markings & patrol dotted rails
    if (engine.levelId === 21) {
      drawFlowArrows(ctx, engine.hiddenLadderRevealed);
    } else if (engine.levelId === 22) {
      drawLevel22TrackGuides(ctx, engine.worldTime);
    } else {
      drawLevel23Guides(ctx, engine.lights, engine.worldTime);
    }

    // 3. START & END markers
    const startRect =
      engine.levelId === 21
        ? START_BANNER_RECT
        : engine.levelId === 22
          ? L22_START_BANNER_RECT
          : L23_START_BANNER_RECT;
    const endRect =
      engine.levelId === 21
        ? END_GOAL_RECT
        : engine.levelId === 22
          ? L22_END_GOAL_RECT
          : L23_END_GOAL_RECT;

    drawStartBanner(ctx, startRect, engine.worldTime);
    drawEndPortal(ctx, endRect, engine.worldTime);

    // 4. Static platforms, dark terrain blocks & slopes
    for (const slope of engine.slopes) {
      drawSlope(ctx, slope);
    }
    for (const plat of engine.platforms) {
      drawPlatform(ctx, plat, engine.levelId, engine.hiddenLadderRevealed, engine.worldTime);
    }

    // 5. Moving platforms (horizontal & vertical)
    for (const mp of engine.movingPlatforms) {
      drawMovingPlatform(ctx, mp, engine.worldTime);
    }

    // 6. Ladders (Level 21)
    for (const ladder of engine.ladders) {
      drawLadder(ctx, ladder, engine.worldTime);
    }

    // 7. Hideable bar sets (Level 21)
    for (const set of engine.hideBarSets) {
      drawHideBarSetBack(ctx, set, engine.hoveredBarId, engine.worldTime);
    }

    if (engine.player.hidingSetId) {
      drawPlayer(ctx, engine.player, engine.worldTime, true);
    }

    for (const set of engine.hideBarSets) {
      drawHideBarSetFront(ctx, set, engine.hoveredBarId, engine.worldTime);
    }

    if (!engine.player.hidingSetId) {
      drawPlayer(ctx, engine.player, engine.worldTime, false);
    }

    // 8. Lasers (horizontal & vertical)
    for (const laser of engine.lasers) {
      drawLaser(ctx, laser, engine.worldTime);
    }

    // 9. Patrolling & Chaser Lights
    for (const light of engine.lights) {
      if (light.active) {
        drawLightOrb(ctx, light, engine.worldTime);
      }
    }

    // 10. Level 21 Hideable Bar Set Rush Lights
    for (const set of engine.hideBarSets) {
      drawHideSetRushLights(ctx, set, engine.worldTime);
    }

    // 11. Level 22 Falling Lights & Orange/Green Stair Lights
    if (engine.levelId === 22) {
      for (const fl of engine.fallingLights) {
        drawFallingLight(ctx, fl, engine.worldTime);
      }
      for (const pl of engine.pathLights) {
        drawPathLight(ctx, pl, engine.worldTime);
      }
    }
  }

  // Particles & Floating Callouts (shared across all levels)
  for (const pt of engine.particles) {
    const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  for (const c of engine.callouts) {
    const alpha = Math.max(0, Math.min(1, c.life / (c.maxLife * 0.45)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(c.text).width;
    ctx.fillStyle = 'rgba(6, 13, 31, 0.88)';
    ctx.fillRect(c.x - textW / 2 - 7, c.y - 13, textW + 14, 19);
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(c.x - textW / 2 - 7, c.y - 13, textW + 14, 19);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
    ctx.restore();
  }

  ctx.restore();

  if (engine.damageFlashTimer > 0) {
    ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.32, engine.damageFlashTimer * 0.9)})`;
    ctx.fillRect(0, 0, cw, ch);
  }
  if (engine.revealFlashTimer > 0) {
    ctx.fillStyle = `rgba(251, 191, 36, ${Math.min(0.18, engine.revealFlashTimer * 0.35)})`;
    ctx.fillRect(0, 0, cw, ch);
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  for (let y = 0; y < ch; y += 4) {
    ctx.fillRect(0, y, cw, 1);
  }
}

function renderLevel24World(ctx: CanvasRenderingContext2D, engine: Level21Engine): void {
  const time = engine.worldTime;

  // 1. Night twilight sky & distant mall lights outside the building facade
  const skyGrad = ctx.createLinearGradient(0, 0, 0, L24_WORLD_HEIGHT);
  skyGrad.addColorStop(0, '#070E20');
  skyGrad.addColorStop(0.5, '#0D1730');
  skyGrad.addColorStop(1, '#111827');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, L24_WORLD_WIDTH, L24_WORLD_HEIGHT);

  // Subtle city glow windows in the distant left/right background
  ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
  for (let y = 180; y < L24_WORLD_HEIGHT - 120; y += 90) {
    ctx.fillRect(22, y, 42, 26);
    ctx.fillRect(728, y + 32, 46, 28);
  }

  // 2. Concrete Mall Back Exterior Building Facade
  const bldgW = L24_BLDG_RIGHT - L24_BLDG_LEFT;
  const wallGrad = ctx.createLinearGradient(L24_BLDG_LEFT, 0, L24_BLDG_RIGHT, 0);
  wallGrad.addColorStop(0, '#27303F');
  wallGrad.addColorStop(0.5, '#334155');
  wallGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(L24_BLDG_LEFT, 24, bldgW, L24_WORLD_HEIGHT - 84);

  // Concrete horizontal seams & vertical side trim columns
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 1.5;
  for (let y = 80; y < L24_WORLD_HEIGHT - 60; y += 72) {
    ctx.beginPath();
    ctx.moveTo(L24_BLDG_LEFT, y);
    ctx.lineTo(L24_BLDG_RIGHT, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(L24_BLDG_LEFT, 24, 10, L24_WORLD_HEIGHT - 84);
  ctx.fillRect(L24_BLDG_RIGHT - 10, 24, 10, L24_WORLD_HEIGHT - 84);

  // 3. Large Two-Story Glass Mall Atrium (Left side, #6 & #7)
  const atriumX = 122;
  const atriumY = 344;
  const atriumW = 192;
  const atriumH = 352;
  const atriumGrad = ctx.createLinearGradient(atriumX, atriumY, atriumX, atriumY + atriumH);
  atriumGrad.addColorStop(0, '#451A03');
  atriumGrad.addColorStop(0.5, '#78350F');
  atriumGrad.addColorStop(1, '#451A03');
  ctx.fillStyle = atriumGrad;
  ctx.fillRect(atriumX, atriumY, atriumW, atriumH);

  // Atrium interior escalator/railing silhouettes & grid mullions
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(atriumX + 20, atriumY + 135);
  ctx.lineTo(atriumX + atriumW - 20, atriumY + 38);
  ctx.moveTo(atriumX + 20, atriumY + 320);
  ctx.lineTo(atriumX + atriumW - 20, atriumY + 210);
  ctx.stroke();

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.strokeRect(atriumX, atriumY, atriumW, atriumH);
  // Floor divider between Upper (#6) and Lower (#7) Atrium
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(atriumX, 498, atriumW, 10);
  // Vertical window mullions
  ctx.lineWidth = 2;
  for (let mx = atriumX + 48; mx < atriumX + atriumW; mx += 48) {
    ctx.beginPath();
    ctx.moveTo(mx, atriumY);
    ctx.lineTo(mx, atriumY + atriumH);
    ctx.stroke();
  }

  // 4. Recessed Window Frames for Section #8 Pairs (2 pairs of windows)
  const pairWindows = [
    { x: 494, y: 740 },
    { x: 580, y: 740 },
    { x: 494, y: 812 },
    { x: 580, y: 812 },
  ];
  for (const w of pairWindows) {
    drawMallWindowFrame(ctx, w.x, w.y, 44, 64, false);
  }

  // Arcade starting window frame (top-right)
  drawMallWindowFrame(ctx, 594, 84, 52, 66, true);

  // 5. Passing-Light Windows (#2)
  for (const pw of engine.passingWindows) {
    drawPassingWindow(ctx, pw, time);
  }

  // 6. Window Guards (#3, #4, #5, #7, #8)
  for (const wg of engine.windowGuards) {
    drawMallWindowFrame(ctx, wg.x, wg.y, wg.w, wg.h, false);
    drawSecurityGuard(ctx, wg.x + wg.w / 2, wg.y + wg.h, wg.lookDir, wg.coneLength, false);
  }

  // 7. Galvanized Industrial Exhaust Ducts (decorative pipe elbows connecting ledges)
  drawExhaustPipe(ctx, 104, 248, 528, 298);
  drawExhaustPipe(ctx, 360, 956, 676, 956);

  // 8. Balcony Railing (#9)
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(104, 1054);
  ctx.lineTo(472, 1054);
  ctx.stroke();
  for (let rx = 114; rx <= 472; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, 1054);
    ctx.lineTo(rx, 1086);
    ctx.stroke();
  }

  // 9. Exterior Stairs & Platforms
  for (const slope of engine.slopes) {
    drawMallSlope(ctx, slope);
  }
  for (const plat of engine.platforms) {
    drawMallPlatform(ctx, plat, time);
  }

  // 10. Wall Rungs & Atrium Ladder
  for (const lad of engine.ladders) {
    drawMallLadder(ctx, lad);
  }

  // 11. START & END Banners
  drawStartBanner(ctx, L24_START_BANNER_RECT, time);
  drawEndPortal(ctx, L24_END_GOAL_RECT, time);

  // 12. Hiding Crates, Bin (#9) & Ground Box (#10)
  for (const obj of engine.mallHideObjects) {
    drawMallHideObject(ctx, obj, engine.hoveredBarId === obj.id, engine.mallChaseGuard?.phase === 'CHASING');
  }

  // 13. Flower Vases & Distraction Cases
  for (const v of engine.mallVases) {
    drawMallVase(ctx, v, engine.hoveredBarId === v.id, time);
  }

  // 14. Atrium Guards, Balcony Guard, Chase Guard, and Ground Guard
  if (engine.mallDoorGuard) {
    const dg = engine.mallDoorGuard;
    drawSecurityGuard(ctx, dg.x, dg.y + 52, dg.lookDir, 130, dg.state === 'WATCHING');
    if (dg.state !== 'WATCHING') {
      ctx.save();
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34D399';
      ctx.fillText(`DISTRACTED ${dg.distractTimer.toFixed(1)}s`, dg.x, dg.y - 10);
      ctx.restore();
    }
  }

  if (engine.mallSecondGuard) {
    const sg = engine.mallSecondGuard;
    drawSecurityGuard(ctx, sg.x + sg.w / 2, sg.y + sg.h, sg.lookDir, sg.coneLength, sg.lookDir === 1);
  }

  if (engine.mallBalconyGuard && engine.mallChaseGuard?.phase === 'IDLE') {
    const bg = engine.mallBalconyGuard;
    drawSecurityGuard(ctx, bg.x, bg.y + 52, bg.lookDir, 145, bg.state === 'WATCHING');
  }

  if (engine.mallChaseGuard && engine.mallChaseGuard.active) {
    const cg = engine.mallChaseGuard;
    drawSecurityGuard(ctx, cg.x, cg.y + 52, cg.lookDir, 135, cg.phase === 'CHASING');
  }

  if (engine.mallGroundGuard) {
    const gg = engine.mallGroundGuard;
    drawSecurityGuard(ctx, gg.x + gg.w / 2, gg.y + gg.h, gg.lookDir, gg.coneLength, true);
  }

  // 15. Player (if hidden behind crate/bin/box, show subtle dimmed silhouette)
  drawPlayer(ctx, engine.player, time, Boolean(engine.player.hidingMallObjectId));
}

function drawMallWindowFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  warmLit: boolean
): void {
  ctx.save();
  ctx.fillStyle = warmLit ? '#78350F' : '#1E293B';
  ctx.fillRect(x, y, w, h);
  if (warmLit) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
  }
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawPassingWindow(ctx: CanvasRenderingContext2D, pw: PassingWindow, time: number): void {
  ctx.save();
  if (pw.state === 'ON') {
    // Warm golden light beam spilling outward
    const beamGrad = ctx.createLinearGradient(pw.x, pw.y, pw.x, pw.y + pw.h + 28);
    beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    beamGrad.addColorStop(0.65, 'rgba(251, 191, 36, 0.38)');
    beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(pw.x - 4, pw.y, pw.w + 8, pw.h + 28);

    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(pw.x + 3, pw.y + 3, pw.w - 6, pw.h - 6);
  } else if (pw.state === 'WARN') {
    const flicker = 0.35 + Math.sin(time * 28) * 0.25;
    ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
    ctx.fillRect(pw.x + 3, pw.y + 3, pw.w - 6, pw.h - 6);
  } else {
    ctx.fillStyle = '#334155';
    ctx.fillRect(pw.x + 3, pw.y + 3, pw.w - 6, pw.h - 6);
  }

  // Diagonal glass reflection lines (matching blueprint)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pw.x + 12, pw.y + pw.h - 10);
  ctx.lineTo(pw.x + 24, pw.y + 10);
  ctx.moveTo(pw.x + 22, pw.y + pw.h - 10);
  ctx.lineTo(pw.x + 34, pw.y + 10);
  ctx.stroke();

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.strokeRect(pw.x, pw.y, pw.w, pw.h);
  ctx.restore();
}

function drawSecurityGuard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  dir: 1 | -1,
  coneLength: number,
  isEndgameDanger: boolean
): void {
  ctx.save();

  // Flashlight sight cone
  const handX = cx + dir * 10;
  const handY = bottomY - 26;
  const coneEndX = handX + dir * coneLength;
  const coneGrad = ctx.createLinearGradient(handX, handY, coneEndX, handY);
  if (isEndgameDanger) {
    coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    coneGrad.addColorStop(0.55, 'rgba(248, 113, 113, 0.36)');
    coneGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  } else {
    coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
    coneGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.28)');
    coneGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  }

  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(handX, handY - 4);
  ctx.lineTo(coneEndX, handY - 24);
  ctx.lineTo(coneEndX, handY + 26);
  ctx.lineTo(handX, handY + 4);
  ctx.closePath();
  ctx.fill();

  // Guard silhouette (dark security uniform + peaked cap)
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(cx - 5, bottomY - 18, 4, 18);
  ctx.fillRect(cx + 1, bottomY - 18, 4, 18);

  ctx.fillStyle = isEndgameDanger ? '#991B1B' : '#1E293B';
  ctx.fillRect(cx - 7, bottomY - 36, 14, 19);

  // Flashlight arm
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx + dir * 2, bottomY - 29, dir * 10, 4);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(handX, handY - 2, dir * 3, 4);

  // Head + Cap
  ctx.fillStyle = '#E2A878';
  ctx.beginPath();
  ctx.arc(cx, bottomY - 42, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(cx - 7, bottomY - 49, 14, 5);
  ctx.fillRect(cx + dir * 2, bottomY - 46, dir * 7, 2.5);

  ctx.restore();
}

function drawExhaustPipe(
  ctx: CanvasRenderingContext2D,
  _x1: number,
  _y1: number,
  _x2: number,
  _y2: number
): void {
  // Subtle galvanized metal bracket detail along the building edge
  ctx.save();
  ctx.fillStyle = '#475569';
  ctx.fillRect(L24_BLDG_RIGHT - 16, 560, 12, 110);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(L24_BLDG_RIGHT - 14, 560, 4, 110);
  ctx.restore();
}

function drawMallPlatform(ctx: CanvasRenderingContext2D, plat: Platform, time: number): void {
  ctx.save();
  if (plat.isWall) {
    ctx.fillStyle = 'rgba(7, 14, 32, 0.25)';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.restore();
    return;
  }

  if (plat.kind === 'AC') {
    // Outdoor AC condenser unit with fan grille
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

    const cx = plat.x + 22;
    const cy = plat.y + plat.h / 2;
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();

    // Spinning fan blades
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11);
      ctx.stroke();
    }

    // Vent slats
    ctx.fillStyle = '#64748B';
    for (let vy = plat.y + 7; vy < plat.y + plat.h - 6; vy += 6) {
      ctx.fillRect(plat.x + 42, vy, 22, 2.5);
    }
    ctx.restore();
    return;
  }

  if (plat.kind === 'SUNSHADE') {
    // Striped red & cream mall awning
    const stripes = 6;
    const sw = plat.w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#F8FAFC';
      ctx.fillRect(plat.x + i * sw, plat.y, sw + 0.5, plat.h);
    }
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    ctx.restore();
    return;
  }

  if (plat.kind === 'PLANTER') {
    ctx.fillStyle = '#78350F';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(plat.x, plat.y, plat.w, 3);
    ctx.restore();
    return;
  }

  if (plat.kind === 'DUCT') {
    ctx.fillStyle = '#64748B';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(plat.x, plat.y, plat.w, 3);
    ctx.restore();
    return;
  }

  // Concrete ledge / balcony / ground floor
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
  ctx.fillStyle = '#475569';
  ctx.fillRect(plat.x, plat.y, plat.w, 3);
  ctx.restore();
}

function drawMallSlope(ctx: CanvasRenderingContext2D, slope: Slope): void {
  ctx.save();
  if (slope.kind === 'STAIR') {
    // Draw clean stepped stair treads along the angled stringer
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const sx0 = slope.x1 + (slope.x2 - slope.x1) * t0;
      const sx1 = slope.x1 + (slope.x2 - slope.x1) * t1;
      const sy = slope.y1 + (slope.y2 - slope.y1) * ((t0 + t1) / 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(Math.min(sx0, sx1), sy, Math.abs(sx1 - sx0) + 2, 8);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(Math.min(sx0, sx1), sy, Math.abs(sx1 - sx0) + 2, 2);
    }

    // Stair stringer & handrail
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(slope.x1, slope.y1 + 6);
    ctx.lineTo(slope.x2, slope.y2 + 6);
    ctx.stroke();

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(slope.x1, slope.y1 - 24);
    ctx.lineTo(slope.x2, slope.y2 - 24);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(slope.x1, slope.y1 + 5);
    ctx.lineTo(slope.x2, slope.y2 + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMallLadder(ctx: CanvasRenderingContext2D, lad: Ladder): void {
  ctx.save();
  if (lad.kind === 'RUNGS') {
    // Wall-mounted iron rungs
    ctx.fillStyle = '#94A3B8';
    for (let ry = lad.y + 8; ry < lad.y + lad.h - 4; ry += 18) {
      ctx.fillRect(lad.x + 4, ry, lad.w - 8, 4);
      ctx.fillStyle = '#475569';
      ctx.fillRect(lad.x + 2, ry - 1, 3, 6);
      ctx.fillRect(lad.x + lad.w - 5, ry - 1, 3, 6);
      ctx.fillStyle = '#94A3B8';
    }
  } else {
    // Steel atrium ladder
    ctx.fillStyle = '#475569';
    ctx.fillRect(lad.x + 2, lad.y, 4, lad.h);
    ctx.fillRect(lad.x + lad.w - 6, lad.y, 4, lad.h);
    ctx.fillStyle = '#CBD5E1';
    for (let ry = lad.y + 10; ry < lad.y + lad.h - 6; ry += 18) {
      ctx.fillRect(lad.x + 6, ry, lad.w - 12, 4);
    }
  }
  ctx.restore();
}

function drawMallVase(
  ctx: CanvasRenderingContext2D,
  v: MallVase,
  isHovered: boolean,
  time: number
): void {
  if (v.broken) return;

  ctx.save();
  const isDistract = v.role !== 'HAZARD';

  if (isDistract) {
    const pulse = 0.65 + Math.sin(time * 6) * 0.3;
    ctx.strokeStyle = isHovered ? '#FDE047' : `rgba(251, 191, 36, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(v.x - 4, v.y - 4, v.w + 8, v.h + 8);

    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.fillText('TAP', v.x + v.w / 2, v.y - 8);
  }

  // Terracotta pot + green plant
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.moveTo(v.x + 2, v.y + 7);
  ctx.lineTo(v.x + v.w - 2, v.y + 7);
  ctx.lineTo(v.x + v.w - 5, v.y + v.h);
  ctx.lineTo(v.x + 5, v.y + v.h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(v.x + v.w / 2, v.y + 5, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMallHideObject(
  ctx: CanvasRenderingContext2D,
  obj: MallHideObject,
  isHovered: boolean,
  chaseActive: boolean
): void {
  ctx.save();
  const isWrong = obj.wrongFlashTimer > 0;

  if (obj.kind === 'BIN') {
    // Recycling bin
    ctx.fillStyle = isWrong ? '#7F1D1D' : '#334155';
    ctx.fillRect(obj.x, obj.y + 8, obj.w, obj.h - 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(obj.x - 2, obj.y, obj.w + 4, 8);
    ctx.strokeStyle = isHovered ? '#FDE047' : '#94A3B8';
    ctx.lineWidth = isHovered ? 2.5 : 1.5;
    ctx.strokeRect(obj.x, obj.y + 8, obj.w, obj.h - 8);
  } else {
    // Wooden cargo crates / ground floor box
    ctx.fillStyle = isWrong ? '#7F1D1D' : '#92400E';
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
    ctx.strokeStyle = isHovered ? '#FDE047' : '#D97706';
    ctx.lineWidth = isHovered ? 2.5 : 1.8;
    ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);

    ctx.beginPath();
    ctx.moveTo(obj.x + 4, obj.y + 4);
    ctx.lineTo(obj.x + obj.w - 4, obj.y + obj.h - 4);
    ctx.moveTo(obj.x + obj.w - 4, obj.y + 4);
    ctx.lineTo(obj.x + 4, obj.y + obj.h - 4);
    ctx.stroke();
  }

  if (chaseActive && obj.index < 3) {
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(obj.index + 1), obj.x + obj.w / 2, obj.y - 6);
  }

  if (obj.kind === 'GROUND_BOX') {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE [E]', obj.x + obj.w / 2, obj.y - 6);
  }

  ctx.restore();
}

function renderLevel25World(ctx: CanvasRenderingContext2D, engine: Level21Engine): void {
  const time = engine.worldTime;

  // 1. 3 AM Night sky & crescent moon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, L25_WORLD_HEIGHT);
  skyGrad.addColorStop(0, '#040814');
  skyGrad.addColorStop(0.6, '#0B1328');
  skyGrad.addColorStop(1, '#111827');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, L25_WORLD_WIDTH, L25_WORLD_HEIGHT);

  // Stars & glowing horizon moon
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  for (let x = 40; x < L25_WORLD_WIDTH; x += 95) {
    const sy = 36 + ((x * 37) % 160);
    ctx.fillRect(x, sy, 2, 2);
    ctx.fillRect(x + 42, sy + 28, 1.5, 1.5);
  }
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(3080, 96, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#060D20';
  ctx.beginPath();
  ctx.arc(3090, 90, 21, 0, Math.PI * 2);
  ctx.fill();

  // Utility power poles & draped wires across the street
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
  ctx.lineWidth = 2;
  const poles = [1480, 1740, 2000, 2240];
  for (let i = 0; i < poles.length; i++) {
    const px = poles[i];
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(px - 3, 275, 6, L25_GROUND_Y - 275);
    ctx.fillRect(px - 16, 286, 32, 4);
    if (i < poles.length - 1) {
      const nx = poles[i + 1];
      ctx.beginPath();
      ctx.moveTo(px, 288);
      ctx.quadraticCurveTo((px + nx) / 2, 328, nx, 288);
      ctx.stroke();
    }
  }

  // 2. Town Buildings Backdrop (left to right)
  // Mall exterior (#1)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 220, 172, L25_GROUND_Y - 220);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 220, 172, L25_GROUND_Y - 220);
  for (let wy = 246; wy < 430; wy += 46) {
    for (let wx = 18; wx < 150; wx += 44) {
      ctx.fillStyle = (wx + wy) % 3 === 0 ? '#38BDF8' : '#1E3A5F';
      ctx.fillRect(wx, wy, 28, 30);
    }
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(54, 444, 68, 22);
  ctx.strokeStyle = '#F59E0B';
  ctx.strokeRect(54, 444, 68, 22);
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MALL', 88, 459);

  // Guard tower (#2)
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(234, L25_GROUND_Y);
  ctx.lineTo(246, 305);
  ctx.lineTo(266, 305);
  ctx.lineTo(278, L25_GROUND_Y);
  ctx.moveTo(238, 450);
  ctx.lineTo(270, 380);
  ctx.moveTo(274, 450);
  ctx.lineTo(242, 380);
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillRect(236, 266, 40, 40);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(244, 276, 24, 14);

  // Mall guard booth & perimeter chain-link fence (#3)
  ctx.fillStyle = '#334155';
  ctx.fillRect(496, 466, 48, 74);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(504, 478, 32, 24);
  drawTownChainFence(ctx, 174, 594, 434, L25_GROUND_Y);

  // House A (#4)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(648, 336, 258, L25_GROUND_Y - 336);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.strokeRect(648, 336, 258, L25_GROUND_Y - 336);
  // Rooftop plants
  ctx.fillStyle = '#15803D';
  for (let gx = 668; gx < 790; gx += 24) {
    ctx.beginPath();
    ctx.arc(gx, 330, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // House A windows
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(694, 444, 48, 56);
  ctx.fillRect(792, 444, 48, 56);
  ctx.fillRect(730, 356, 54, 42);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.fillRect(734, 360, 46, 34);

  // Tree behind House B & House B (#5)
  ctx.fillStyle = '#14532D';
  ctx.beginPath();
  ctx.arc(1182, 270, 48, 0, Math.PI * 2);
  ctx.arc(1148, 286, 34, 0, Math.PI * 2);
  ctx.arc(1218, 286, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1F2937';
  ctx.fillRect(1034, 332, 316, L25_GROUND_Y - 332);
  ctx.strokeStyle = '#475569';
  ctx.strokeRect(1034, 332, 316, L25_GROUND_Y - 332);
  // Ground & upper decorative windows (one of upper two has passing light)
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(1078, 452, 46, 52);
  ctx.fillRect(1174, 452, 46, 52);
  ctx.fillRect(1104, 350, 56, 46);
  ctx.fillRect(1212, 350, 56, 46);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(1104, 350, 56, 46);
  ctx.strokeRect(1212, 350, 56, 46);

  // GARAGE building (#6)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(1556, 344, 294, L25_GROUND_Y - 344);
  ctx.strokeStyle = '#475569';
  ctx.strokeRect(1556, 344, 294, L25_GROUND_Y - 344);
  // Garage shutter & sign
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(1576, 424, 152, 116);
  ctx.strokeStyle = '#334155';
  for (let sy = 440; sy < 536; sy += 14) {
    ctx.beginPath();
    ctx.moveTo(1578, sy);
    ctx.lineTo(1726, sy);
    ctx.stroke();
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(1594, 434, 116, 26);
  ctx.strokeStyle = '#94A3B8';
  ctx.strokeRect(1594, 434, 116, 26);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText('GARAGE', 1652, 452);

  // Fenced Lot behind Dog & Guard (#7)
  drawTownChainFence(ctx, 1950, 2305, 428, L25_GROUND_Y);

  // Dockside Warehouse (#8)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(2320, 278, 362, L25_GROUND_Y - 278);
  ctx.strokeStyle = '#475569';
  ctx.strokeRect(2320, 278, 362, L25_GROUND_Y - 278);
  // Upper office windows
  ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
  ctx.fillRect(2470, 304, 46, 34);
  ctx.fillStyle = '#334155';
  ctx.fillRect(2530, 304, 46, 34);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
  ctx.fillRect(2376, 358, 52, 42);

  // Ocean Bay & Lighthouse Island (#9)
  const waterGrad = ctx.createLinearGradient(0, L25_GROUND_Y, 0, L25_WORLD_HEIGHT);
  waterGrad.addColorStop(0, '#0284C7');
  waterGrad.addColorStop(1, '#075985');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(L25_OCEAN_START_X, L25_GROUND_Y + 4, L25_OCEAN_END_X - L25_OCEAN_START_X, L25_WORLD_HEIGHT - L25_GROUND_Y);
  // Animated ocean waves
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.lineWidth = 2;
  for (let wx = L25_OCEAN_START_X + 12; wx < L25_OCEAN_END_X - 24; wx += 48) {
    const wy = L25_GROUND_Y + 14 + Math.sin(time * 2.5 + wx * 0.04) * 3;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 14, wy - 5, wx + 28, wy);
    ctx.stroke();
  }

  // Reef rocks & Small Beacon Lighthouse in center of ocean
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(2880, L25_GROUND_Y + 8);
  ctx.lineTo(2915, 508);
  ctx.lineTo(2988, 504);
  ctx.lineTo(3030, L25_GROUND_Y + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(2946, 434, 32, 74);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(2946, 454, 32, 14);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(2950, 416, 24, 18);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(2954, 420, 16, 10);

  // Main Far-Right Lighthouse (#9 END)
  ctx.fillStyle = '#F1F5F9';
  ctx.beginPath();
  ctx.moveTo(3296, L25_GROUND_Y);
  ctx.lineTo(3310, 338);
  ctx.lineTo(3348, 338);
  ctx.lineTo(3362, L25_GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(3304, 430, 50, 26);
  ctx.fillRect(3308, 372, 42, 24);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(3304, 304, 50, 34);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(3314, 312, 30, 18);
  ctx.beginPath();
  ctx.moveTo(3300, 304);
  ctx.lineTo(3329, 280);
  ctx.lineTo(3358, 304);
  ctx.closePath();
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // 3. Street ground, balconies, walls & platforms
  for (const plat of engine.platforms) {
    if (plat.id === 'l25-wall-top' || plat.id === 'l25-wall-left' || plat.id === 'l25-wall-right' || plat.id === 'l25-garage-roof-rail') {
      continue;
    }
    if (plat.isTerrain) {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#334155';
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
    } else if (plat.id === 'l25-fence-wall' || plat.id === 'l25-garage-right-wall') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    } else if (plat.id === 'l25-fallen-pole') {
      // Drawn smoothly by townPole renderer below
      continue;
    } else if (plat.id === 'l25-pushed-boxes-step') {
      drawCrateBlock(ctx, plat.x, plat.y, plat.w, plat.h, '#B45309');
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);
      if (plat.kind === 'BALCONY') {
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x, plat.y - 16, plat.w, 16);
      }
    }
  }

  // 4. Ladders & Garage Wall Rungs
  for (const lad of engine.ladders) {
    drawLadder(ctx, lad, time);
  }

  // 5. Utility Pole (#4)
  if (engine.townPole) {
    const tp = engine.townPole;
    ctx.save();
    ctx.translate(tp.x, tp.y);
    ctx.rotate(tp.angle);
    ctx.fillStyle = tp.state === 'UPRIGHT' && engine.hoveredBarId === 'l25-pole' ? '#FBBF24' : '#78350F';
    ctx.fillRect(-5, -tp.length, 10, tp.length);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, -tp.length, 10, tp.length);
    ctx.restore();
    if (tp.state === 'UPRIGHT') {
      ctx.fillStyle = '#FDE047';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TAP POLE [E]', tp.x, tp.y - tp.length - 8);
    }
  }

  // 6. Pushable Garage Boxes (#7)
  if (engine.townPushBoxes && engine.townPushBoxes.taps < 2) {
    const pb = engine.townPushBoxes;
    const shiftX = pb.taps === 1 ? 8 : 0;
    drawCrateBlock(
      ctx,
      pb.x + shiftX,
      pb.y,
      pb.w,
      pb.h,
      engine.hoveredBarId === 'l25-push-boxes' ? '#F59E0B' : '#92400E'
    );
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pb.taps === 0 ? '2x TAP [E]' : '1x MORE!', pb.x + pb.w / 2, pb.y - 8);
  }

  // 7. Garage Top & Dock Hide Spots (#6, #8)
  for (const spot of engine.townHideSpots) {
    drawTownHideSpot(ctx, spot, engine.hoveredBarId === spot.id, engine.player.hidingTownSpotId === spot.id);
  }

  // 8. Dog Food Red Spots (#7)
  for (const f of engine.townFoodSpots) {
    ctx.save();
    ctx.fillStyle = f.checked ? (f.hasFood ? '#10B981' : '#475569') : '#EF4444';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.checked ? 7 : 9 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (!f.checked) {
      ctx.fillStyle = '#FCA5A5';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SPOT', f.x, f.y - 14);
    }
    ctx.restore();
  }

  // 9. Boat Oar (#8)
  if (!engine.townHasOar) {
    const o = L25_OAR_RECT;
    const bob = Math.sin(time * 4) * 2;
    ctx.save();
    ctx.translate(o.x, o.y + bob);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, 12, 28, 4);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(24, 8, 12, 12);
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOAT OAR', 18, -4);
    ctx.restore();
  }

  // 10. Rowboat (#9)
  const boatDrawX = engine.player.inBoat ? engine.player.x - 16 : engine.townBoatX;
  const boatDrawY = L25_GROUND_Y + (engine.player.inBoat ? Math.sin(time * 3.5) * 2 : 0);
  ctx.save();
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.moveTo(boatDrawX, boatDrawY - 2);
  ctx.lineTo(boatDrawX + 54, boatDrawY - 2);
  ctx.lineTo(boatDrawX + 46, boatDrawY + 12);
  ctx.lineTo(boatDrawX + 8, boatDrawY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 11. Randomized Passing-light Window (#5)
  for (const pw of engine.passingWindows) {
    drawPassingWindow(ctx, pw, time);
  }

  // 12. START & END Markers
  drawStartBanner(ctx, L25_START_BANNER_RECT, time);
  drawEndPortal(ctx, L25_END_GOAL_RECT, time);

  // 13. Player (hidden behind spots cleanly when hiding)
  if (!engine.player.hidingTownSpotId) {
    drawPlayer(ctx, engine.player, time, false);
  }

  // 14. Stray Dog (#7)
  if (engine.townDog) {
    const dog = engine.townDog;
    ctx.save();
    ctx.translate(dog.x, dog.y);
    ctx.scale(dog.facing, 1);
    ctx.fillStyle = dog.fed ? '#64748B' : '#D97706';
    ctx.fillRect(-10, 6, 20, 12);
    ctx.fillRect(6, 0, 10, 10);
    ctx.fillRect(-9, 17, 4, 5);
    ctx.fillRect(5, 17, 4, 5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(12, 2, 2, 2);
    ctx.restore();
    if (dog.active && !dog.fed && dog.barkTimer < 0.5) {
      ctx.fillStyle = '#F87171';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WOOF!', dog.x, dog.y - 6);
    }
  }

  // 15. Patrolling Guards & Creepy Stalker
  for (const g of engine.townGuards) {
    drawTownGuard(ctx, g);
  }

  if (engine.townStalker) {
    const st = engine.townStalker;
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.fillStyle = '#312E81';
    ctx.fillRect(2, 12, 16, 26);
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(10, 7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(5, 5, 3, 2.5);
    ctx.fillRect(11, 5, 3, 2.5);
    ctx.restore();
  }

  // 16. Sweeping Searchlights (#2 & #9)
  for (const sl of engine.townSearchlights) {
    drawTownSearchlight(ctx, sl, time);
  }

  // 17. Hovering Mysterious Alien Lights (#8 & #9)
  for (const hl of engine.townHoverLights) {
    drawTownHoverLight(ctx, hl, time);
  }
}

function drawTownChainFence(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  topY: number,
  botY: number
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1;
  for (let x = x1; x <= x2; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + 12, botY);
    ctx.moveTo(x + 12, topY);
    ctx.lineTo(x, botY);
    ctx.stroke();
  }
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, topY);
  ctx.lineTo(x2, topY);
  ctx.stroke();
  ctx.restore();
}

function drawCrateBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#FCD34D';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
}

function drawTownHideSpot(
  ctx: CanvasRenderingContext2D,
  spot: TownHideSpot,
  hovered: boolean,
  isHiddenHere: boolean
): void {
  ctx.save();
  const flash = spot.wrongFlashTimer > 0;
  if (spot.kind === 'TIRES') {
    ctx.fillStyle = flash ? '#EF4444' : '#1E293B';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(spot.x + 2, spot.y + spot.h - 12 - i * 12, spot.w - 4, 10);
      ctx.strokeStyle = hovered ? '#FBBF24' : '#64748B';
      ctx.strokeRect(spot.x + 2, spot.y + spot.h - 12 - i * 12, spot.w - 4, 10);
    }
  } else if (spot.kind === 'OIL_DRUM') {
    ctx.fillStyle = flash ? '#EF4444' : '#0369A1';
    ctx.fillRect(spot.x + 3, spot.y + 4, spot.w - 6, spot.h - 4);
    ctx.strokeStyle = hovered ? '#FBBF24' : '#38BDF8';
    ctx.strokeRect(spot.x + 3, spot.y + 4, spot.w - 6, spot.h - 4);
  } else if (spot.kind === 'BIN') {
    ctx.fillStyle = flash ? '#EF4444' : '#15803D';
    ctx.fillRect(spot.x + 2, spot.y + 6, spot.w - 4, spot.h - 6);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(spot.x, spot.y, spot.w, 8);
  } else {
    drawCrateBlock(ctx, spot.x, spot.y, spot.w, spot.h, flash ? '#EF4444' : '#92400E');
  }

  if (hovered || isHiddenHere) {
    ctx.strokeStyle = isHiddenHere ? '#34D399' : '#FBBF24';
    ctx.lineWidth = 2;
    ctx.strokeRect(spot.x - 2, spot.y - 2, spot.w + 4, spot.h + 4);
  }

  ctx.fillStyle = isHiddenHere ? '#34D399' : 'rgba(253, 224, 71, 0.85)';
  ctx.font = '700 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const label = spot.zone === 'GARAGE_TOP' ? `[${spot.index + 1}] HIDE` : 'HIDE [E]';
  ctx.fillText(isHiddenHere ? 'HIDDEN' : label, spot.x + spot.w / 2, spot.y - 6);
  ctx.restore();
}

function drawTownGuard(ctx: CanvasRenderingContext2D, g: TownGuard): void {
  ctx.save();
  const cy = g.y + g.h * 0.45;
  const coneEndX = g.dir === 1 ? g.x + g.w * 0.5 + g.coneLength : g.x + g.w * 0.5 - g.coneLength;
  const grad = ctx.createLinearGradient(g.x + g.w * 0.5, cy, coneEndX, cy);
  grad.addColorStop(0, g.isEndgame ? 'rgba(239, 68, 68, 0.45)' : 'rgba(250, 204, 21, 0.40)');
  grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(g.x + g.w * 0.5, cy - 3);
  ctx.lineTo(coneEndX, cy - 20);
  ctx.lineTo(coneEndX, cy + 22);
  ctx.lineTo(g.x + g.w * 0.5, cy + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = g.isEndgame ? '#DC2626' : '#1D4ED8';
  ctx.fillRect(g.x + 2, g.y + 12, g.w - 4, g.h - 12);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(g.x + 1, g.y + 3, g.w - 2, 7);
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(g.x + g.w / 2, g.y + 9, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTownSearchlight(
  ctx: CanvasRenderingContext2D,
  sl: TownSearchlight,
  time: number
): void {
  const angle = sl.baseAngle + Math.sin(time * sl.sweepSpeed + sl.phaseOffset) * sl.sweepAmplitude;
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  const dy = sl.groundY - sl.originY;
  const hitX = sl.originX + (dirX / Math.max(0.2, dirY)) * dy;

  ctx.save();
  const grad = ctx.createLinearGradient(sl.originX, sl.originY, hitX, sl.groundY);
  grad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  grad.addColorStop(1, 'rgba(254, 240, 138, 0.12)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(sl.originX - 5, sl.originY);
  ctx.lineTo(hitX - sl.beamHalfWidth, sl.groundY);
  ctx.lineTo(hitX + sl.beamHalfWidth, sl.groundY);
  ctx.lineTo(sl.originX + 5, sl.originY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTownHoverLight(
  ctx: CanvasRenderingContext2D,
  hl: TownHoverLight,
  time: number
): void {
  ctx.save();
  const pulse = 1 + Math.sin(time * 7) * 0.14;
  const glow = ctx.createRadialGradient(hl.x, hl.y, 2, hl.x, hl.y, hl.radius * 2.4 * pulse);
  glow.addColorStop(0, 'rgba(244, 114, 182, 0.95)');
  glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(hl.x, hl.y, hl.radius * 2.4 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(hl.x, hl.y, hl.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Scanning cone underneath the alien light
  ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
  ctx.beginPath();
  ctx.moveTo(hl.x - 6, hl.y);
  ctx.lineTo(hl.x - 24, hl.y + 58);
  ctx.lineTo(hl.x + 24, hl.y + 58);
  ctx.lineTo(hl.x + 6, hl.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderLevel26World(ctx: CanvasRenderingContext2D, engine: Level21Engine): void {
  const time = engine.worldTime;

  // 1. Night Wrong Turn Alley sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, L26_WORLD_HEIGHT);
  skyGrad.addColorStop(0, '#050814');
  skyGrad.addColorStop(0.65, '#0D1326');
  skyGrad.addColorStop(1, '#111827');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, L26_WORLD_WIDTH, L26_WORLD_HEIGHT);

  // Faint stars
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  for (let x = 50; x < L26_WORLD_WIDTH; x += 110) {
    ctx.fillRect(x, 42 + ((x * 29) % 140), 2, 2);
  }

  // Overhead sagging alley utility wires
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.lineWidth = 1.6;
  const wireAnchors = [630, 940, 1280, 1710, 2060, 2440, 2860, 3220];
  for (let i = 0; i < wireAnchors.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(wireAnchors[i], 308);
    ctx.quadraticCurveTo((wireAnchors[i] + wireAnchors[i + 1]) / 2, 342, wireAnchors[i + 1], 308);
    ctx.stroke();
  }

  // 2. Left Streetlight (#1) & Brick Garden Wall (#2)
  ctx.fillStyle = '#334155';
  ctx.fillRect(36, 360, 5, L26_GROUND_Y - 360);
  ctx.beginPath();
  ctx.arc(48, 360, 12, Math.PI, Math.PI * 1.9);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.beginPath();
  ctx.moveTo(56, 362);
  ctx.lineTo(24, L26_GROUND_Y);
  ctx.lineTo(94, L26_GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Brick wall behind first dog objects
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(310, 420, 270, L26_GROUND_Y - 420);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(310, 420, 270, L26_GROUND_Y - 420);
  for (let by = 440; by < L26_GROUND_Y; by += 18) {
    ctx.beginPath();
    ctx.moveTo(310, by);
    ctx.lineTo(580, by);
    ctx.stroke();
  }

  // 3. Shared Level 4 Wrong Turn Alley Landmarks (#3)
  // Shed with AC units & Haunted Portrait
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(615, 346, 300, L26_GROUND_Y - 346);
  ctx.strokeStyle = '#475569';
  ctx.strokeRect(615, 346, 300, L26_GROUND_Y - 346);
  // 2 AC units on left facade
  ctx.fillStyle = '#334155';
  ctx.fillRect(634, 364, 58, 36);
  ctx.fillRect(634, 408, 58, 36);
  ctx.strokeStyle = '#64748B';
  ctx.strokeRect(634, 364, 58, 36);
  ctx.strokeRect(634, 408, 58, 36);
  // Creepy portrait oval on wall
  ctx.fillStyle = '#450A0A';
  ctx.beginPath();
  ctx.ellipse(736, 396, 16, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.stroke();
  // Porch & boarded windows
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(838, 448, 44, 92);
  drawTownChainFence(ctx, 920, 1020, 474, L26_GROUND_Y);

  // Haunted Crooked Houses (#3)
  ctx.fillStyle = '#1F2937';
  ctx.fillRect(1025, 336, 315, L26_GROUND_Y - 336);
  ctx.strokeStyle = '#475569';
  ctx.strokeRect(1025, 336, 315, L26_GROUND_Y - 336);
  // Boarded windows
  const winCoords = [
    [1060, 364],
    [1156, 356],
    [1255, 366],
    [1255, 444],
  ];
  for (const [wx, wy] of winCoords) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(wx, wy, 42, 46);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(wx - 4, wy + 12, 50, 7);
    ctx.fillRect(wx - 4, wy + 28, 50, 7);
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(1082, 452, 42, 88);

  // Dead twisted tree, trash bin & Grandfather Clock (#3)
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1432, L26_GROUND_Y);
  ctx.lineTo(1432, 392);
  ctx.lineTo(1394, 344);
  ctx.moveTo(1432, 418);
  ctx.lineTo(1474, 366);
  ctx.stroke();

  // Decorative alley bin + Grandfather clock
  ctx.fillStyle = '#334155';
  ctx.fillRect(1485, L26_GROUND_Y - 40, 32, 40);
  ctx.fillStyle = '#451A03';
  ctx.fillRect(1548, L26_GROUND_Y - 92, 34, 92);
  ctx.strokeStyle = '#92400E';
  ctx.strokeRect(1548, L26_GROUND_Y - 92, 34, 92);
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(1565, L26_GROUND_Y - 72, 10, 0, Math.PI * 2);
  ctx.fill();

  // 4. Tall Brick Building & Corner Climb Tower (#4..#11)
  // Left corner climb tower
  ctx.fillStyle = '#27303F';
  ctx.fillRect(1692, L26_ROOFTOP_Y, 152, L26_GROUND_Y - L26_ROOFTOP_Y);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.strokeRect(1692, L26_ROOFTOP_Y, 152, L26_GROUND_Y - L26_ROOFTOP_Y);

  // Main 2-story interior building (#7-#10)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(1844, L26_ROOFTOP_Y, 624, L26_GROUND_Y - L26_ROOFTOP_Y);
  // 1st-floor extension to right wall (for Keeper & Right Dustbin)
  ctx.fillRect(2468, L26_SECOND_FLOOR_Y, 530, L26_GROUND_Y - L26_SECOND_FLOOR_Y);

  // Dim interior room wallpaper & wall cracks
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(1858, L26_ROOFTOP_Y + 12, 594, L26_SECOND_FLOOR_Y - L26_ROOFTOP_Y - 12);
  ctx.fillRect(1858, L26_SECOND_FLOOR_Y + 12, 1128, L26_GROUND_Y - L26_SECOND_FLOOR_Y - 12);

  // Interior doorway frame & boarded details
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.strokeRect(2132, L26_SECOND_FLOOR_Y - 82, 42, 82);
  // Couch on 1st floor (#8)
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(2024, L26_GROUND_Y - 26, 66, 26);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(2020, L26_GROUND_Y - 34, 74, 10);

  // Right far exit building (#11)
  ctx.fillStyle = '#1F2937';
  ctx.fillRect(3176, L26_SECOND_FLOOR_Y + 24, 190, L26_GROUND_Y - L26_SECOND_FLOOR_Y - 24);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(3176, L26_SECOND_FLOOR_Y + 24, 190, L26_GROUND_Y - L26_SECOND_FLOOR_Y - 24);

  // 5. Rooftop Lighting Overlay (#5) — dim until player taps to turn BOTH lights ON
  if (!engine.rescueLightsOn) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
    ctx.fillRect(1690, 170, 778, L26_ROOFTOP_Y - 170);
  }
  for (const rl of engine.rescueRooftopLights) {
    const hovered = engine.hoveredBarId === rl.id && !engine.rescueLightsOn;
    ctx.fillStyle = '#475569';
    ctx.fillRect(rl.x - 2, rl.y, 4, L26_ROOFTOP_Y - rl.y);
    if (engine.rescueLightsOn) {
      const glow = ctx.createRadialGradient(rl.x, rl.y, 4, rl.x, rl.y + 18, 120);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rl.x, rl.y + 18, 120, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = engine.rescueLightsOn ? '#FEF08A' : hovered ? '#FBBF24' : '#64748B';
    ctx.beginPath();
    ctx.arc(rl.x, rl.y, 8, 0, Math.PI * 2);
    ctx.fill();
    if (!engine.rescueLightsOn) {
      ctx.fillStyle = '#FDE047';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TAP LIGHT [E]', rl.x, rl.y - 14);
    }
  }

  // 6. Platforms, Slopes, Walls & Obstacles
  for (const slope of engine.slopes) {
    drawSlope(ctx, slope);
  }
  for (const plat of engine.platforms) {
    if (plat.id === 'l26-wall-top' || plat.id === 'l26-wall-left' || plat.id === 'l26-wall-right') {
      continue;
    }
    if (plat.isTerrain) {
      ctx.fillStyle = '#090D16';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#334155';
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
    } else if (plat.id === 'l26-climb-box') {
      drawCrateBlock(ctx, plat.x, plat.y, plat.w, plat.h, '#92400E');
    } else if (plat.id === 'l26-roof-obs-1' || plat.id === 'l26-roof-obs-2') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = '#94A3B8';
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#FDE047';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('JUMP!', plat.x + plat.w / 2, plat.y - 6);
    } else if (plat.id === 'l26-door-wall') {
      continue; // Rendered cleanly by L26_BUILDING_DOOR_RECT below
    } else if (plat.isWall) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);
      if (plat.kind === 'BALCONY') {
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x, plat.y - 16, plat.w, 16);
      }
    }
  }

  // 7. Building Entrance Door (#7)
  const dr = L26_BUILDING_DOOR_RECT;
  ctx.save();
  if (!engine.rescueDoorUnlocked) {
    ctx.fillStyle = '#78350F';
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
    ctx.strokeStyle = engine.hoveredBarId === 'l26-door' ? '#FDE047' : '#F59E0B';
    ctx.lineWidth = 2;
    ctx.strokeRect(dr.x, dr.y, dr.w, dr.h);
    ctx.fillStyle = engine.rescueHasKey ? '#34D399' : '#F87171';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(engine.rescueHasKey ? 'ENTER [E]' : 'KEY REQ', dr.x + dr.w / 2, dr.y - 8);
  } else {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
  }
  ctx.restore();

  // 8. Ladders & Wall Rungs
  for (const lad of engine.ladders) {
    drawLadder(ctx, lad, time);
  }

  // 9. Mandatory Rooftop Key (#6)
  if (!engine.rescueHasKey && engine.rescueKeyRect) {
    const kr = engine.rescueKeyRect;
    const bob = Math.sin(time * 4.5) * 2.5;
    ctx.save();
    ctx.translate(kr.x, kr.y + bob);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(6, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(10, 6.5, 13, 3);
    ctx.fillRect(17, 9.5, 2.5, 4);
    ctx.fillRect(20.5, 9.5, 2.5, 4);
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KEY', 12, -5);
    ctx.restore();
  }

  // 10. Red Hovering Light Patrol Dotted Guides (#7..#11)
  ctx.save();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 5]);
  for (const hl of engine.rescueHoverLights) {
    ctx.beginPath();
    ctx.moveTo(hl.minX, hl.baseY);
    ctx.lineTo(hl.maxX, hl.baseY);
    ctx.stroke();
  }
  ctx.restore();

  // 11. Hiding Spots (#2 Sack/Dustbin/Boxes & #8-#10 Trash Bins/Dustbin)
  for (const spot of engine.rescueHideSpots) {
    drawRescueHideSpot(ctx, spot, engine.hoveredBarId === spot.id, engine.player.hidingRescueSpotId === spot.id);
  }

  // 12. Lighthouse Keeper (#10 & #11)
  if (engine.rescueKeeper) {
    const k = engine.rescueKeeper;
    ctx.save();
    if (engine.player.hidingRescueSpotId && k.freed) {
      ctx.globalAlpha = 0.45;
    }
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(k.x + 2, k.y + 12, 14, 26);
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(k.x + 9, k.y + 7, 6, 0, Math.PI * 2);
    ctx.fill();
    // Keeper cap
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(k.x + 2, k.y, 14, 4);
    if (!k.freed) {
      // Ropes binding the keeper
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(k.x + 1, k.y + 18);
      ctx.lineTo(k.x + 17, k.y + 22);
      ctx.moveTo(k.x + 1, k.y + 26);
      ctx.lineTo(k.x + 17, k.y + 28);
      ctx.stroke();
      ctx.fillStyle = engine.hoveredBarId === 'l26-keeper' ? '#FDE047' : '#34D399';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('UNTIE [E]', k.x + 9, k.y - 8);
    }
    ctx.restore();
  }

  // 13. START & END Banners
  drawStartBanner(ctx, L26_START_BANNER_RECT, time);
  drawEndPortal(ctx, L26_END_GOAL_RECT, time);

  // 14. Player
  if (!engine.player.hidingRescueSpotId) {
    drawPlayer(ctx, engine.player, time, false);
  }

  // 15. First Dog (#2) & Blocking Guard Dog Ahead (#4)
  if (engine.rescueFirstDog && engine.rescueFirstDog.phase !== 'GONE') {
    const dog = engine.rescueFirstDog;
    drawRedDog(ctx, dog.x, dog.y, dog.facing, dog.phase === 'CHASING' && dog.barkTimer < 0.45 ? 'WOOF!' : undefined);
  }
  drawRedDog(ctx, L26_BLOCKING_DOG_POS.x, L26_BLOCKING_DOG_POS.y, -1, 'DANGER!');

  // 16. Patrolling Alley Creep (#3), Rooftop Stalker (#5), and Alert Building Stalkers (#8)
  if (engine.rescueAlleyGuard) {
    drawTownGuard(ctx, engine.rescueAlleyGuard);
  }

  if (engine.rescueRooftopStalker) {
    const st = engine.rescueRooftopStalker;
    ctx.save();
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(st.x + 2, st.y + 12, 15, 28);
    ctx.beginPath();
    ctx.arc(st.x + 9, st.y + 7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF2F2';
    ctx.fillRect(st.x + 5, st.y + 5, 2.5, 2.5);
    ctx.fillRect(st.x + 11, st.y + 5, 2.5, 2.5);
    ctx.restore();
  }

  for (const ast of engine.rescueAlertStalkers) {
    ctx.save();
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(ast.x + 2, ast.y + 12, 15, 26);
    ctx.beginPath();
    ctx.arc(ast.x + 9, ast.y + 7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', ast.x + 9, ast.y - 4);
    ctx.restore();
  }

  // 17. Thrown Debris Projectiles (#8)
  for (const obj of engine.rescueThrownObjects) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(time * 12);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillRect(-4, -3, 8, 6);
    ctx.restore();
  }

  // 18. Hovering Alien Lights (#7, #8, #9, #10, #11)
  for (const hl of engine.rescueHoverLights) {
    drawTownHoverLight(
      ctx,
      {
        id: hl.id,
        x: hl.x,
        y: hl.y,
        minX: hl.minX,
        maxX: hl.maxX,
        baseY: hl.baseY,
        speed: hl.speed,
        dir: hl.dir,
        radius: hl.radius,
        susDamage: 100,
        section: 'DOCK',
      },
      time
    );
  }
}

function drawRedDog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  label?: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-10, 6, 20, 12);
  ctx.fillRect(6, 0, 10, 10);
  ctx.fillRect(-9, 17, 4, 5);
  ctx.fillRect(5, 17, 4, 5);
  ctx.fillStyle = '#FEF2F2';
  ctx.fillRect(12, 2, 2, 2);
  ctx.restore();
  if (label) {
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 6);
  }
}

function drawRescueHideSpot(
  ctx: CanvasRenderingContext2D,
  spot: RescueHideSpot,
  hovered: boolean,
  isHiddenHere: boolean
): void {
  ctx.save();
  const flash = spot.wrongFlashTimer > 0;
  if (spot.kind === 'SACK') {
    ctx.fillStyle = flash ? '#EF4444' : '#334155';
    ctx.beginPath();
    ctx.ellipse(spot.x + spot.w / 2, spot.y + spot.h * 0.62, spot.w * 0.45, spot.h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(spot.x + spot.w * 0.34, spot.y + 4, spot.w * 0.32, 8);
  } else if (spot.kind === 'BIN') {
    ctx.fillStyle = flash ? '#EF4444' : '#15803D';
    ctx.fillRect(spot.x + 2, spot.y + 6, spot.w - 4, spot.h - 6);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(spot.x, spot.y, spot.w, 8);
  } else {
    drawCrateBlock(ctx, spot.x, spot.y, spot.w, spot.h, flash ? '#EF4444' : '#92400E');
  }

  if (hovered || isHiddenHere) {
    ctx.strokeStyle = isHiddenHere ? '#34D399' : '#FBBF24';
    ctx.lineWidth = 2;
    ctx.strokeRect(spot.x - 2, spot.y - 2, spot.w + 4, spot.h + 4);
  }

  ctx.fillStyle = isHiddenHere ? '#34D399' : 'rgba(253, 224, 71, 0.85)';
  ctx.font = '700 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const label = spot.zone === 'DOG_START' ? `[${spot.index + 1}] HIDE` : 'HIDE [E]';
  ctx.fillText(isHiddenHere ? 'HIDDEN' : label, spot.x + spot.w / 2, spot.y - 6);
  ctx.restore();
}

export function clientToWorldCoords(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  cameraX: number,
  cameraY: number,
  cameraMode: CameraMode,
  levelId: LevelId,
  isRotatedLandscape = false
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const sx = isRotatedLandscape
    ? ((clientY - rect.top) / rect.height) * canvas.width
    : ((clientX - rect.left) / rect.width) * canvas.width;
  const sy = isRotatedLandscape
    ? ((rect.right - clientX) / rect.width) * canvas.height
    : ((clientY - rect.top) / rect.height) * canvas.height;
  const worldW =
    levelId === 21
      ? WORLD_WIDTH
      : levelId === 22
        ? L22_WORLD_WIDTH
        : levelId === 23
          ? L23_WORLD_WIDTH
          : levelId === 24
            ? L24_WORLD_WIDTH
            : levelId === 25
              ? L25_WORLD_WIDTH
              : L26_WORLD_WIDTH;
  const worldH =
    levelId === 21
      ? WORLD_HEIGHT
      : levelId === 22
        ? L22_WORLD_HEIGHT
        : levelId === 23
          ? L23_WORLD_HEIGHT
          : levelId === 24
            ? L24_WORLD_HEIGHT
            : levelId === 25
              ? L25_WORLD_HEIGHT
              : L26_WORLD_HEIGHT;

  if (cameraMode === 'OVERVIEW') {
    const scale = Math.min(canvas.width / worldW, canvas.height / worldH);
    const offsetX = (canvas.width - worldW * scale) / 2;
    const offsetY = (canvas.height - worldH * scale) / 2;
    return {
      x: (sx - offsetX) / scale,
      y: (sy - offsetY) / scale,
    };
  } else {
    const { viewW, viewH } = getFollowViewDimensions(worldW, worldH, canvas.width / canvas.height);
    const scale = Math.min(canvas.width / viewW, canvas.height / viewH);
    const offsetX = (canvas.width - viewW * scale) / 2 - cameraX * scale;
    const offsetY = (canvas.height - viewH * scale) / 2 - cameraY * scale;
    return {
      x: (sx - offsetX) / scale,
      y: (sy - offsetY) / scale,
    };
  }
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  levelId: LevelId,
  worldW: number,
  worldH: number,
  time: number
): void {
  const isCrimson = levelId === 22;

  const grad = ctx.createLinearGradient(0, 0, 0, worldH);
  if (isCrimson) {
    grad.addColorStop(0, '#0D1329');
    grad.addColorStop(0.5, '#091024');
    grad.addColorStop(1, '#080D1D');
  } else {
    grad.addColorStop(0, '#091633');
    grad.addColorStop(0.5, '#07122B');
    grad.addColorStop(1, '#060F24');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, worldW, worldH);

  ctx.strokeStyle = isCrimson ? 'rgba(185, 28, 28, 0.16)' : 'rgba(30, 58, 138, 0.24)';
  ctx.lineWidth = 1;
  const panelW = 94;
  const panelH = 84;
  for (let x = WALL_THICKNESS; x < worldW - WALL_THICKNESS; x += panelW) {
    ctx.beginPath();
    ctx.moveTo(x, WALL_THICKNESS);
    ctx.lineTo(x, worldH - WALL_THICKNESS);
    ctx.stroke();
  }
  for (let y = WALL_THICKNESS; y < worldH - WALL_THICKNESS; y += panelH) {
    ctx.beginPath();
    ctx.moveTo(WALL_THICKNESS, y);
    ctx.lineTo(worldW - WALL_THICKNESS, y);
    ctx.stroke();
  }

  ctx.fillStyle = isCrimson ? 'rgba(248, 113, 113, 0.12)' : 'rgba(59, 130, 246, 0.14)';
  for (let x = WALL_THICKNESS + 6; x < worldW - WALL_THICKNESS; x += panelW) {
    for (let y = WALL_THICKNESS + 6; y < worldH - WALL_THICKNESS; y += panelH) {
      ctx.fillRect(x, y, 2, 2);
      ctx.fillRect(x + panelW - 14, y, 2, 2);
    }
  }

  const niches =
    levelId === 21 ? ARCH_NICHES : levelId === 22 ? L22_ARCH_NICHES : L23_ARCH_NICHES;
  const pulse = 0.72 + Math.sin(time * 1.8) * 0.14;
  for (const niche of niches) {
    const radius = niche.w / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(niche.x, niche.y + niche.h);
    ctx.lineTo(niche.x, niche.y + radius);
    ctx.arc(niche.x + radius, niche.y + radius, radius, Math.PI, 0, false);
    ctx.lineTo(niche.x + niche.w, niche.y + niche.h);
    ctx.closePath();

    ctx.fillStyle = isCrimson ? 'rgba(38, 10, 18, 0.72)' : 'rgba(20, 12, 48, 0.75)';
    ctx.fill();

    ctx.strokeStyle = isCrimson
      ? `rgba(239, 68, 68, ${0.44 * pulse})`
      : `rgba(168, 85, 247, ${0.42 * pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = isCrimson
      ? `rgba(248, 113, 113, ${0.14 * pulse})`
      : `rgba(217, 70, 239, ${0.14 * pulse})`;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  }
}

function drawLevel23Guides(
  ctx: CanvasRenderingContext2D,
  lights: PatrolLight[],
  time: number
): void {
  ctx.save();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 5]);
  for (const light of lights) {
    ctx.beginPath();
    ctx.moveTo(light.minX, light.y);
    ctx.lineTo(light.maxX, light.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const arrows = [
    { x: 302, y: 618, angle: 0 },
    { x: 528, y: 582, angle: -0.45 },
    { x: 374, y: 496, angle: Math.PI },
    { x: 204, y: 318, angle: 0 },
    { x: 514, y: 374, angle: 0 },
    { x: 486, y: 176, angle: Math.PI },
    { x: 318, y: 176, angle: Math.PI },
  ];
  for (const a of arrows) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-15, -4);
    ctx.lineTo(-15, 4);
    ctx.lineTo(-4, 4);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.font = '700 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(52, 211, 153, 0.65)';
  ctx.fillText('SAFE LOWER', 540, 410);

  const sk = L23_SKULL_TRAP_POS;
  const pulse = 0.72 + Math.sin(time * 5) * 0.25;
  ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
  ctx.beginPath();
  ctx.arc(sk.x, sk.y, 9, Math.PI * 0.85, Math.PI * 2.15);
  ctx.lineTo(sk.x + 6, sk.y + 8);
  ctx.lineTo(sk.x - 6, sk.y + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#091024';
  ctx.beginPath();
  ctx.arc(sk.x - 3.2, sk.y - 1, 2, 0, Math.PI * 2);
  ctx.arc(sk.x + 3.2, sk.y - 1, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(252, 165, 165, ${pulse})`;
  ctx.fillText('TRAP', sk.x, sk.y - 13);

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(242, 266);
  ctx.lineTo(614, 266);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(248, 113, 113, 0.55)';
  ctx.fillText('FALL = ENDGAME', 428, 280);

  ctx.restore();
}

function drawSlope(ctx: CanvasRenderingContext2D, slope: Slope): void {
  ctx.save();
  if (slope.fillBottomY !== undefined) {
    ctx.fillStyle = '#050814';
    ctx.beginPath();
    ctx.moveTo(slope.x1, slope.y1);
    ctx.lineTo(slope.x2, slope.y2);
    ctx.lineTo(slope.x2, slope.fillBottomY);
    ctx.lineTo(slope.x1, slope.fillBottomY);
    ctx.closePath();
    ctx.fill();
  }

  const angle = Math.atan2(slope.y2 - slope.y1, slope.x2 - slope.x1);
  const len = Math.hypot(slope.x2 - slope.x1, slope.y2 - slope.y1);

  ctx.translate(slope.x1, slope.y1);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(0, 0, 0, 12);
  grad.addColorStop(0, '#2563EB');
  grad.addColorStop(0.55, '#1D4ED8');
  grad.addColorStop(1, '#172554');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, len, 12);

  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(0, 0, len, 2.5);

  ctx.fillStyle = '#93C5FD';
  for (let rx = 10; rx < len - 8; rx += 22) {
    ctx.fillRect(rx, 5, 3, 3);
  }

  ctx.restore();
}

function drawLevel22TrackGuides(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();

  for (const colX of L22_FALLING_COLUMNS) {
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(colX, 56);
    ctx.lineTo(colX, L22_WORLD_HEIGHT - 34);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#334155';
    ctx.fillRect(colX - 10, WALL_THICKNESS, 20, 10);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(colX - 7, WALL_THICKNESS + 10, 14, 5);
    const flicker = 0.55 + Math.sin(time * 5 + colX) * 0.25;
    ctx.fillStyle = `rgba(248, 113, 113, ${flicker})`;
    ctx.fillRect(colX - 4, WALL_THICKNESS + 15, 8, 3);
  }

  const drawPathLine = (pts: PathPoint[], color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.75;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  };

  drawPathLine(L22_ORANGE_PATH, 'rgba(249, 115, 22, 0.34)');
  drawPathLine(L22_GREEN_PATH, 'rgba(34, 197, 94, 0.34)');

  const climbArrows = [
    { x: 204, y: 842, angle: -0.22 },
    { x: 562, y: 682, angle: Math.PI + 0.22 },
    { x: 204, y: 522, angle: -0.22 },
    { x: 562, y: 362, angle: Math.PI + 0.22 },
    { x: 204, y: 202, angle: -0.22 },
  ];
  for (const a of climbArrows) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-16, -4);
    ctx.lineTo(-16, 4);
    ctx.lineTo(-4, 4);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawFallingLight(ctx: CanvasRenderingContext2D, fl: FallingLight, time: number): void {
  if (fl.delayTimer > 0) return;

  ctx.save();
  const coneLen = 46;
  const coneGrad = ctx.createLinearGradient(fl.x, fl.y, fl.x, fl.y + fl.radius + coneLen);
  coneGrad.addColorStop(0, 'rgba(248, 250, 252, 0.8)');
  coneGrad.addColorStop(0.55, 'rgba(226, 232, 240, 0.25)');
  coneGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');

  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(fl.x - 5, fl.y + 4);
  ctx.lineTo(fl.x - 20, fl.y + fl.radius + coneLen);
  ctx.lineTo(fl.x + 20, fl.y + fl.radius + coneLen);
  ctx.lineTo(fl.x + 5, fl.y + 4);
  ctx.closePath();
  ctx.fill();

  const glowR = fl.radius + 5 + Math.sin(time * 9) * 1.5;
  const orbGlow = ctx.createRadialGradient(fl.x, fl.y, fl.radius * 0.3, fl.x, fl.y, glowR);
  orbGlow.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  orbGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(fl.x, fl.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  const sphereGrad = ctx.createRadialGradient(fl.x - 3, fl.y - 3, 2, fl.x, fl.y, fl.radius);
  sphereGrad.addColorStop(0, '#FFFFFF');
  sphereGrad.addColorStop(0.65, '#CBD5E1');
  sphereGrad.addColorStop(1, '#475569');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(fl.x, fl.y + 3.5, fl.radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FECACA';
  ctx.beginPath();
  ctx.arc(fl.x - 1, fl.y + 4.5, fl.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPathLight(ctx: CanvasRenderingContext2D, pl: PathLight, time: number): void {
  const isOrange = pl.kind === 'ORANGE';
  const accent = isOrange ? '#F97316' : '#22C55E';
  const coneRgba = isOrange ? 'rgba(251, 146, 60, 0.34)' : 'rgba(74, 222, 128, 0.34)';

  ctx.save();
  const coneEndX = pl.x + pl.dir * (pl.radius + 36);
  const coneGrad = ctx.createLinearGradient(pl.x + pl.dir * 4, pl.y, coneEndX, pl.y);
  coneGrad.addColorStop(0, 'rgba(248, 250, 252, 0.78)');
  coneGrad.addColorStop(0.55, coneRgba);
  coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(pl.x + pl.dir * 4, pl.y - 4);
  ctx.lineTo(coneEndX, pl.y - 16);
  ctx.lineTo(coneEndX, pl.y + 16);
  ctx.lineTo(pl.x + pl.dir * 4, pl.y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pl.x, pl.y, pl.radius + 2.5 + Math.sin(time * 8) * 0.8, 0, Math.PI * 2);
  ctx.stroke();

  const sphereGrad = ctx.createRadialGradient(pl.x - 2, pl.y - 3, 1.5, pl.x, pl.y, pl.radius);
  sphereGrad.addColorStop(0, '#FFFFFF');
  sphereGrad.addColorStop(0.65, '#CBD5E1');
  sphereGrad.addColorStop(1, '#475569');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(pl.x, pl.y, pl.radius, 0, Math.PI * 2);
  ctx.fill();

  const eyeX = pl.x + pl.dir * 3;
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(eyeX, pl.y, pl.radius * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFlowArrows(ctx: CanvasRenderingContext2D, hiddenLadderRevealed: boolean): void {
  const arrows: Array<{ x: number; y: number; angle: number; show?: boolean }> = [
    { x: 562, y: 122, angle: Math.PI },
    { x: 226, y: 122, angle: Math.PI },
    { x: 70, y: 204, angle: Math.PI * 0.65 },
    { x: 420, y: 374, angle: 0 },
    { x: 718, y: 452, angle: Math.PI * 0.5 },
    { x: 376, y: 486, angle: Math.PI },
    { x: 722, y: 874, angle: Math.PI * 0.5 },
    { x: 584, y: 1138, angle: Math.PI, show: hiddenLadderRevealed },
    { x: 356, y: 882, angle: Math.PI, show: hiddenLadderRevealed },
  ];

  ctx.save();
  for (const a of arrows) {
    if (a.show === false) continue;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-4, -10);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-16, -4);
    ctx.lineTo(-16, 4);
    ctx.lineTo(-4, 4);
    ctx.lineTo(-4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawStartBanner(ctx: CanvasRenderingContext2D, r: Rect, time: number): void {
  const glow = 0.75 + Math.sin(time * 3.5) * 0.2;
  ctx.save();
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = `rgba(248, 113, 113, ${glow})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);

  ctx.fillStyle = '#FEF2F2';
  ctx.font = '700 14px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START', r.x + r.w / 2, r.y + r.h / 2 + 1);
  ctx.restore();
}

function drawEndPortal(ctx: CanvasRenderingContext2D, r: Rect, time: number): void {
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;

  ctx.save();
  const beamGrad = ctx.createLinearGradient(r.x, r.y + r.h, r.x, r.y - 12);
  beamGrad.addColorStop(0, `rgba(16, 185, 129, ${0.42 * pulse})`);
  beamGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(r.x + 6, r.y - 10, r.w - 12, r.h + 10);

  const signY = r.y + r.h - 26;
  ctx.fillStyle = '#065F46';
  ctx.fillRect(r.x + 4, signY, r.w - 8, 22);
  ctx.strokeStyle = `rgba(52, 211, 153, ${pulse})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 4, signY, r.w - 8, 22);

  ctx.fillStyle = '#ECFDF5';
  ctx.font = '700 14px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('END', r.x + r.w / 2, signY + 12);

  ctx.fillStyle = '#6EE7B7';
  for (let i = 0; i < 4; i++) {
    const px = r.x + 14 + i * 16;
    const py = r.y + r.h - ((time * 36 + i * 17) % 54);
    ctx.globalAlpha = 0.65;
    ctx.fillRect(px, py, 3, 3);
  }
  ctx.restore();
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: Platform,
  levelId: LevelId,
  hiddenLadderRevealed: boolean,
  time: number
): void {
  const isCrimson = levelId === 22;

  ctx.save();
  if (plat.isTerrain) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(plat.x, plat.y, plat.w, 10);
    ctx.fillStyle = '#60A5FA';
    ctx.fillRect(plat.x, plat.y, plat.w, 2.5);
    ctx.restore();
    return;
  }

  if (plat.isWall) {
    ctx.fillStyle = isCrimson ? '#450A0A' : '#0F2557';
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.strokeStyle = isCrimson ? '#DC2626' : '#2563EB';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);

    ctx.fillStyle = isCrimson ? '#FCA5A5' : '#60A5FA';
    if (plat.w > plat.h) {
      for (let x = plat.x + 12; x < plat.x + plat.w - 8; x += 28) {
        ctx.fillRect(x, plat.y + plat.h / 2 - 1.5, 3, 3);
      }
    } else {
      for (let y = plat.y + 12; y < plat.y + plat.h - 8; y += 28) {
        ctx.fillRect(plat.x + plat.w / 2 - 1.5, y, 3, 3);
      }
    }
    ctx.restore();
    return;
  }

  const bodyGrad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
  if (isCrimson) {
    bodyGrad.addColorStop(0, '#DC2626');
    bodyGrad.addColorStop(0.55, '#B91C1C');
    bodyGrad.addColorStop(1, '#450A0A');
  } else {
    bodyGrad.addColorStop(0, '#2563EB');
    bodyGrad.addColorStop(0.55, '#1D4ED8');
    bodyGrad.addColorStop(1, '#172554');
  }
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

  ctx.fillStyle = isCrimson ? '#F87171' : '#60A5FA';
  ctx.fillRect(plat.x, plat.y, plat.w, 2.5);

  ctx.fillStyle = isCrimson ? '#2A0808' : '#0B1638';
  ctx.fillRect(plat.x, plat.y + plat.h - 2, plat.w, 2);

  ctx.fillStyle = isCrimson ? '#FECACA' : '#93C5FD';
  for (let rx = plat.x + 10; rx < plat.x + plat.w - 8; rx += 22) {
    ctx.fillRect(rx, plat.y + Math.floor(plat.h / 2) - 1, 3, 3);
  }

  if (plat.isTrigger) {
    const pulse = 0.65 + Math.sin(time * 5.2) * 0.35;
    const plateColor = hiddenLadderRevealed ? '#10B981' : `rgba(251, 191, 36, ${pulse})`;
    ctx.fillStyle = plateColor;
    ctx.fillRect(plat.x + 12, plat.y - 4, plat.w - 24, 4);

    if (!hiddenLadderRevealed) {
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(253, 224, 71, ${0.7 + pulse * 0.3})`;
      ctx.fillText('LAND HERE', plat.x + plat.w / 2, plat.y - 10);
    } else {
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34D399';
      ctx.fillText('ACTIVATED', plat.x + plat.w / 2, plat.y - 10);
    }
  }

  ctx.restore();
}

function drawMovingPlatform(ctx: CanvasRenderingContext2D, mp: MovingPlatform, time: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  if (mp.axis === 'Y') {
    const minY = mp.minY ?? mp.y;
    const maxY = mp.maxY ?? mp.y;
    ctx.moveTo(mp.x + mp.w / 2, minY + mp.h / 2);
    ctx.lineTo(mp.x + mp.w / 2, maxY + mp.h / 2);
  } else {
    ctx.moveTo(mp.minX + mp.w / 2, mp.y + mp.h / 2);
    ctx.lineTo(mp.maxX + mp.w / 2, mp.y + mp.h / 2);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  const grad = ctx.createLinearGradient(mp.x, mp.y, mp.x, mp.y + mp.h);
  grad.addColorStop(0, '#38BDF8');
  grad.addColorStop(0.45, '#1D4ED8');
  grad.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = grad;
  ctx.fillRect(mp.x, mp.y, mp.w, mp.h);

  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(mp.x, mp.y, mp.w, 2.5);

  const bob = Math.sin(time * 6) * 2;
  ctx.fillStyle = '#E0F2FE';

  if (mp.axis === 'Y') {
    ctx.beginPath();
    ctx.moveTo(mp.x + mp.w / 2, mp.y - 10 - bob);
    ctx.lineTo(mp.x + mp.w / 2 - 5, mp.y - 3 - bob);
    ctx.lineTo(mp.x + mp.w / 2 + 5, mp.y - 3 - bob);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(mp.x + mp.w / 2, mp.y + mp.h + 10 + bob);
    ctx.lineTo(mp.x + mp.w / 2 - 5, mp.y + mp.h + 3 + bob);
    ctx.lineTo(mp.x + mp.w / 2 + 5, mp.y + mp.h + 3 + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(mp.x - 10 - bob, mp.y + mp.h / 2);
    ctx.lineTo(mp.x - 3 - bob, mp.y + 2);
    ctx.lineTo(mp.x - 3 - bob, mp.y + mp.h - 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(mp.x + mp.w + 10 + bob, mp.y + mp.h / 2);
    ctx.lineTo(mp.x + mp.w + 3 + bob, mp.y + 2);
    ctx.lineTo(mp.x + mp.w + 3 + bob, mp.y + mp.h - 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawLadder(ctx: CanvasRenderingContext2D, ladder: Ladder, time: number): void {
  if (!ladder.revealed) return;

  ctx.save();
  const visibleH = ladder.h * ladder.revealProgress;
  const startY = ladder.y + ladder.h - visibleH;

  ctx.globalAlpha = Math.min(1, ladder.revealProgress * 1.2);
  if (ladder.revealProgress < 1) {
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = 14;
  }

  ctx.fillStyle = 'rgba(7, 15, 36, 0.65)';
  ctx.fillRect(ladder.x + 3, startY, ladder.w - 6, visibleH);

  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(ladder.x, startY, 6, visibleH);
  ctx.fillRect(ladder.x + ladder.w - 6, startY, 6, visibleH);

  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(ladder.x + 1, startY, 2, visibleH);
  ctx.fillRect(ladder.x + ladder.w - 5, startY, 2, visibleH);

  const rungSpacing = 18;
  for (let ry = ladder.y + 10; ry < ladder.y + ladder.h - 6; ry += rungSpacing) {
    if (ry < startY) continue;
    ctx.fillStyle = '#D97706';
    ctx.fillRect(ladder.x + 6, ry, ladder.w - 12, 5);
    ctx.fillStyle = '#FCD34D';
    ctx.fillRect(ladder.x + 6, ry, ladder.w - 12, 2);
  }

  if (ladder.hidden && ladder.revealProgress >= 1) {
    const shimmer = 0.16 + Math.sin(time * 4) * 0.08;
    ctx.strokeStyle = `rgba(251, 191, 36, ${shimmer})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ladder.x - 1, ladder.y, ladder.w + 2, ladder.h);
  }

  ctx.restore();
}

function drawHideBarSetBack(
  ctx: CanvasRenderingContext2D,
  set: HideBarSet,
  hoveredBarId: string | null,
  time: number
): void {
  const isRushing = set.state === 'RUSHING';
  const isCleared = set.state === 'RESOLVED_SAFE';

  for (const bar of set.bars) {
    ctx.save();
    const isHovered = hoveredBarId === bar.id && isRushing;

    if (bar.isHideable) {
      ctx.fillStyle = isRushing ? '#061422' : '#081326';
      ctx.fillRect(bar.x + 3, bar.y + 3, bar.w - 6, bar.h - 3);

      if (isRushing) {
        const gleam = 0.55 + Math.sin(time * 9) * 0.35;
        ctx.fillStyle = `rgba(251, 191, 36, ${gleam})`;
        ctx.fillRect(bar.x + 11, bar.y + 5, bar.w - 22, 4);
      }
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(bar.x + 3, bar.y + 3, bar.w - 6, bar.h - 3);

      ctx.strokeStyle = isRushing ? 'rgba(148, 163, 184, 0.32)' : 'rgba(100, 116, 139, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bar.x + 5, bar.y + 6);
      ctx.lineTo(bar.x + bar.w - 5, bar.y + bar.h - 6);
      ctx.moveTo(bar.x + bar.w - 5, bar.y + 6);
      ctx.lineTo(bar.x + 5, bar.y + bar.h - 6);
      ctx.stroke();

      if (isRushing) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.fillRect(bar.x + bar.w / 2 - 4, bar.y + 5, 8, 5);
      }
    }

    if (isHovered) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.fillRect(bar.x - 2, bar.y - 2, bar.w + 4, bar.h + 4);
    }

    if (isCleared && bar.isHideable) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    }

    ctx.restore();
  }
}

function drawHideBarSetFront(
  ctx: CanvasRenderingContext2D,
  set: HideBarSet,
  hoveredBarId: string | null,
  time: number
): void {
  const isRushing = set.state === 'RUSHING';

  for (const bar of set.bars) {
    ctx.save();
    const isHovered = hoveredBarId === bar.id && isRushing;
    const isWrong = bar.wrongFlashTimer > 0;

    ctx.strokeStyle = isWrong
      ? '#EF4444'
      : isHovered
        ? '#FDE047'
        : isRushing
          ? '#F59E0B'
          : '#B45309';
    ctx.lineWidth = isHovered || isWrong ? 3 : 2.5;
    ctx.strokeRect(bar.x + 1, bar.y + 1, bar.w - 2, bar.h - 2);

    ctx.fillStyle = isWrong ? '#FCA5A5' : '#D97706';
    const barPositions = [0.26, 0.5, 0.74];
    for (const frac of barPositions) {
      const bx = bar.x + bar.w * frac - 1.5;
      ctx.fillRect(bx, bar.y + 2, 3, bar.h - 4);
    }

    if (isWrong) {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bar.x + 8, bar.y + 22);
      ctx.lineTo(bar.x + bar.w - 8, bar.y + bar.h - 22);
      ctx.moveTo(bar.x + bar.w - 8, bar.y + 22);
      ctx.lineTo(bar.x + 8, bar.y + bar.h - 22);
      ctx.stroke();
    }

    if (isRushing) {
      const pulse = 0.75 + Math.sin(time * 8) * 0.25;
      ctx.fillStyle = isHovered ? '#FDE047' : `rgba(241, 245, 249, ${pulse})`;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(bar.index + 1), bar.x + bar.w / 2, bar.y - 6);
    }

    ctx.restore();
  }
}

function drawHideSetRushLights(
  ctx: CanvasRenderingContext2D,
  set: HideBarSet,
  time: number
): void {
  if (set.state !== 'RUSHING' && set.state !== 'HIDDEN_SAFE') {
    if (set.state === 'IDLE') {
      drawSimpleOrb(ctx, set.leftLightStartX, set.lightY, 1, 11, 34, false, time, 0.65);
      drawSimpleOrb(ctx, set.rightLightStartX, set.lightY, -1, 11, 34, false, time, 0.65);
    }
    return;
  }

  const isAlert = set.state === 'RUSHING';
  drawSimpleOrb(ctx, set.leftLightX, set.lightY, 1, 13, 46, isAlert, time, 1);
  drawSimpleOrb(ctx, set.rightLightX, set.lightY, -1, 13, 46, isAlert, time, 1);

  if (set.state === 'RUSHING') {
    const midX = set.bars[1].x + set.bars[1].w / 2;
    const barY = set.bars[1].y - 34;
    const pct = Math.max(0, set.rushTimer / set.rushDuration);

    ctx.save();
    ctx.fillStyle = 'rgba(6, 13, 31, 0.9)';
    ctx.fillRect(midX - 58, barY, 116, 16);
    ctx.strokeStyle = pct < 0.35 ? '#EF4444' : '#F59E0B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(midX - 58, barY, 116, 16);

    ctx.fillStyle = pct < 0.35 ? '#EF4444' : '#F59E0B';
    ctx.fillRect(midX - 55, barY + 3, 110 * pct, 10);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`HIDE ${set.rushTimer.toFixed(1)}s`, midX, barY + 8.5);
    ctx.restore();
  }
}

function drawLaser(ctx: CanvasRenderingContext2D, laser: LaserBeam, time: number): void {
  ctx.save();

  if (laser.vertical) {
    const y1 = laser.y1 ?? laser.y - 40;
    const y2 = laser.y2 ?? laser.y + 40;
    const lx = laser.x1;

    const drawVertEmitter = (ey: number, isTop: boolean) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 6, isTop ? ey - 4 : ey - 6, 12, 10);
      ctx.fillStyle = laser.state === 'ON' ? '#EF4444' : laser.state === 'WARN' ? '#F59E0B' : '#64748B';
      ctx.fillRect(lx - 4, isTop ? ey + 2 : ey - 6, 8, 4);
    };
    drawVertEmitter(y1, true);
    drawVertEmitter(y2, false);

    if (laser.state === 'WARN') {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(lx, y1 + 5);
      ctx.lineTo(lx, y2 - 5);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (laser.state === 'ON') {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(lx, y1 + 4);
      ctx.lineTo(lx, y2 - 4);
      ctx.stroke();

      ctx.strokeStyle = '#FF2E4C';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const len = y2 - y1 - 8;
      const steps = Math.max(8, Math.floor(len / 14));
      for (let i = 0; i <= steps; i++) {
        const py = y1 + 4 + (len * i) / steps;
        const jitter = i === 0 || i === steps ? 0 : Math.sin(time * 36 + i * 2.1) * 2.1;
        if (i === 0) ctx.moveTo(lx + jitter, py);
        else ctx.lineTo(lx + jitter, py);
      }
      ctx.stroke();

      ctx.strokeStyle = '#FFE4E6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, y1 + 4);
      ctx.lineTo(lx, y2 - 4);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  const drawEmitter = (ex: number, isLeft: boolean) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(isLeft ? ex - 4 : ex - 6, laser.y - 6, 10, 12);
    ctx.fillStyle = laser.state === 'ON' ? '#EF4444' : laser.state === 'WARN' ? '#F59E0B' : '#64748B';
    ctx.fillRect(isLeft ? ex + 2 : ex - 6, laser.y - 4, 4, 8);
  };
  drawEmitter(laser.x1, true);
  drawEmitter(laser.x2, false);

  if (laser.state === 'WARN') {
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(laser.x1 + 5, laser.y);
    ctx.lineTo(laser.x2 - 5, laser.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const sparkR = 4 + Math.sin(time * 28) * 2;
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(laser.x1 + 5, laser.y, sparkR, 0, Math.PI * 2);
    ctx.arc(laser.x2 - 5, laser.y, sparkR, 0, Math.PI * 2);
    ctx.fill();
  } else if (laser.state === 'ON') {
    const beamThickness = laser.isEndgame ? 7 : 5;
    ctx.strokeStyle = laser.isEndgame ? 'rgba(239, 68, 68, 0.45)' : 'rgba(239, 68, 68, 0.34)';
    ctx.lineWidth = beamThickness + 10;
    ctx.beginPath();
    ctx.moveTo(laser.x1 + 4, laser.y);
    ctx.lineTo(laser.x2 - 4, laser.y);
    ctx.stroke();

    ctx.strokeStyle = '#FF2E4C';
    ctx.lineWidth = beamThickness;
    ctx.beginPath();
    const len = laser.x2 - laser.x1 - 8;
    const steps = Math.max(8, Math.floor(len / 14));
    for (let i = 0; i <= steps; i++) {
      const px = laser.x1 + 4 + (len * i) / steps;
      const jitter = i === 0 || i === steps ? 0 : Math.sin(time * 36 + i * 2.1) * (laser.isEndgame ? 3.2 : 2.1);
      if (i === 0) ctx.moveTo(px, laser.y + jitter);
      else ctx.lineTo(px, laser.y + jitter);
    }
    ctx.stroke();

    ctx.strokeStyle = '#FFE4E6';
    ctx.lineWidth = laser.isEndgame ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(laser.x1 + 4, laser.y);
    ctx.lineTo(laser.x2 - 4, laser.y);
    ctx.stroke();

    if (laser.isEndgame && laser.label) {
      const midX = (laser.x1 + laser.x2) / 2;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(254, 202, 202, 0.85)';
      ctx.fillText(laser.label, midX, laser.y - 10);
    }
  }

  ctx.restore();
}

function drawLightOrb(ctx: CanvasRenderingContext2D, light: PatrolLight, time: number): void {
  const bob = Math.sin(time * 4.5 + light.homeX) * 2.5;
  drawSimpleOrb(
    ctx,
    light.x,
    light.y + bob,
    light.dir,
    light.radius,
    light.beamLength,
    light.chasing,
    time,
    1
  );
}

function drawSimpleOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  radius: number,
  beamLength: number,
  alert: boolean,
  time: number,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha;

  const coneEndX = x + dir * (radius + beamLength);
  const coneSpread = alert ? 26 : 22;
  const coneGrad = ctx.createLinearGradient(x + dir * radius * 0.4, y, coneEndX, y);
  if (alert) {
    coneGrad.addColorStop(0, 'rgba(254, 202, 202, 0.82)');
    coneGrad.addColorStop(0.5, 'rgba(248, 113, 113, 0.34)');
    coneGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  } else {
    coneGrad.addColorStop(0, 'rgba(248, 250, 252, 0.82)');
    coneGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.3)');
    coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  }

  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(x + dir * (radius * 0.4), y - 5);
  ctx.lineTo(coneEndX, y - coneSpread);
  ctx.lineTo(coneEndX, y + coneSpread);
  ctx.lineTo(x + dir * (radius * 0.4), y + 5);
  ctx.closePath();
  ctx.fill();

  const glowR = radius + 6 + Math.sin(time * 8) * 1.5;
  const orbGlow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, glowR);
  orbGlow.addColorStop(0, alert ? 'rgba(239, 68, 68, 0.55)' : 'rgba(248, 250, 252, 0.45)');
  orbGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = orbGlow;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();

  const sphereGrad = ctx.createRadialGradient(x - 3, y - 4, 2, x, y, radius);
  sphereGrad.addColorStop(0, '#FFFFFF');
  sphereGrad.addColorStop(0.65, '#CBD5E1');
  sphereGrad.addColorStop(1, '#475569');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  const eyeX = x + dir * 4;
  ctx.fillStyle = alert ? '#FF1E42' : '#DC2626';
  ctx.beginPath();
  ctx.arc(eyeX, y, radius * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FECACA';
  ctx.beginPath();
  ctx.arc(eyeX + dir * 1.2, y - 1.2, radius * 0.17, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: Player,
  time: number,
  isHiddenSilhouette: boolean
): void {
  if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
    return;
  }

  if (p.isBike) {
    drawBikePlayer(ctx, p, time);
    return;
  }

  ctx.save();
  const cx = p.x + p.w / 2;
  const bottom = p.y + p.h;

  if (isHiddenSilhouette) {
    ctx.globalAlpha = 0.52;
  }

  if (p.inBoat) {
    ctx.save();
    ctx.translate(cx, bottom + 11);
    const renderedBoatSprite = drawAnimatedCharacterSprite(ctx, p, time, 'BOAT');
    if (renderedBoatSprite) {
      // Animated wooden oar synced with rowing lean
      const rowCycle = Math.abs(p.vx) > 4 ? Math.sin(time * 6.5) : Math.sin(time * 2.0) * 0.35;
      ctx.save();
      ctx.scale(p.facing, 1);
      ctx.translate(6, -15);
      ctx.rotate(-0.52 + rowCycle * 0.36);
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(14, 16);
      ctx.stroke();
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.ellipse(15, 18, 4.5, 2.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      ctx.restore();
      return;
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, bottom);
  if (drawAnimatedCharacterSprite(ctx, p, time, 'STANDARD')) {
    ctx.restore();
    ctx.restore();
    return;
  }
  ctx.restore();

  if (p.crouching) {
    const wiggle = Math.sin(p.animTime * 1.4) * 2.5;
    const dir = p.facing;

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(cx - dir * 12, bottom - 8, 12, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx - dir * 14, bottom - 6, 5, 6);

    ctx.fillStyle = '#EAB308';
    ctx.fillRect(cx - 7, bottom - 15 + wiggle * 0.3, 15, 10);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(cx - 7, bottom - 8, 15, 3);

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx + dir * 5, bottom - 8 + wiggle * 0.4, 7 * dir, 4);

    const headX = cx + dir * 7;
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(headX, bottom - 15, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(headX - dir * 1, bottom - 17, 6.5, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  const stride = p.onLadder
    ? Math.sin(p.animTime) * 4
    : p.grounded && Math.abs(p.vx) > 8
      ? Math.sin(p.animTime) * 5
      : 0;
  const armSwing = p.onLadder ? Math.cos(p.animTime) * 5 : -stride * 0.7;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(cx - 5 - stride * 0.5, bottom - 15, 5, 13);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - 6 - stride * 0.5, bottom - 4, 7, 4);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(cx + stride * 0.5, bottom - 15, 5, 13);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 1 + stride * 0.5, bottom - 4, 7, 4);

  ctx.fillStyle = '#EAB308';
  ctx.fillRect(cx - 7, bottom - 31, 14, 17);
  ctx.fillStyle = '#CA8A04';
  ctx.fillRect(cx - 7, bottom - 18, 14, 4);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx + p.facing * 2, bottom - 30, 1.5, 14);

  ctx.fillStyle = '#FACC15';
  if (p.onLadder) {
    ctx.fillRect(cx - 9, bottom - 33 + armSwing, 4, 11);
    ctx.fillRect(cx + 5, bottom - 33 - armSwing, 4, 11);
  } else {
    ctx.fillRect(cx - 2 + armSwing * 0.5, bottom - 29, 4, 12);
  }

  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(cx, bottom - 37, 6.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(cx - p.facing * 1, bottom - 39, 7, Math.PI * 0.9, Math.PI * 2.15);
  ctx.fill();
  ctx.fillRect(cx - 7, bottom - 44, 14, 5);

  if (!p.onLadder) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx + p.facing * 3, bottom - 38, 2, 2.5);
  }

  ctx.restore();
}

function drawBikePlayer(ctx: CanvasRenderingContext2D, p: Player, time: number): void {
  ctx.save();
  const cx = p.x + p.w / 2;
  const bottom = p.y + p.h;
  const dir = p.facing;
  const wheelR = 7.5;
  const wheelOffset = 10;
  const rot = p.slopeAngle ?? 0;
  const spin = p.wheelAngle ?? 0;

  ctx.translate(cx, bottom - wheelR);
  ctx.rotate(rot);

  const drawWheel = (wx: number) => {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(wx, 0, wheelR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * wheelR, -Math.sin(a) * wheelR);
      ctx.lineTo(wx + Math.cos(a) * wheelR, Math.sin(a) * wheelR);
      ctx.stroke();
    }

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(wx, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  };

  drawWheel(-wheelOffset);
  drawWheel(wheelOffset);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-dir * wheelOffset, 0);
  ctx.lineTo(-dir * 2, -9);
  ctx.lineTo(dir * 6, -10);
  ctx.lineTo(dir * wheelOffset, 0);
  ctx.moveTo(-dir * 2, -9);
  ctx.lineTo(-dir * 3, -15);
  ctx.moveTo(dir * wheelOffset, 0);
  ctx.lineTo(dir * 6, -16);
  ctx.lineTo(dir * 9, -18);
  ctx.stroke();

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-dir * 6 - 3, -16, 7, 3);

  ctx.save();
  ctx.translate(0, wheelR);
  const renderedBikeRider = drawAnimatedCharacterSprite(ctx, p, time, 'BIKE');
  ctx.restore();

  if (!renderedBikeRider) {
    const pedalY = Math.sin(spin) * 3;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-2, -14, 4, 12 + pedalY * 0.4);

    ctx.save();
    ctx.translate(-dir * 2, -16);
    ctx.rotate(dir * 0.25);
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(-5, -13, 10, 14);
    ctx.fillStyle = '#CA8A04';
    ctx.fillRect(-5, -4, 10, 4);

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(dir * 1, -11, dir * 8, 3.5);

    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(dir * 1, -18, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(0, -20, 6.2, Math.PI * 0.9, Math.PI * 2.15);
    ctx.fill();
    ctx.fillRect(-6, -24, 12, 4.5);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(dir * 3.5, -19, 2, 2);

    ctx.restore();
  }

  ctx.restore();
}
