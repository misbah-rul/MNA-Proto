import React from 'react';
import { Eye, Gamepad2, Home, Volume2, VolumeX, X } from 'lucide-react';
import { CameraMode } from '../game/renderer';
import { GameSnapshot, ZoneInfo } from '../game/types';

interface ObjectivesNotebookProps {
  levelTitle: string;
  zones: ZoneInfo[];
  snapshot: GameSnapshot;
  cameraMode: CameraMode;
  muted: boolean;
  onClose: () => void;
  onOpenControls: () => void;
  onToggleCameraMode: () => void;
  onToggleMute: () => void;
  onGoHome: () => void;
}

export const ObjectivesNotebook: React.FC<ObjectivesNotebookProps> = ({
  levelTitle,
  zones,
  snapshot,
  cameraMode,
  muted,
  onClose,
  onOpenControls,
  onToggleCameraMode,
  onToggleMute,
  onGoHome,
}) => {
  const isL24 = snapshot.levelId === 24;
  const isL25 = snapshot.levelId === 25;
  const isL26 = snapshot.levelId === 26;

  // Show current objective first, or full ordered checklist with current clearly highlighted
  const activeZone = zones.find((z) => z.id === snapshot.zoneId) ?? zones[0];

  return (
    <div
      className="absolute inset-0 z-40 bg-black/55 backdrop-blur-[1.5px] flex items-start justify-end p-2.5 sm:p-4 pt-[70px] sm:pt-[82px]"
      onClick={onClose}
    >
      {/* Notebook Wrapper with protruding left tabs + top-left close button */}
      <div
        className="relative flex items-stretch max-h-[calc(100%-78px)] sm:max-h-[calc(100%-92px)] mr-1 sm:mr-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top-Left Close Button (X) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Objectives"
          className="absolute -left-9 sm:-left-11 top-0 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-md p-[2px] bg-gradient-to-b from-[#E8BE67] via-[#9E6E24] to-[#4A310C] shadow-[0_4px_12px_rgba(0,0,0,0.8)] active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <span className="w-full h-full rounded-[4px] bg-[#19130A] border border-[#D4A449]/60 flex items-center justify-center text-[#F6D57A] hover:text-white">
            <X className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.5} />
          </span>
        </button>

        {/* Left Protruding Side Index Tabs (Objectives / Controls) */}
        <div className="absolute -left-8 sm:-left-10 bottom-5 z-10 flex flex-col gap-2">
          {/* Active Objectives Compass Tab */}
          <button
            type="button"
            aria-label="Objectives Tab"
            className="w-8 sm:w-10 h-11 sm:h-12 rounded-l-md border-y border-l border-[#8E6524] shadow-[-3px_3px_8px_rgba(0,0,0,0.6)] flex items-center justify-center cursor-default"
            style={{
              background: 'linear-gradient(90deg, #E8C168 0%, #D4A449 100%)',
            }}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#2B1B09]" fill="currentColor">
              <path d="M12 2l2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2zm0 5.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z" />
            </svg>
          </button>

          {/* Controls Tab (Gamepad Icon) */}
          <button
            type="button"
            onClick={onOpenControls}
            aria-label="Open Controls Guide"
            title="Controls"
            className="w-8 sm:w-10 h-11 sm:h-12 rounded-l-md border-y border-l border-[#6E4E1E] bg-gradient-to-r from-[#5D4422] to-[#3B2B14] hover:from-[#7A592D] hover:to-[#4B3619] shadow-[-3px_3px_8px_rgba(0,0,0,0.6)] flex items-center justify-center text-[#D8C194] hover:text-[#F6D57A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <Gamepad2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Main Brass-Bound Spiral Notebook Body */}
        <div className="relative w-[290px] sm:w-[348px] md:w-[380px] rounded-lg p-[4px] bg-gradient-to-b from-[#9E7531] via-[#5C4016] to-[#3B270C] shadow-[0_14px_36px_rgba(0,0,0,0.88)] flex">
          {/* Aged Parchment Page */}
          <div
            className="relative flex-1 rounded-[5px] border border-[#7D5B27] overflow-hidden flex flex-col"
            style={{
              background:
                'radial-gradient(circle at 46% 36%, #E8D5A7 0%, #D9BE87 58%, #B9975B 100%)',
            }}
          >
            {/* Subtle aged vignette inner shadow */}
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(74,47,16,0.35)]" />

            {/* Notebook Title */}
            <div className="relative z-10 px-5 pt-4 pb-2 border-b border-[#5C3D18]/45 text-center">
              <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-wide text-[#2A1908]">
                Objectives
              </h2>
              <p className="text-[11px] font-mono-tabular text-[#5A3B19] -mt-0.5 truncate">
                {levelTitle} · Stage {snapshot.zoneId}/{zones.length}
              </p>
            </div>

            {/* Scrollable Objectives Checklist */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-3 space-y-2.5">
              {/* Highlighted Current Objective */}
              <div className="pb-2.5 border-b border-[#5C3D18]/40">
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-1 w-3.5 h-3.5 rounded-full border-2 border-[#4A2E11] bg-[#F5E3B8] shrink-0 shadow-inner"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#221205] leading-snug">
                      {activeZone.title}
                    </p>
                    <p className="text-xs text-[#3F2710] leading-relaxed mt-0.5">
                      {activeZone.tip}
                    </p>

                    {snapshot.levelId === 21 && snapshot.zoneId === 7 && (
                      <p className="mt-1 text-[11px] font-mono-tabular font-semibold text-[#7A3808]">
                        Hidden Ladder:{' '}
                        {snapshot.hiddenLadderRevealed
                          ? 'Revealed (Climb Left Wall)'
                          : 'Land on Bottom-Right Pad'}
                      </p>
                    )}
                    {isL24 && snapshot.mallDoorDistractTimer > 0 && (
                      <p className="mt-1 text-[11px] font-mono-tabular font-semibold text-[#165A32]">
                        Guard Distracted: {snapshot.mallDoorDistractTimer.toFixed(1)}s left
                      </p>
                    )}
                    {isL25 && (
                      <p className="mt-1 text-[11px] font-mono-tabular font-semibold text-[#4B2C0A]">
                        Boat Oar: {snapshot.townHasOar ? 'Collected' : 'Dock 2nd Floor'} · Dog:{' '}
                        {snapshot.townDogFed ? 'Fed' : snapshot.townDogFollowing ? 'Barking' : 'Waiting'}
                      </p>
                    )}
                    {isL26 && (
                      <p className="mt-1 text-[11px] font-mono-tabular font-semibold text-[#6F1D1B]">
                        Lights: {snapshot.rescueLightsOn ? 'ON' : 'OFF'} · Key:{' '}
                        {snapshot.rescueHasKey ? 'Collected' : 'Rooftop'} · Keeper:{' '}
                        {snapshot.rescueKeeperFreed ? 'Following' : 'Tied Up'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Full Level Route List */}
              <ol className="space-y-1.5 pr-3">
                {zones.map((z) => {
                  const isDone = z.id < snapshot.zoneId;
                  const isCurrent = z.id === snapshot.zoneId;
                  return (
                    <li
                      key={z.id}
                      className={`flex items-start gap-2.5 pb-1.5 border-b border-[#5C3D18]/20 text-xs ${
                        isCurrent
                          ? 'font-bold text-[#221205]'
                          : isDone
                            ? 'text-[#6A5030] line-through decoration-[#6A5030]/60'
                            : 'text-[#422A12]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-3 h-3 rounded-full border shrink-0 flex items-center justify-center ${
                          isDone
                            ? 'border-[#4D3417] bg-[#4D3417]'
                            : isCurrent
                              ? 'border-[#2D1A08] bg-[#E8C168]'
                              : 'border-[#6E4D26] bg-[#C9AE79]/60'
                        }`}
                        aria-hidden="true"
                      >
                        {isDone && <span className="w-1.5 h-1.5 rounded-full bg-[#E8D5A7]" />}
                      </span>
                      <span className="leading-snug">
                        {String(z.id).padStart(2, '0')}. {z.title}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Bottom Utility Controls & Emblem */}
            <div className="relative z-10 px-4 py-2.5 border-t border-[#5C3D18]/35 bg-[#C5A46B]/35 flex flex-wrap items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={onToggleCameraMode}
                className="min-h-[36px] px-2.5 py-1 rounded border border-[#5C3D18]/60 bg-[#E7D4A7]/70 hover:bg-[#F3E3BD] text-[#2A1908] text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                {cameraMode === 'OVERVIEW' ? 'Follow Cam' : 'Full Map'}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className="min-h-[36px] px-2.5 py-1 rounded border border-[#5C3D18]/60 bg-[#E7D4A7]/70 hover:bg-[#F3E3BD] text-[#2A1908] text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {muted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    Muted
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Sound
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[36px] px-2.5 py-1 rounded border border-[#5C3D18]/60 bg-[#E7D4A7]/70 hover:bg-[#F3E3BD] text-[#2A1908] text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                Levels
              </button>
            </div>
          </div>

          {/* Right Spine Spiral Wire Rings */}
          <div
            className="pointer-events-none absolute -right-1.5 inset-y-4 flex flex-col justify-between py-1 z-20"
            aria-hidden="true"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <span
                key={idx}
                className="w-4 h-2.5 rounded-full bg-gradient-to-r from-[#4A3214] via-[#D8AC59] to-[#2B1B09] border border-[#1E1205]/80 shadow-sm"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
