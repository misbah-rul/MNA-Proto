import React from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { BestRecord, LevelId } from '../game/types';

export interface LevelMeta {
  id: LevelId;
  title: string;
  setting: string;
  stagesCount: number;
  summary: string;
}

export const LEVELS_CATALOG: LevelMeta[] = [
  {
    id: 21,
    title: 'Game in a Game',
    setting: 'Arcade Cabinet 01',
    stagesCount: 8,
    summary:
      'Pulled inside the cabinet, dodge glowing lights, blinking lasers, crawl-space chases, and hideable bar ambushes.',
  },
  {
    id: 22,
    title: 'Game in a Game 02',
    setting: 'Arcade Cabinet 02',
    stagesCount: 5,
    summary:
      'Climb five flights of stairs while falling, stair-rolling, and hovering lights sweep down toward START.',
  },
  {
    id: 23,
    title: 'Game in a Game 03',
    setting: 'Arcade Cabinet 03',
    stagesCount: 5,
    summary:
      'Hop your bike across lifts, trenches, patrolling beams, and Endgame traps to break the lights’ hold.',
  },
  {
    id: 24,
    title: 'Outta the Mall',
    setting: 'Mall Back Wall',
    stagesCount: 10,
    summary:
      'Climb down the back facade past window guards, passing lights, fragile vases, and a stairwell chase.',
  },
  {
    id: 25,
    title: 'Nocturnal Town',
    setting: 'Streets & Ocean',
    stagesCount: 9,
    summary:
      'Slip out past patrol guards, searchlights, a garage stalker, and a stray dog to row across to the Lighthouse.',
  },
  {
    id: 26,
    title: 'Rescue Mission',
    setting: 'Wrong Turn Alley',
    stagesCount: 11,
    summary:
      'Follow the Keeper’s note into Wrong Turn Alley, grab the rooftop Key, dodge hovering lights, and free him.',
  },
];

function formatBestTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

interface LevelSelectScreenProps {
  bestRecords: Record<LevelId, BestRecord | null>;
  muted: boolean;
  onToggleMute: () => void;
  onSelectLevel: (levelId: LevelId) => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  bestRecords,
  muted,
  onToggleMute,
  onSelectLevel,
}) => {
  return (
    <div
      className="min-h-[100dvh] w-full text-slate-100 flex flex-col"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, #1C160C 0%, #090C14 55%, #05070B 100%)',
      }}
    >
      {/* Top Bar (3-zone clean header) */}
      <header className="sticky top-0 z-30 border-b border-[#8E6524]/40 bg-[#0A0C12]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <span className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#F6D57A] whitespace-nowrap shrink-0">
            Nightfall Escape
          </span>

          <span className="hidden md:inline text-xs text-slate-400 font-mono-tabular whitespace-nowrap">
            Select Stage 21 – 26
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#8E6524]/70 bg-[#15110B] hover:bg-[#221B11] text-xs font-medium text-[#F3D88C] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
                Muted
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Sound On
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <div className="max-w-2xl mb-5 sm:mb-7">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
            Choose Your Level
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Pick any stage below to jump right in. Keep suspicion under 100% and avoid Endgame traps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LEVELS_CATALOG.map((lvl) => {
            const best = bestRecords[lvl.id];
            return (
              <article
                key={lvl.id}
                className="group relative flex flex-col justify-between rounded-xl border border-[#8E6524]/50 bg-[#110F0B]/90 hover:border-[#D4A449]/90 transition-colors p-4 sm:p-5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#D4A449] font-mono-tabular">
                    <span>Level {lvl.id}</span>
                    <span className="text-slate-400">
                      {lvl.setting} · {lvl.stagesCount} Stages
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-white mt-1.5 leading-snug">
                    {lvl.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed mt-2">{lvl.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#8E6524]/30 flex items-center justify-between gap-3">
                  <div className="text-xs font-mono-tabular text-slate-400 truncate">
                    {best ? (
                      <span className="text-emerald-400">
                        Best {formatBestTime(best.bestTime)} · {best.lowestSus}% SUS
                      </span>
                    ) : (
                      <span>Not cleared yet</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectLevel(lvl.id)}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-gradient-to-b from-[#D9A441] to-[#9B6B1E] hover:from-[#E8B857] hover:to-[#AE7924] text-[#120D05] font-semibold text-sm flex items-center gap-1.5 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-amber-300"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    Play
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
};
