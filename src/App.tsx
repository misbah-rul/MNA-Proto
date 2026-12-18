import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  Home,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ControlsOverlay } from './components/ControlsOverlay';
import { GameHud } from './components/GameHud';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { ObjectivesNotebook } from './components/ObjectivesNotebook';
import { RightGesture, TouchControls } from './components/TouchControls';
import { Level21Engine, loadBestRecord } from './game/engine';
import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH, ZONES as L21_ZONES } from './game/levelData';
import { L22_ZONES } from './game/level22Data';
import { L23_ZONES } from './game/level23Data';
import { L24_ZONES } from './game/level24Data';
import { L25_ZONES } from './game/level25Data';
import { L26_ZONES } from './game/level26Data';
import { CameraMode, clientToWorldCoords, renderGame } from './game/renderer';
import { soundEngine } from './game/sound';
import { BestRecord, GameSnapshot, InputState, LevelId } from './game/types';

const CONTROLS_HIDE_KEY = 'nightfall_hide_controls_prompt_v1';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function getStealthGrade(sus: number): { grade: string; summary: string } {
  if (sus === 0) return { grade: 'S', summary: 'Undetected ghost run' };
  if (sus <= 15) return { grade: 'A', summary: 'Clean cabinet escape' };
  if (sus <= 40) return { grade: 'B', summary: 'Close call under the lights' };
  return { grade: 'C', summary: 'Barely made it out' };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Level21Engine | null>(null);
  const cameraModeRef = useRef<CameraMode>('FOLLOW');

  const keyInputRef = useRef({ left: false, right: false, up: false, down: false, jumpHeld: false });
  const joyInputRef = useRef({ left: false, right: false, up: false, down: false });
  const swipeInputRef = useRef({ left: false, right: false, up: false, down: false, jumpHeld: false });
  const swipeTimerRef = useRef(0);
  const crawlLatchedRef = useRef(false);

  const inputRef = useRef<InputState>({
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    jumpHeld: false,
    interactPressed: false,
    barKeyPressed: null,
  });

  const [screen, setScreen] = useState<'LEVEL_SELECT' | 'GAME'>('LEVEL_SELECT');
  const [cameraMode, setCameraMode] = useState<CameraMode>('FOLLOW');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [showObjective, setShowObjective] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(false);
  const [dontShowControlsAgain, setDontShowControlsAgain] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CONTROLS_HIDE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [hoveringBar, setHoveringBar] = useState<boolean>(false);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));
  const [canvasLogicalWidth, setCanvasLogicalWidth] = useState<number>(VIEWPORT_WIDTH);
  const isRotatedLandscapeRef = useRef(false);
  const [bestRecords, setBestRecords] = useState<Record<LevelId, BestRecord | null>>(() => ({
    21: loadBestRecord(21),
    22: loadBestRecord(22),
    23: loadBestRecord(23),
    24: loadBestRecord(24),
    25: loadBestRecord(25),
    26: loadBestRecord(26),
  }));

  const [snapshot, setSnapshot] = useState<GameSnapshot>({
    levelId: 21,
    status: 'TITLE',
    endgameReason: null,
    sus: 0,
    elapsed: 0,
    zoneId: 1,
    hiddenLadderRevealed: false,
    activeHideSetIndex: null,
    activeHideTimer: 0,
    activeHideDuration: 2.75,
    crawlChaseActive: false,
    hideSetsCleared: 0,
    lightHits: 0,
    laserHits: 0,
    failedHides: 0,
    fallingHits: 0,
    mallDoorDistractTimer: 0,
    mallChaseActive: false,
    mallHiddenInSpot: false,
    mallPromptText: null,
    townHasOar: false,
    townInBoat: false,
    townDogFollowing: false,
    townDogFed: false,
    townStalkerActive: false,
    townPoleFallen: false,
    townBoxesFallen: false,
    townPromptText: null,
    rescueLightsOn: false,
    rescueHasKey: false,
    rescueDoorUnlocked: false,
    rescueKeeperFreed: false,
    rescueDogChasing: false,
    rescuePromptText: null,
  });

  if (!engineRef.current) {
    engineRef.current = new Level21Engine((lvlId, record) => {
      setBestRecords((prev) => ({ ...prev, [lvlId]: record }));
    });
  }

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  const syncSnapshotNow = useCallback(() => {
    if (engineRef.current) {
      setSnapshot(engineRef.current.getSnapshot());
    }
  }, []);

  const clearInputs = useCallback(() => {
    keyInputRef.current = { left: false, right: false, up: false, down: false, jumpHeld: false };
    joyInputRef.current = { left: false, right: false, up: false, down: false };
    swipeInputRef.current = { left: false, right: false, up: false, down: false, jumpHeld: false };
    swipeTimerRef.current = 0;
    crawlLatchedRef.current = false;

    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.up = false;
    inputRef.current.down = false;
    inputRef.current.jumpPressed = false;
    inputRef.current.jumpHeld = false;
    inputRef.current.interactPressed = false;
    inputRef.current.barKeyPressed = null;
  }, []);

  const handleSelectLevel = useCallback(
    (levelId: LevelId, autoStart = true) => {
      clearInputs();
      setShowObjective(false);
      setCameraMode('FOLLOW');
      setScreen('GAME');

      try {
        const orientation = window.screen?.orientation as
          | { lock?: (mode: string) => Promise<void> }
          | undefined;
        orientation?.lock?.('landscape')?.catch(() => {});
      } catch {
        // Fallback CSS landscape rotation handles browsers that disallow orientation.lock
      }

      const engine = engineRef.current;
      if (engine) {
        const w = window.innerWidth || 1024;
        const h = window.innerHeight || 768;
        const landW = Math.max(w, h);
        const landH = Math.max(1, Math.min(w, h));
        engine.viewportAspect = landW / landH;
        engine.setLevel(levelId, autoStart ? 'PLAYING' : 'TITLE');
        if (autoStart && !dontShowControlsAgain) {
          engine.togglePause();
          setShowControls(true);
        } else {
          setShowControls(false);
        }
      }
      syncSnapshotNow();
    },
    [clearInputs, dontShowControlsAgain, syncSnapshotNow]
  );

  const handleGoHome = useCallback(() => {
    clearInputs();
    setShowObjective(false);
    setShowControls(false);
    setCameraMode('FOLLOW');
    try {
      const orientation = window.screen?.orientation as { unlock?: () => void } | undefined;
      orientation?.unlock?.();
    } catch {
      // Ignore if unsupported
    }
    if (engineRef.current) {
      engineRef.current.status = 'TITLE';
    }
    setScreen('LEVEL_SELECT');
    syncSnapshotNow();
  }, [clearInputs, syncSnapshotNow]);

  const handleStart = useCallback(() => {
    setShowObjective(false);
    setShowControls(false);
    engineRef.current?.startGame();
    syncSnapshotNow();
  }, [syncSnapshotNow]);

  const handleRestart = useCallback(() => {
    clearInputs();
    setShowObjective(false);
    setShowControls(false);
    engineRef.current?.resetWorld('PLAYING');
    syncSnapshotNow();
  }, [clearInputs, syncSnapshotNow]);

  const handleOpenObjective = useCallback(() => {
    const engine = engineRef.current;
    if (engine && engine.status === 'PLAYING') {
      engine.togglePause();
      syncSnapshotNow();
    }
    setShowControls(false);
    setShowObjective(true);
  }, [syncSnapshotNow]);

  const handleCloseObjective = useCallback(() => {
    setShowObjective(false);
    const engine = engineRef.current;
    if (engine && engine.status === 'PAUSED') {
      engine.togglePause();
      syncSnapshotNow();
    }
  }, [syncSnapshotNow]);

  const handleOpenControlsFromObjective = useCallback(() => {
    setShowObjective(false);
    setShowControls(true);
  }, []);

  const handleDismissControls = useCallback(() => {
    setShowControls(false);
    const engine = engineRef.current;
    if (engine && engine.status === 'PAUSED') {
      engine.togglePause();
      syncSnapshotNow();
    }
  }, [syncSnapshotNow]);

  const handleToggleDontShowAgain = useCallback(() => {
    setDontShowControlsAgain((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CONTROLS_HIDE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage unavailability
      }
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause();
    syncSnapshotNow();
  }, [syncSnapshotNow]);

  const handleToggleMute = useCallback(() => {
    const next = !soundEngine.isMuted();
    soundEngine.setMuted(next);
    setMuted(next);
  }, []);

  const handleLeftNavChange = useCallback((dx: number, dy: number) => {
    joyInputRef.current.left = dx < -0.25;
    joyInputRef.current.right = dx > 0.25;
    joyInputRef.current.up = dy < -0.45;
    joyInputRef.current.down = dy > 0.45;
  }, []);

  const handleRightGestureStart = useCallback((gesture: RightGesture) => {
    if (gesture === 'DOWN') {
      crawlLatchedRef.current = !crawlLatchedRef.current;
      swipeInputRef.current.down = true;
      return;
    }

    // Swipe UP: jump (and exit crawl)
    crawlLatchedRef.current = false;
    inputRef.current.jumpPressed = true;
    swipeInputRef.current.jumpHeld = true;
    swipeInputRef.current.up = true;
    swipeTimerRef.current = 0.22;
  }, []);

  const handleRightGestureEnd = useCallback((gesture: RightGesture) => {
    if (gesture === 'DOWN') {
      swipeInputRef.current.down = false;
    }
  }, []);

  const handleCanvasTapAt = useCallback(
    (clientX: number, clientY: number, triggerInteractFallback: boolean) => {
      const canvas = canvasRef.current;
      const engine = engineRef.current;
      if (!canvas || !engine) {
        if (triggerInteractFallback) inputRef.current.interactPressed = true;
        return;
      }
      const world = clientToWorldCoords(
        canvas,
        clientX,
        clientY,
        engine.cameraX,
        engine.cameraY,
        cameraModeRef.current,
        engine.levelId,
        isRotatedLandscapeRef.current
      );
      if (engine.handleCanvasClick(world.x, world.y)) {
        syncSnapshotNow();
      } else if (triggerInteractFallback) {
        inputRef.current.interactPressed = true;
      }
    },
    [syncSnapshotNow]
  );

  useEffect(() => {
    const onResize = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const isRotatedLandscape = screen === 'GAME' && viewportSize.w < viewportSize.h;
  isRotatedLandscapeRef.current = isRotatedLandscape;

  const overviewHeight =
    snapshot.levelId === 26
      ? 260
      : snapshot.levelId === 25
        ? 260
        : snapshot.levelId === 24
          ? 860
          : snapshot.levelId === 23
            ? 640
            : snapshot.levelId === 22
              ? 680
              : 760;

  const canvasLogicalHeight = cameraMode === 'OVERVIEW' ? overviewHeight : VIEWPORT_HEIGHT;

  // Fill 100% of the stage width & height dynamically (zero black side bars)
  useEffect(() => {
    if (screen !== 'GAME') return;
    const container = stageContainerRef.current;
    if (!container) return;

    const updateSize = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;
      const aspect = cw / ch;
      setCanvasLogicalWidth(Math.max(320, Math.round(canvasLogicalHeight * aspect)));
      if (engineRef.current) {
        engineRef.current.viewportAspect = aspect;
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [screen, canvasLogicalHeight, isRotatedLandscape, viewportSize]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'GAME') return;
      const code = e.code;
      const engine = engineRef.current;
      if (!engine) return;

      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }

      if (code === 'KeyR' && engine.status !== 'TITLE') {
        handleRestart();
        return;
      }

      if (code === 'KeyM') {
        handleToggleMute();
        return;
      }

      if (code === 'KeyF') {
        setCameraMode((prev) => (prev === 'FOLLOW' ? 'OVERVIEW' : 'FOLLOW'));
        return;
      }

      if (code === 'KeyP' || code === 'Escape') {
        if (showControls) {
          handleDismissControls();
          return;
        }
        if (showObjective) {
          handleCloseObjective();
          return;
        }
        if (engine.status === 'PLAYING' || engine.status === 'PAUSED') {
          handleTogglePause();
          return;
        }
      }

      if (code === 'Enter' && engine.status === 'TITLE') {
        handleStart();
        return;
      }

      if (code === 'ArrowLeft' || code === 'KeyA') keyInputRef.current.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') keyInputRef.current.right = true;
      if (code === 'ArrowUp' || code === 'KeyW') {
        if (!keyInputRef.current.up && !e.repeat) {
          inputRef.current.jumpPressed = true;
        }
        keyInputRef.current.up = true;
        keyInputRef.current.jumpHeld = true;
        crawlLatchedRef.current = false;
      }
      if (code === 'ArrowDown' || code === 'KeyS') keyInputRef.current.down = true;
      if (code === 'Space') {
        if (!e.repeat) inputRef.current.jumpPressed = true;
        keyInputRef.current.jumpHeld = true;
        crawlLatchedRef.current = false;
      }
      if (code === 'KeyE' && !e.repeat) inputRef.current.interactPressed = true;
      if (code === 'Digit1' && !e.repeat) inputRef.current.barKeyPressed = 0;
      if (code === 'Digit2' && !e.repeat) inputRef.current.barKeyPressed = 1;
      if (code === 'Digit3' && !e.repeat) inputRef.current.barKeyPressed = 2;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') keyInputRef.current.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') keyInputRef.current.right = false;
      if (code === 'ArrowUp' || code === 'KeyW') {
        keyInputRef.current.up = false;
        keyInputRef.current.jumpHeld = false;
      }
      if (code === 'ArrowDown' || code === 'KeyS') keyInputRef.current.down = false;
      if (code === 'Space') keyInputRef.current.jumpHeld = false;
    };

    const handleBlur = () => {
      keyInputRef.current = { left: false, right: false, up: false, down: false, jumpHeld: false };
      joyInputRef.current = { left: false, right: false, up: false, down: false };
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [
    screen,
    showControls,
    showObjective,
    handleCloseObjective,
    handleDismissControls,
    handleRestart,
    handleStart,
    handleToggleMute,
    handleTogglePause,
  ]);

  useEffect(() => {
    if (screen !== 'GAME') return;
    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;
    let lastStatus = engineRef.current?.status ?? 'TITLE';
    let lastSus = 0;
    let lastZone = 1;
    let lastLevel = engineRef.current?.levelId ?? 21;

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (swipeTimerRef.current > 0) {
        swipeTimerRef.current -= dt;
        if (swipeTimerRef.current <= 0) {
          swipeTimerRef.current = 0;
          swipeInputRef.current.left = false;
          swipeInputRef.current.right = false;
          swipeInputRef.current.up = false;
          swipeInputRef.current.jumpHeld = false;
        }
      }

      inputRef.current.left =
        keyInputRef.current.left || joyInputRef.current.left || swipeInputRef.current.left;
      inputRef.current.right =
        keyInputRef.current.right || joyInputRef.current.right || swipeInputRef.current.right;
      inputRef.current.up =
        keyInputRef.current.up || joyInputRef.current.up || swipeInputRef.current.up;
      inputRef.current.down =
        keyInputRef.current.down ||
        joyInputRef.current.down ||
        swipeInputRef.current.down ||
        crawlLatchedRef.current;
      inputRef.current.jumpHeld = keyInputRef.current.jumpHeld || swipeInputRef.current.jumpHeld;

      const engine = engineRef.current;
      const canvas = canvasRef.current;

      if (engine && canvas) {
        engine.update(dt, inputRef.current);

        inputRef.current.jumpPressed = false;
        inputRef.current.interactPressed = false;
        inputRef.current.barKeyPressed = null;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderGame(ctx, engine, cameraModeRef.current);
        }

        hudTimer += dt;
        const currentSnap = engine.getSnapshot();
        const immediateChange =
          currentSnap.status !== lastStatus ||
          currentSnap.sus !== lastSus ||
          currentSnap.zoneId !== lastZone ||
          currentSnap.levelId !== lastLevel;

        if (immediateChange || hudTimer >= 0.08) {
          hudTimer = 0;
          lastStatus = currentSnap.status;
          lastSus = currentSnap.sus;
          lastZone = currentSnap.zoneId;
          lastLevel = currentSnap.levelId;
          setSnapshot(currentSnap);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [screen]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const world = clientToWorldCoords(
      canvas,
      e.clientX,
      e.clientY,
      engine.cameraX,
      engine.cameraY,
      cameraMode,
      engine.levelId,
      isRotatedLandscape
    );
    const over = engine.handlePointerMove(world.x, world.y);
    setHoveringBar(over);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const world = clientToWorldCoords(
      canvas,
      e.clientX,
      e.clientY,
      engine.cameraX,
      engine.cameraY,
      cameraMode,
      engine.levelId,
      isRotatedLandscape
    );
    if (engine.handleCanvasClick(world.x, world.y)) {
      syncSnapshotNow();
    }
  };

  const triggerBarIndex = (barIdx: 0 | 1 | 2) => {
    inputRef.current.barKeyPressed = barIdx;
  };

  const triggerInteract = () => {
    inputRef.current.interactPressed = true;
  };

  if (screen === 'LEVEL_SELECT') {
    return (
      <LevelSelectScreen
        bestRecords={bestRecords}
        muted={muted}
        onToggleMute={handleToggleMute}
        onSelectLevel={(lvl) => handleSelectLevel(lvl, true)}
      />
    );
  }

  const isL22 = snapshot.levelId === 22;
  const isL23 = snapshot.levelId === 23;
  const isL24 = snapshot.levelId === 24;
  const isL25 = snapshot.levelId === 25;
  const isL26 = snapshot.levelId === 26;

  const zones = isL26
    ? L26_ZONES
    : isL25
      ? L25_ZONES
      : isL24
        ? L24_ZONES
        : isL23
          ? L23_ZONES
          : isL22
            ? L22_ZONES
            : L21_ZONES;

  const activeZone = zones.find((z) => z.id === snapshot.zoneId) ?? zones[0];
  const gradeInfo = getStealthGrade(snapshot.sus);
  const currentBest = bestRecords[snapshot.levelId];

  const levelTitle = isL26
    ? 'Level 26: Rescue Mission'
    : isL25
      ? 'Level 25: Nocturnal Town'
      : isL24
        ? 'Level 24: Outta the Mall'
        : isL23
          ? 'Level 23: Game in a Game 03'
          : isL22
            ? 'Level 22: Game in a Game 02'
            : 'Level 21: Game in a Game';

  const stageUnit = isL26
    ? 'Area'
    : isL25
      ? 'Area'
      : isL24
        ? 'Section'
        : isL23
          ? 'Stage'
          : isL22
            ? 'Flight'
            : 'Zone';

  return (
    <div
      className={
        isRotatedLandscape
          ? 'fixed top-0 origin-top-left rotate-90 bg-[#05070B] text-slate-100 flex flex-col overflow-hidden select-none'
          : 'relative h-[100dvh] w-full bg-[#05070B] text-slate-100 flex flex-col overflow-hidden select-none'
      }
      style={
        isRotatedLandscape
          ? {
              left: `${viewportSize.w}px`,
              width: `${viewportSize.h}px`,
              height: `${viewportSize.w}px`,
            }
          : undefined
      }
    >
      {/* Main Full-Bleed Landscape Game Viewport (no side black bars) */}
      <div
        ref={stageContainerRef}
        className="relative flex-1 w-full min-h-0 bg-[#04060A] overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          width={canvasLogicalWidth}
          height={canvasLogicalHeight}
          onPointerMove={handleCanvasPointerMove}
          onPointerDown={handleCanvasPointerDown}
          className={`block w-full h-full select-none ${
            hoveringBar ? 'cursor-pointer' : 'cursor-default'
          }`}
        />

        {/* Screenshot-Matched Floating Vintage Brass HUD */}
        <GameHud
          elapsedSeconds={snapshot.elapsed}
          sus={snapshot.sus}
          onHome={handleGoHome}
          onReplay={handleRestart}
          onObjective={handleOpenObjective}
        />

        {/* Contextual Action & Cover Banners */}
        {snapshot.levelId === 21 &&
          snapshot.status === 'PLAYING' &&
          snapshot.activeHideSetIndex !== null && (
            <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3 sm:px-4 py-1.5 sm:py-2 bg-[#110D07]/95 border border-[#D4A449]/85 rounded-lg flex flex-wrap items-center justify-center gap-2 shadow-xl max-w-[92vw]">
              <span className="text-xs font-semibold text-[#F6D57A] whitespace-nowrap">
                Lights Rushing · Set {snapshot.activeHideSetIndex + 1}/3
              </span>
              <span className="font-mono-tabular text-xs font-bold text-white">
                {snapshot.activeHideTimer.toFixed(1)}s
              </span>
              <div className="flex items-center gap-1">
                {([0, 1, 2] as const).map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => triggerBarIndex(idx)}
                    className="px-2.5 py-1 text-xs font-mono-tabular font-semibold bg-amber-500/25 hover:bg-amber-500/45 text-amber-100 border border-[#D4A449]/70 rounded cursor-pointer whitespace-nowrap"
                  >
                    Bar {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

        {snapshot.levelId === 21 &&
          snapshot.status === 'PLAYING' &&
          snapshot.crawlChaseActive &&
          snapshot.activeHideSetIndex === null && (
            <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 bg-[#1B0C0C]/95 border border-red-500/80 rounded-lg shadow-xl max-w-[90vw]">
              <span className="text-xs font-semibold text-red-200 whitespace-nowrap">
                Crawl Chase Active · Keep Moving Right
              </span>
            </div>
          )}

        {isL24 && snapshot.status === 'PLAYING' && snapshot.mallDoorDistractTimer > 0 && (
          <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 bg-[#0C1912]/95 border border-emerald-500/80 rounded-lg flex items-center gap-2.5 shadow-xl max-w-[90vw]">
            <span className="text-xs font-semibold text-emerald-200 whitespace-nowrap">
              Guard Distracted · Descend Ladder
            </span>
            <span className="font-mono-tabular text-xs font-bold text-white">
              {snapshot.mallDoorDistractTimer.toFixed(1)}s
            </span>
          </div>
        )}

        {isL24 && snapshot.status === 'PLAYING' && snapshot.mallChaseActive && (
          <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-[#1A0D0C]/95 border border-red-500/80 rounded-lg flex flex-wrap items-center justify-center gap-2 shadow-xl max-w-[92vw]">
            <span className="text-xs font-semibold text-red-200 whitespace-nowrap">
              Guard Chasing! Hide:
            </span>
            <div className="flex items-center gap-1">
              {(['Crate 1', 'Crate 2', 'Bin 3'] as const).map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => triggerBarIndex(idx as 0 | 1 | 2)}
                  className="px-2.5 py-1 text-xs font-mono-tabular font-semibold bg-amber-500/25 hover:bg-amber-500/45 text-amber-100 border border-[#D4A449]/70 rounded cursor-pointer whitespace-nowrap"
                >
                  [{idx + 1}] {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isL24 &&
          snapshot.status === 'PLAYING' &&
          !snapshot.mallChaseActive &&
          snapshot.mallDoorDistractTimer <= 0 &&
          snapshot.mallPromptText && (
            <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 bg-[#110D07]/95 border border-[#D4A449]/80 rounded-lg flex items-center gap-2.5 shadow-xl max-w-[92vw]">
              <span className="text-xs font-semibold text-[#F6D57A] truncate">
                {snapshot.mallPromptText}
              </span>
              {!snapshot.mallHiddenInSpot && (
                <button
                  type="button"
                  onClick={triggerInteract}
                  className="px-2.5 py-0.5 text-xs font-mono-tabular font-semibold bg-amber-500/25 hover:bg-amber-500/45 text-amber-100 border border-[#D4A449]/70 rounded cursor-pointer whitespace-nowrap shrink-0"
                >
                  Action [E]
                </button>
              )}
            </div>
          )}

        {isL25 && snapshot.status === 'PLAYING' && snapshot.townStalkerActive && (
          <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-[#1A0D0E]/95 border border-rose-500/80 rounded-lg flex flex-wrap items-center justify-center gap-2 shadow-xl max-w-[92vw]">
            <span className="text-xs font-semibold text-rose-200 whitespace-nowrap">
              {snapshot.townPromptText ?? 'Creepy Stalker! Hide:'}
            </span>
            <div className="flex items-center gap-1">
              {(['Tires', 'Oil Drum', 'Boxes'] as const).map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => triggerBarIndex(idx as 0 | 1 | 2)}
                  className="px-2.5 py-1 text-xs font-mono-tabular font-semibold bg-rose-500/25 hover:bg-rose-500/45 text-rose-100 border border-rose-400/70 rounded cursor-pointer whitespace-nowrap"
                >
                  [{idx + 1}] {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isL25 &&
          snapshot.status === 'PLAYING' &&
          !snapshot.townStalkerActive &&
          snapshot.townPromptText && (
            <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 bg-[#110D07]/95 border border-[#D4A449]/80 rounded-lg flex items-center gap-2.5 shadow-xl max-w-[92vw]">
              <span className="text-xs font-semibold text-[#F6D57A] truncate">
                {snapshot.townPromptText}
              </span>
              {!snapshot.townInBoat && (
                <button
                  type="button"
                  onClick={triggerInteract}
                  className="px-2.5 py-0.5 text-xs font-mono-tabular font-semibold bg-amber-500/25 hover:bg-amber-500/45 text-amber-100 border border-[#D4A449]/70 rounded cursor-pointer whitespace-nowrap shrink-0"
                >
                  Action [E]
                </button>
              )}
            </div>
          )}

        {isL26 && snapshot.status === 'PLAYING' && snapshot.rescueDogChasing && (
          <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-[#1A0D0E]/95 border border-rose-500/80 rounded-lg flex flex-wrap items-center justify-center gap-2 shadow-xl max-w-[92vw]">
            <span className="text-xs font-semibold text-rose-200 whitespace-nowrap">
              {snapshot.rescuePromptText ?? 'Dog Barking (+2% SUS)! Hide:'}
            </span>
            <div className="flex items-center gap-1">
              {(['Sack', 'Dustbin', 'Boxes'] as const).map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => triggerBarIndex(idx as 0 | 1 | 2)}
                  className="px-2.5 py-1 text-xs font-mono-tabular font-semibold bg-rose-500/25 hover:bg-rose-500/45 text-rose-100 border border-rose-400/70 rounded cursor-pointer whitespace-nowrap"
                >
                  [{idx + 1}] {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isL26 &&
          snapshot.status === 'PLAYING' &&
          !snapshot.rescueDogChasing &&
          snapshot.rescuePromptText && (
            <div className="absolute top-[74px] sm:top-4 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 bg-[#110D07]/95 border border-[#D4A449]/80 rounded-lg flex items-center gap-2.5 shadow-xl max-w-[92vw]">
              <span className="text-xs font-semibold text-[#F6D57A] truncate">
                {snapshot.rescuePromptText}
              </span>
              <button
                type="button"
                onClick={triggerInteract}
                className="px-2.5 py-0.5 text-xs font-mono-tabular font-semibold bg-amber-500/25 hover:bg-amber-500/45 text-amber-100 border border-[#D4A449]/70 rounded cursor-pointer whitespace-nowrap shrink-0"
              >
                Action [E]
              </button>
            </div>
          )}

        {/* Invisible Split-Screen Touch Surfaces (no visible buttons on screen) */}
        {snapshot.status === 'PLAYING' && !showObjective && !showControls && (
          <TouchControls
            hoveringClickable={hoveringBar}
            isRotatedLandscape={isRotatedLandscape}
            onLeftNavChange={handleLeftNavChange}
            onRightGestureStart={handleRightGestureStart}
            onRightGestureEnd={handleRightGestureEnd}
            onCanvasTapAt={handleCanvasTapAt}
            onCanvasHoverAt={(clientX, clientY) => {
              const canvas = canvasRef.current;
              const engine = engineRef.current;
              if (!canvas || !engine) return;
              const world = clientToWorldCoords(
                canvas,
                clientX,
                clientY,
                engine.cameraX,
                engine.cameraY,
                cameraModeRef.current,
                engine.levelId,
                isRotatedLandscapeRef.current
              );
              setHoveringBar(engine.handlePointerMove(world.x, world.y));
            }}
          />
        )}

        {/* PAUSED OVERLAY (when neither Objectives nor Controls is open) */}
        {snapshot.status === 'PAUSED' && !showObjective && !showControls && (
          <div className="absolute inset-0 z-30 bg-[#05070B]/80 backdrop-blur-[2px] flex items-center justify-center p-5">
            <div className="w-full max-w-sm bg-[#120E08] border border-[#D4A449]/70 rounded-xl p-6 text-center shadow-2xl">
              <h2 className="font-display text-3xl font-bold text-[#F6D57A]">Game Paused</h2>
              <p className="text-sm text-slate-300 mt-1.5">
                {stageUnit} {snapshot.zoneId} · {activeZone.title} · SUS {snapshot.sus}%
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="min-h-[44px] px-5 py-2 text-sm font-semibold text-[#120D05] bg-gradient-to-b from-[#E8BE67] to-[#A97524] hover:brightness-110 rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#F6D57A] bg-[#1D160D] border border-[#8E6524]/70 hover:bg-[#2A2013] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Replay
                </button>
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-300 bg-[#15120D] border border-slate-700 hover:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Home
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ENDGAME OVERLAY */}
        {snapshot.status === 'ENDGAME' && (
          <div className="absolute inset-0 z-30 bg-[#0A0506]/88 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-md bg-[#140D0B] border border-red-500/70 rounded-xl p-5 sm:p-6 shadow-2xl">
              <p className="text-xs font-mono-tabular text-red-400">Endgame Triggered</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                {snapshot.endgameReason === 'ENDGAME_DOG'
                  ? 'Bitten by the Alley Guard Dog'
                  : snapshot.endgameReason === 'ENDGAME_ALIEN_LIGHT'
                    ? 'Caught by Hovering Alien Light'
                    : snapshot.endgameReason === 'ENDGAME_STALKER'
                      ? 'Caught by the Creepy Stalker'
                      : snapshot.endgameReason === 'ENDGAME_GUARD'
                        ? isL25
                          ? 'Spotted by Patrol Guard'
                          : 'Spotted by Mall Guard'
                        : snapshot.endgameReason === 'ENDGAME_CHASE'
                          ? 'Caught in the Stairwell'
                          : snapshot.endgameReason === 'ENDGAME_FALL'
                            ? 'Fell During Top Crossing'
                            : snapshot.endgameReason === 'ENDGAME_LASER'
                              ? 'Hit the Endgame Laser'
                              : 'SUS Reached 100%'}
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {snapshot.endgameReason === 'ENDGAME_DOG'
                  ? 'You cannot pass the ferocious dog ahead on foot! Hop onto the crate box beside the wall and climb the wall rungs up to the rooftop.'
                  : snapshot.endgameReason === 'ENDGAME_ALIEN_LIGHT'
                    ? isL26 && snapshot.rescueKeeperFreed
                      ? 'The hovering alien light caught you or the Lighthouse Keeper! Hide behind the Trash Bins or wait inside the rungs until the beam sweeps clear.'
                      : 'Walking out onto an exposed terrace or failing to hide behind a Trash Bin put you directly inside the hovering alien light!'
                    : snapshot.endgameReason === 'ENDGAME_STALKER'
                      ? 'Climb the garage wall rungs immediately and hide behind the randomized Tires, Oil Drum, or Boxes before the stalker reaches you!'
                      : snapshot.endgameReason === 'ENDGAME_GUARD'
                        ? isL25
                          ? 'A perimeter or ladder guard caught you! Wait until he turns away before climbing the fence or descending House B.'
                          : 'A mall floor guard caught you in the open. Break the distraction vase or flower case first, and time every ladder and box sprint!'
                        : snapshot.endgameReason === 'ENDGAME_CHASE'
                          ? 'The balcony guard caught up before you hid behind the right crate or recycling bin.'
                          : snapshot.endgameReason === 'ENDGAME_FALL'
                            ? 'Dropping off the top crossing platforms in Level 23 triggers an immediate Endgame.'
                            : snapshot.endgameReason === 'ENDGAME_LASER'
                              ? 'Contact with the Endgame laser beam shuts down the cabinet run immediately.'
                              : isL26
                                ? 'Dog barks, the patrolling alley creep, the rooftop stalker, or alert thrown debris pushed SUS to 100% before you rescued the Keeper.'
                                : isL25
                                  ? 'Too many lights, searchlights, or barking alerts raised your suspicion to 100% before reaching the Lighthouse.'
                                  : isL24
                                    ? 'Too many passing lights, window guards, and broken vases raised suspicion to 100% before you escaped the mall.'
                                    : 'The lights and lasers raised your suspicion to maximum before you reached END.'}
              </p>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-800 text-xs font-mono-tabular">
                <div>
                  <span className="text-slate-400 block">{stageUnit} Reached</span>
                  <span className="text-base font-bold text-white mt-0.5 block">
                    {snapshot.zoneId} / {zones.length}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Final SUS</span>
                  <span className="text-base font-bold text-red-400 mt-0.5 block">
                    {snapshot.sus}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Time</span>
                  <span className="text-base font-bold text-white mt-0.5 block">
                    {formatTime(snapshot.elapsed)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#F6D57A] bg-[#1C150C] border border-[#8E6524]/70 hover:bg-[#291F11] rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Home className="w-4 h-4" aria-hidden="true" />
                  Levels
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Replay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VICTORY OVERLAY */}
        {snapshot.status === 'VICTORY' && (
          <div className="absolute inset-0 z-30 bg-[#05100D]/88 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-md bg-[#0E1612] border border-emerald-500/65 rounded-xl p-5 sm:p-6 shadow-2xl">
              <p className="text-xs font-mono-tabular text-emerald-400">
                {isL26
                  ? 'Level 26 Complete · Lighthouse Keeper Rescued!'
                  : isL25
                    ? 'Level 25 Complete · Reached the Lighthouse!'
                    : isL24
                      ? 'Level 24 Complete · Outta the Mall!'
                      : isL23
                        ? 'Level 23 Complete · Light Attacks Stopped!'
                        : isL22
                          ? 'Level 22 Complete · Second Minigame Cleared'
                          : 'Level 21 Complete · First Minigame Cleared'}
              </p>
              <div className="flex items-baseline justify-between gap-4 mt-1">
                <h2 className="font-display text-3xl font-bold text-white">Reached END</h2>
                <span className="font-display text-4xl font-bold text-emerald-400">
                  Rank {gradeInfo.grade}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {isL26
                  ? 'You freed the Lighthouse Keeper and slipped both of you out of Wrong Turn Alley past the hovering lights!'
                  : isL25
                    ? 'You rowed across the dark bay and reached the Lighthouse Keeper—time to warn everyone about the mysterious lights!'
                    : isL24
                      ? 'You slipped past every mall guard and made it out onto the street—next stop, the radio station!'
                      : isL23
                        ? 'You rode past every obstacle and broke the lights’ hold on the arcade.'
                        : gradeInfo.summary}
              </p>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-800 text-xs font-mono-tabular">
                <div>
                  <span className="text-slate-400 block">Clear Time</span>
                  <span className="text-base font-bold text-white mt-0.5 block">
                    {formatTime(snapshot.elapsed)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Final SUS</span>
                  <span className="text-base font-bold text-emerald-400 mt-0.5 block">
                    {snapshot.sus}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">
                    {isL26
                      ? 'Keeper Status'
                      : isL25
                        ? 'Searchlights'
                        : isL24
                          ? 'Vases Broken'
                          : isL23
                            ? 'Laser Hits'
                            : isL22
                              ? 'Falling Hits'
                              : 'Bars Hidden'}
                  </span>
                  <span className="text-base font-bold text-amber-300 mt-0.5 block">
                    {isL26
                      ? snapshot.rescueKeeperFreed
                        ? 'Freed'
                        : 'Lost'
                      : isL25
                        ? snapshot.laserHits
                        : isL24
                          ? snapshot.fallingHits
                          : isL23
                            ? snapshot.laserHits
                            : isL22
                              ? snapshot.fallingHits
                              : `${snapshot.hideSetsCleared} / 3`}
                  </span>
                </div>
              </div>

              {currentBest && (
                <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-300 font-mono-tabular flex items-center justify-between">
                  <span>Best Time: {formatTime(currentBest.bestTime)}</span>
                  <span>Lowest SUS: {currentBest.lowestSus}%</span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#F6D57A] bg-[#17130B] border border-[#8E6524]/70 hover:bg-[#251D11] rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Home className="w-4 h-4" aria-hidden="true" />
                  Levels
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Replay
                  </button>
                  {snapshot.levelId < 26 && (
                    <button
                      type="button"
                      onClick={() => handleSelectLevel((snapshot.levelId + 1) as LevelId, true)}
                      className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      Play Level {snapshot.levelId + 1}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Desktop Utility Strip below canvas */}
      {!isRotatedLandscape && (
        <footer className="hidden lg:flex items-center justify-between gap-4 px-5 h-10 bg-[#080A0F] border-t border-[#8E6524]/30 text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-2.5 font-mono-tabular whitespace-nowrap">
            <span className="text-[#F6D57A] font-semibold">{levelTitle}</span>
            <span aria-hidden="true">·</span>
            <span>
              {stageUnit} {snapshot.zoneId}/{zones.length}: {activeZone.shortTitle}
            </span>
          </div>

          <span className="font-mono-tabular text-slate-500 whitespace-nowrap">
            Move: A/D · Jump/Climb: W/Space · Duck: S · Action: E / 1-3 · Map: F · Replay: R
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCameraMode((prev) => (prev === 'FOLLOW' ? 'OVERVIEW' : 'FOLLOW'))}
              className="px-2.5 py-1 rounded border border-[#8E6524]/50 bg-[#141009] hover:text-[#F6D57A] text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              {cameraMode === 'OVERVIEW' ? 'Follow Cam' : 'Full Map'}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="px-2.5 py-1 rounded border border-[#8E6524]/50 bg-[#141009] hover:text-[#F6D57A] text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {muted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Muted
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Sound On
                </>
              )}
            </button>
          </div>
        </footer>
      )}

      {/* Spiral Objectives Notepad Drawer */}
      {showObjective && (
        <ObjectivesNotebook
          levelTitle={levelTitle}
          zones={zones}
          snapshot={snapshot}
          cameraMode={cameraMode}
          muted={muted}
          onClose={handleCloseObjective}
          onOpenControls={handleOpenControlsFromObjective}
          onToggleCameraMode={() =>
            setCameraMode((prev) => (prev === 'FOLLOW' ? 'OVERVIEW' : 'FOLLOW'))
          }
          onToggleMute={handleToggleMute}
          onGoHome={handleGoHome}
        />
      )}

      {/* Left/Right Hand Controls Parchment Overlay */}
      {showControls && (
        <ControlsOverlay
          dontShowAgain={dontShowControlsAgain}
          onToggleDontShowAgain={handleToggleDontShowAgain}
          onDismiss={handleDismissControls}
        />
      )}
    </div>
  );
}
