import { Player } from './types';

const CHARACTER_ASSET_URL = '/assets/aistudio/Character_7778ba8f.png';

interface SpritePart {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  pivotX: number;
  pivotY: number;
}

interface CharacterRig {
  loaded: boolean;
  full: HTMLImageElement;
  head: SpritePart;
  torso: SpritePart;
  armFront: SpritePart;
  armBack: SpritePart;
  thighFront: SpritePart;
  thighBack: SpritePart;
  shinFront: SpritePart;
  shinBack: SpritePart;
}

let cachedRig: CharacterRig | null = null;
let loadStarted = false;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function darkenCanvas(src: HTMLCanvasElement, factor: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = `rgba(6, 10, 18, ${1 - factor})`;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

function buildRigFromImage(img: HTMLImageElement): CharacterRig {
  const W = img.naturalWidth || 122;
  const H = img.naturalHeight || 425;

  // Draw source image onto an offscreen canvas for clean pixel-level part extraction
  const [srcCanvas, srcCtx] = makeCanvas(W, H);
  srcCtx.drawImage(img, 0, 0, W, H);
  const srcData = srcCtx.getImageData(0, 0, W, H);

  // 1. HEAD + HAIR + NECK (y: 0..104)
  const headW = W;
  const headH = 104;
  const [headCanvas, headCtx] = makeCanvas(headW, headH);
  headCtx.drawImage(srcCanvas, 0, 0, headW, headH, 0, 0, headW, headH);
  const headImg = headCtx.getImageData(0, 0, headW, headH);
  for (let y = 0; y < headH; y++) {
    for (let x = 0; x < headW; x++) {
      // Trim below collar seam & keep hood separate from head
      if (y > 97 || (y >= 92 && x < 34) || (y >= 95 && x > 68)) {
        headImg.data[(y * headW + x) * 4 + 3] = 0;
      }
    }
  }
  headCtx.putImageData(headImg, 0, 0);

  // 2. TORSO / YELLOW HOODIE (y: 94..246)
  // Fill the area occluded by the hanging arm (x=28..60, y=144..242) using adjacent hoodie fabric
  const torsoY0 = 94;
  const torsoH = 152; // 94..246
  const [torsoCanvas, torsoCtx] = makeCanvas(W, torsoH);
  torsoCtx.drawImage(srcCanvas, 0, torsoY0, W, torsoH, 0, 0, W, torsoH);
  const torsoImg = torsoCtx.getImageData(0, 0, W, torsoH);
  for (let ly = 48; ly < torsoH - 3; ly++) {
    const sy = torsoY0 + ly;
    // Sample warm jacket pixels from x=63..82 to replace sleeve region cleanly
    for (let x = 28; x <= 60; x++) {
      const dstIdx = (ly * W + x) * 4;
      const sampleX = Math.min(86, 63 + Math.round(((60 - x) / 32) * 20));
      const srcIdx = (sy * W + sampleX) * 4;
      if (srcData.data[srcIdx + 3] > 30 && torsoImg.data[dstIdx + 3] > 20) {
        // Slightly darker shade toward back of hoodie for natural volume
        const shade = x < 33 ? 0.55 : x < 42 ? 0.84 : 0.94;
        torsoImg.data[dstIdx] = Math.round(srcData.data[srcIdx] * shade);
        torsoImg.data[dstIdx + 1] = Math.round(srcData.data[srcIdx + 1] * shade);
        torsoImg.data[dstIdx + 2] = Math.round(srcData.data[srcIdx + 2] * shade);
      }
    }
  }
  torsoCtx.putImageData(torsoImg, 0, 0);

  // 3. ARM + WRISTWATCH + HAND (x: 22..70, y: 128..278)
  const armX0 = 22;
  const armY0 = 128;
  const armW = 48;
  const armH = 150;
  const [armCanvas, armCtx] = makeCanvas(armW, armH);
  armCtx.save();
  // Rounded shoulder cap so rotating at pivot never reveals rectangular edges
  armCtx.beginPath();
  armCtx.ellipse(23, 22, 18, 18, 0, Math.PI, Math.PI * 2);
  armCtx.lineTo(armW, armH);
  armCtx.lineTo(0, armH);
  armCtx.closePath();
  armCtx.clip();
  armCtx.drawImage(srcCanvas, armX0, armY0, armW, armH, 0, 0, armW, armH);
  armCtx.restore();

  // Trim stray jacket pixels on right edge of sleeve above watch
  const armImg = armCtx.getImageData(0, 0, armW, armH);
  for (let ly = 0; ly < 104; ly++) {
    for (let lx = 39; lx < armW; lx++) {
      armImg.data[(ly * armW + lx) * 4 + 3] = 0;
    }
  }
  // Keep hand & watch crisp while removing any green pant bleed around hand edges
  for (let ly = 112; ly < armH; ly++) {
    for (let lx = 0; lx < armW; lx++) {
      const i = (ly * armW + lx) * 4;
      const r = armImg.data[i];
      const g = armImg.data[i + 1];
      const b = armImg.data[i + 2];
      // Clear green pants pixels peeking beside fingers/wrist
      if (g > r + 8 && g > b + 15) {
        armImg.data[i + 3] = 0;
      }
    }
  }
  armCtx.putImageData(armImg, 0, 0);

  // 4. THIGH / UPPER GREEN PANT LEG (clean strip x: 61..98, y: 244..342)
  const thighX0 = 60;
  const thighY0 = 244;
  const thighW = 38;
  const thighH = 98;
  const [thighCanvas, thighCtx] = makeCanvas(thighW, thighH);
  thighCtx.save();
  thighCtx.beginPath();
  thighCtx.roundRect(1, 0, thighW - 2, thighH, [14, 14, 12, 12]);
  thighCtx.clip();
  thighCtx.drawImage(srcCanvas, thighX0, thighY0, thighW, thighH, 0, 0, thighW, thighH);
  thighCtx.restore();

  // 5. SHIN + BROWN LACE-UP BOOT (x: 56..122, y: 332..425)
  const shinX0 = 56;
  const shinY0 = 332;
  const shinW = W - shinX0; // 66
  const shinH = H - shinY0; // 93
  const [shinCanvas, shinCtx] = makeCanvas(shinW, shinH);
  shinCtx.save();
  shinCtx.beginPath();
  shinCtx.ellipse(22, 14, 15, 14, 0, Math.PI, Math.PI * 2);
  shinCtx.lineTo(shinW, 56);
  shinCtx.lineTo(shinW, shinH);
  shinCtx.lineTo(0, shinH);
  shinCtx.lineTo(7, 14);
  shinCtx.closePath();
  shinCtx.clip();
  shinCtx.drawImage(srcCanvas, shinX0, shinY0, shinW, shinH, 0, 0, shinW, shinH);
  shinCtx.restore();

  // Clean stray left shoe edge pixels below y=392 where left & right boots overlap
  const shinImg = shinCtx.getImageData(0, 0, shinW, shinH);
  for (let ly = 0; ly < shinH; ly++) {
    for (let lx = 0; lx < shinW; lx++) {
      // At shin top (ly < 54), trim any pixels left of the front pant leg edge
      if (ly < 56 && lx < 6) {
        shinImg.data[(ly * shinW + lx) * 4 + 3] = 0;
      }
    }
  }
  shinCtx.putImageData(shinImg, 0, 0);

  return {
    loaded: true,
    full: img,
    head: { canvas: headCanvas, w: headW, h: headH, pivotX: 52, pivotY: 94 },
    torso: { canvas: torsoCanvas, w: W, h: torsoH, pivotX: 64, pivotY: 144 },
    armFront: { canvas: armCanvas, w: armW, h: armH, pivotX: 22, pivotY: 18 },
    armBack: {
      canvas: darkenCanvas(armCanvas, 0.74),
      w: armW,
      h: armH,
      pivotX: 22,
      pivotY: 18,
    },
    thighFront: { canvas: thighCanvas, w: thighW, h: thighH, pivotX: 18, pivotY: 10 },
    thighBack: {
      canvas: darkenCanvas(thighCanvas, 0.76),
      w: thighW,
      h: thighH,
      pivotX: 18,
      pivotY: 10,
    },
    shinFront: { canvas: shinCanvas, w: shinW, h: shinH, pivotX: 21, pivotY: 10 },
    shinBack: {
      canvas: darkenCanvas(shinCanvas, 0.76),
      w: shinW,
      h: shinH,
      pivotX: 21,
      pivotY: 10,
    },
  };
}

export function ensureCharacterRig(): CharacterRig | null {
  if (cachedRig) return cachedRig;
  if (!loadStarted && typeof Image !== 'undefined') {
    loadStarted = true;
    const img = new Image();
    img.src = CHARACTER_ASSET_URL;
    img.onload = () => {
      cachedRig = buildRigFromImage(img);
    };
  }
  return cachedRig;
}

// Kick off preload immediately in browser environments
if (typeof window !== 'undefined') {
  ensureCharacterRig();
}

function drawPart(
  ctx: CanvasRenderingContext2D,
  part: SpritePart,
  x: number,
  y: number,
  angle: number,
  scaleX = 1,
  scaleY = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  if (angle !== 0) ctx.rotate(angle);
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
  ctx.drawImage(part.canvas, -part.pivotX, -part.pivotY, part.w, part.h);
  ctx.restore();
}

function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  thigh: SpritePart,
  shin: SpritePart,
  hipX: number,
  hipY: number,
  hipAngle: number,
  kneeAngle: number
): void {
  // Exact pixel distance from thigh pivot (y=254) to shin knee pivot (y=342) is 88px;
  // shin knee pivot (342) to boot sole (424) is 82px -> total 170px.
  const thighLen = 88;
  const kneeX = hipX - Math.sin(hipAngle) * thighLen;
  const kneeY = hipY + Math.cos(hipAngle) * thighLen;
  drawPart(ctx, thigh, hipX, hipY, hipAngle);
  drawPart(ctx, shin, kneeX, kneeY, hipAngle + kneeAngle);
}

