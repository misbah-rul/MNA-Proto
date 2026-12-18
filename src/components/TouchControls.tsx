import React, { useRef } from 'react';

export type RightGesture = 'UP' | 'DOWN';

interface TouchControlsProps {
  onLeftNavChange: (dx: number, dy: number) => void;
  onRightGestureStart: (gesture: RightGesture) => void;
  onRightGestureEnd: (gesture: RightGesture) => void;
  onCanvasTapAt: (clientX: number, clientY: number, triggerInteractFallback: boolean) => void;
  onCanvasHoverAt?: (clientX: number, clientY: number) => void;
  hoveringClickable?: boolean;
  isRotatedLandscape?: boolean;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onLeftNavChange,
  onRightGestureStart,
  onRightGestureEnd,
  onCanvasTapAt,
  onCanvasHoverAt,
  hoveringClickable = false,
  isRotatedLandscape = false,
}) => {
  const leftPointer = useRef<{
    id: number;
    startX: number;
    startY: number;
    startTime: number;
    moved: boolean;
  } | null>(null);

  const rightPointer = useRef<{
    id: number;
    startX: number;
    startY: number;
    gesture: RightGesture | null;
  } | null>(null);

  const toLogicalPoint = (clientX: number, clientY: number) => {
    if (!isRotatedLandscape) return { x: clientX, y: clientY };
    return { x: clientY, y: window.innerWidth - clientX };
  };

  const isGestureActiveDevice = (e: React.PointerEvent) =>
    e.pointerType !== 'mouse' || isRotatedLandscape || window.innerWidth < 1024;

  // Left half: invisible left/right (and ladder up/down) navigation surface
  const handleLeftDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGestureActiveDevice(e)) {
      onCanvasTapAt(e.clientX, e.clientY, false);
      return;
    }
    e.preventDefault();
    if (leftPointer.current) return;
    const pt = toLogicalPoint(e.clientX, e.clientY);
    leftPointer.current = {
      id: e.pointerId,
      startX: pt.x,
      startY: pt.y,
      startTime: performance.now(),
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleLeftMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGestureActiveDevice(e)) {
      onCanvasHoverAt?.(e.clientX, e.clientY);
      return;
    }
    const active = leftPointer.current;
    if (!active || active.id !== e.pointerId) return;
    const pt = toLogicalPoint(e.clientX, e.clientY);
    const dx = pt.x - active.startX;
    const dy = pt.y - active.startY;
    if (Math.hypot(dx, dy) >= 10) {
      active.moved = true;
    }
    const normX = Math.max(-1, Math.min(1, dx / 28));
    const normY = Math.max(-1, Math.min(1, dy / 34));
    onLeftNavChange(normX, normY);
  };

  const handleLeftUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = leftPointer.current;
    if (!active || active.id !== e.pointerId) return;
    const elapsed = performance.now() - active.startTime;
    const wasTap = !active.moved && elapsed < 220;
    leftPointer.current = null;
    onLeftNavChange(0, 0);
    if (wasTap) {
      onCanvasTapAt(e.clientX, e.clientY, false);
    }
  };

  // Right half: invisible swipe up = Jump, tap = Collect/Hide/Interact, swipe down = Crawl
  const handleRightDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGestureActiveDevice(e)) {
      onCanvasTapAt(e.clientX, e.clientY, false);
      return;
    }
    e.preventDefault();
    if (rightPointer.current) return;
    const pt = toLogicalPoint(e.clientX, e.clientY);
    rightPointer.current = {
      id: e.pointerId,
      startX: pt.x,
      startY: pt.y,
      gesture: null,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRightMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGestureActiveDevice(e)) {
      onCanvasHoverAt?.(e.clientX, e.clientY);
      return;
    }
    const active = rightPointer.current;
    if (!active || active.id !== e.pointerId) return;
    const pt = toLogicalPoint(e.clientX, e.clientY);
    const dy = pt.y - active.startY;

    if (!active.gesture) {
      if (dy <= -22) {
        active.gesture = 'UP';
        onRightGestureStart('UP');
      } else if (dy >= 22) {
        active.gesture = 'DOWN';
        onRightGestureStart('DOWN');
      }
    }
  };

  const handleRightUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = rightPointer.current;
    if (!active || active.id !== e.pointerId) return;
    const gesture = active.gesture;
    rightPointer.current = null;

    if (!gesture) {
      onCanvasTapAt(e.clientX, e.clientY, true);
    } else {
      onRightGestureEnd(gesture);
    }
  };

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-10 flex select-none ${
        hoveringClickable ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div
        onPointerDown={handleLeftDown}
        onPointerMove={handleLeftMove}
        onPointerUp={handleLeftUp}
        onPointerCancel={handleLeftUp}
        aria-label="Left half navigation zone"
        className="pointer-events-auto w-1/2 h-full touch-none bg-transparent"
      />
      <div
        onPointerDown={handleRightDown}
        onPointerMove={handleRightMove}
        onPointerUp={handleRightUp}
        onPointerCancel={handleRightUp}
        aria-label="Right half jump, crawl, and interact zone"
        className="pointer-events-auto w-1/2 h-full touch-none bg-transparent"
      />
    </div>
  );
};