/**
 * Renders the animated character rig directly from Character_7778ba8f.png
 * in local character space centered at X=0, ground Y=0 (facing +X).
 * Returns true if sprite rig is ready and rendered; false to use fallback.
 */
export function drawAnimatedCharacterSprite(
  ctx: CanvasRenderingContext2D,
  p: Player,
  time: number,
  mode: 'STANDARD' | 'BIKE' | 'BOAT'
): boolean {
  const rig = ensureCharacterRig();
  if (!rig) return false;

  // Standing height from neck/hair top (y=0) to boot sole (y=424) fits ~45.5px in world units
  const S = 47 / 425;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(p.facing * S, S);

  if (mode === 'BIKE') {
    const spin = p.wheelAngle ?? 0;
    const hipX = -18;
    const hipY = -152;
    const backPhase = spin + Math.PI;
    const frontPhase = spin;

    const backFootX = 12 + Math.cos(backPhase) * 24;
    const backFootY = -56 + Math.sin(backPhase) * 24;
    const frontFootX = 12 + Math.cos(frontPhase) * 24;
    const frontFootY = -56 + Math.sin(frontPhase) * 24;

    const backHipA = Math.atan2(hipX - backFootX, backFootY - hipY) - 0.52;
    const backKneeA = 1.05 + Math.sin(backPhase) * 0.24;
    const frontHipA = Math.atan2(hipX - frontFootX, frontFootY - hipY) - 0.52;
    const frontKneeA = 1.05 + Math.sin(frontPhase) * 0.24;

    drawPart(ctx, rig.armBack, hipX + 26, hipY - 90, -0.82);
    drawArticulatedLeg(ctx, rig.thighBack, rig.shinBack, hipX + 2, hipY, backHipA, backKneeA);

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(0.42);
    drawPart(ctx, rig.torso, 0, 0, 0);
    drawPart(ctx, rig.head, -6, -138, -0.34);
    ctx.restore();

    drawArticulatedLeg(ctx, rig.thighFront, rig.shinFront, hipX + 6, hipY, frontHipA, frontKneeA);
    drawPart(ctx, rig.armFront, hipX + 22, hipY - 92, -0.78);

    ctx.restore();
    return true;
  }

  if (mode === 'BOAT') {
    const rowCycle = Math.abs(p.vx) > 4 ? Math.sin(time * 6.5) : Math.sin(time * 2.0) * 0.35;
    const lean = -0.06 + rowCycle * 0.22;
    ctx.save();
    ctx.translate(0, -145);
    ctx.rotate(lean);
    drawPart(ctx, rig.armBack, -16, -98, -0.68 - rowCycle * 0.35);
    drawPart(ctx, rig.torso, 0, 0, 0);
    drawPart(ctx, rig.head, -8, -138, -lean * 0.6);
    drawPart(ctx, rig.armFront, -18, -96, -0.62 - rowCycle * 0.35);
    ctx.restore();
    ctx.restore();
    return true;
  }

  // STANDARD ON-FOOT STATES: CROUCH/CRAWL, LADDER, JUMP/FALL, WALK/RUN, IDLE
  if (p.crouching) {
    const crawling = Math.abs(p.vx) > 6;
    const crawlPhase = p.animTime;
    const crawlStride = crawling ? Math.sin(crawlPhase) * 0.36 : 0;
    const bob = crawling ? Math.abs(Math.cos(crawlPhase)) * 6 : Math.sin(time * 2.5) * 1.5;

    const hipX = -42;
    const hipY = -78 + bob;

    drawPart(ctx, rig.armBack, hipX + 82, hipY - 34, -0.42 - crawlStride * 0.72);
    drawArticulatedLeg(
      ctx,
      rig.thighBack,
      rig.shinBack,
      hipX,
      hipY,
      -1.14 - crawlStride * 0.45,
      2.08 + crawlStride * 0.25
    );

    // Low stealth crouch torso + level forward-looking head (~25px visual height)
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(0.96);
    drawPart(ctx, rig.torso, 0, 0, 0, 1, 0.92);
    drawPart(ctx, rig.head, -4, -128, -0.84);
    ctx.restore();

    drawArticulatedLeg(
      ctx,
      rig.thighFront,
      rig.shinFront,
      hipX + 6,
      hipY + 2,
      -1.10 + crawlStride * 0.45,
      2.04 - crawlStride * 0.25
    );
    drawPart(ctx, rig.armFront, hipX + 76, hipY - 30, -0.48 + crawlStride * 0.8);

    ctx.restore();
    return true;
  }

  if (p.onLadder) {
    const climbPhase = p.animTime;
    const armReach = Math.sin(climbPhase);
    const legStep = Math.cos(climbPhase);
    const swayX = Math.sin(climbPhase) * 4;
    const hipX = swayX;
    const hipY = -168;

    drawArticulatedLeg(
      ctx,
      rig.thighBack,
      rig.shinBack,
      hipX - 6,
      hipY,
      -0.38 - legStep * 0.34,
      0.66 + legStep * 0.28
    );
    drawPart(ctx, rig.armBack, hipX - 10, hipY - 98, -2.35 - armReach * 0.58);

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(0.06);
    drawPart(ctx, rig.torso, 0, 0, 0);
    drawPart(ctx, rig.head, -10, -138, -0.14);
    ctx.restore();

    drawArticulatedLeg(
      ctx,
      rig.thighFront,
      rig.shinFront,
      hipX + 4,
      hipY,
      -0.38 + legStep * 0.34,
      0.66 - legStep * 0.28
    );
    drawPart(ctx, rig.armFront, hipX - 16, hipY - 96, -2.35 + armReach * 0.58);

    ctx.restore();
    return true;
  }

  if (!p.grounded) {
    const rising = p.vy < 0;
    const hipX = 0;
    const hipY = rising ? -174 : -168;
    const torsoTilt = rising ? -0.05 : 0.08;

    drawPart(ctx, rig.armBack, hipX - 14, hipY - 96, rising ? 0.52 : 0.65);
    drawArticulatedLeg(
      ctx,
      rig.thighBack,
      rig.shinBack,
      hipX - 4,
      hipY,
      rising ? 0.32 : 0.22,
      rising ? 0.42 : 0.28
    );

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(torsoTilt);
    drawPart(ctx, rig.torso, 0, 0, 0);
    drawPart(ctx, rig.head, -10, -138, -torsoTilt * 0.6);
    ctx.restore();

    drawArticulatedLeg(
      ctx,
      rig.thighFront,
      rig.shinFront,
      hipX + 2,
      hipY,
      rising ? -0.58 : -0.26,
      rising ? 0.88 : 0.36
    );
    drawPart(ctx, rig.armFront, hipX - 18, hipY - 96, rising ? -0.82 : -0.52);

    ctx.restore();
    return true;
  }

  const moving = Math.abs(p.vx) > 8;
  if (moving) {
    const phase = p.animTime;
    const stride = Math.sin(phase);
    const bounce = Math.abs(Math.cos(phase)) * 10;
    const lean = 0.09;

    const hipX = 0;
    const hipY = -168 - bounce;

    const backHip = -stride * 0.54;
    const backKnee = Math.max(0, Math.cos(phase)) * 0.58 + 0.06;
    drawArticulatedLeg(ctx, rig.thighBack, rig.shinBack, hipX - 4, hipY, backHip, backKnee);
    drawPart(ctx, rig.armBack, hipX - 12, hipY - 96, stride * 0.64);

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(lean);
    drawPart(ctx, rig.torso, 0, 0, 0);
    drawPart(ctx, rig.head, -10, -138 + Math.sin(phase * 2) * 2, -lean * 0.65);
    ctx.restore();

    const frontHip = stride * 0.54;
    const frontKnee = Math.max(0, -Math.cos(phase)) * 0.58 + 0.06;
    drawArticulatedLeg(ctx, rig.thighFront, rig.shinFront, hipX + 2, hipY, frontHip, frontKnee);
    drawPart(ctx, rig.armFront, hipX - 16, hipY - 96, -stride * 0.64);

    ctx.restore();
    return true;
  }

  // IDLE: faithful standing posture with boots planted cleanly at Y=0 and gentle breathing
  const breath = Math.sin(time * 2.4);
  const hipX = 0;
  const hipY = -170;

  drawPart(ctx, rig.armBack, hipX - 10, hipY - 96 + breath * 1.2, 0.06 - breath * 0.03);
  drawArticulatedLeg(ctx, rig.thighBack, rig.shinBack, hipX - 6, hipY, 0.04, 0);
  drawArticulatedLeg(ctx, rig.thighFront, rig.shinFront, hipX + 4, hipY, -0.02, 0);

  ctx.save();
  ctx.translate(hipX, hipY + breath * 1.4);
  drawPart(ctx, rig.torso, 0, 0, breath * 0.015);
  drawPart(ctx, rig.head, -10, -138 - breath * 0.8, Math.sin(time * 1.2) * 0.028);
  ctx.restore();

  drawPart(ctx, rig.armFront, hipX - 18, hipY - 96 + breath * 1.4, -0.03 + breath * 0.035);

  ctx.restore();
  return true;
}
