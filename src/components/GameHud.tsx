import React from 'react';

interface GameHudProps {
  elapsedSeconds: number;
  sus: number;
  onHome: () => void;
  onReplay: () => void;
  onObjective: () => void;
  hasUnreadObjective?: boolean;
}

export const GameHud: React.FC<GameHudProps> = ({
  elapsedSeconds,
  sus,
  onHome,
  onReplay,
  onObjective,
}) => {
  const clampedSus = Math.max(0, Math.min(100, Math.round(sus)));
  const isCritical = clampedSus >= 70;
  const displaySeconds = Math.floor(elapsedSeconds);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-2 sm:p-3.5 md:p-4 select-none">
      {/* Top-Left Cluster: Vintage Brass Stopwatch + Home + Replay */}
      <div className="pointer-events-auto flex flex-col items-center gap-1.5 sm:gap-2.5 origin-top-left scale-[0.82] sm:scale-95 md:scale-100">
        {/* Vintage Stopwatch Timer */}
        <div
          className="relative flex flex-col items-center"
          aria-label={`Elapsed time ${displaySeconds} seconds`}
        >
          {/* Brass Winding Crown */}
          <div className="w-3.5 h-1.5 rounded-t-sm bg-gradient-to-r from-[#8A6121] via-[#F2D17B] to-[#7D551A] border border-[#3E2A0B] shadow-sm" />
          <div className="w-2 h-1 bg-gradient-to-r from-[#7D551A] via-[#D8AD52] to-[#6B4713]" />

          {/* Circular Watch Bezel */}
          <div className="-mt-0.5 relative w-[58px] h-[58px] sm:w-[66px] sm:h-[66px] rounded-full p-[3px] bg-gradient-to-b from-[#F5D67B] via-[#BA852F] to-[#5E3E11] shadow-[0_6px_16px_rgba(0,0,0,0.75)]">
            <div className="w-full h-full rounded-full p-[2px] bg-[#1D150A] border border-[#4D3410]">
              <div
                className="relative w-full h-full rounded-full flex items-center justify-center border-2 border-[#E6B85C]/90 shadow-[inset_0_0_12px_rgba(245,196,81,0.35)]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, #241C0F 0%, #110D07 72%, #090704 100%)',
                }}
              >
                {/* Subtle dial ticks */}
                <svg
                  viewBox="0 0 64 64"
                  className="absolute inset-0 w-full h-full opacity-55"
                  aria-hidden="true"
                >
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const angle = (idx * 30 * Math.PI) / 180;
                    const x1 = 32 + Math.cos(angle) * 24;
                    const y1 = 32 + Math.sin(angle) * 24;
                    const x2 = 32 + Math.cos(angle) * 27;
                    const y2 = 32 + Math.sin(angle) * 27;
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#E5B95C"
                        strokeWidth={idx % 3 === 0 ? '1.6' : '0.9'}
                      />
                    );
                  })}
                </svg>

                <span className="relative z-10 font-display text-lg sm:text-xl font-bold tracking-tight text-[#F6D57A] font-mono-tabular drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  {displaySeconds}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Home Button */}
        <button
          type="button"
          onClick={onHome}
          aria-label="Return to Level Select"
          title="Level Select (Home)"
          className="group relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl p-[2px] bg-gradient-to-b from-[#E8BE67] via-[#9E6E24] to-[#4A310C] shadow-[0_5px_12px_rgba(0,0,0,0.75)] active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <div className="w-full h-full rounded-[10px] bg-gradient-to-b from-[#20190F] to-[#110D08] border border-[#D4A449]/60 flex items-center justify-center group-hover:from-[#2B2114] group-hover:to-[#17120B] transition-colors">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="brassHomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FCE094" />
                  <stop offset="55%" stopColor="#D49E3D" />
                  <stop offset="100%" stopColor="#8F621B" />
                </linearGradient>
              </defs>
              <path
                d="M12 3.2 3.3 10.6a.9.9 0 0 0 .58 1.58H5.5v7.32c0 .55.45 1 1 1h3.7v-4.9c0-.95.8-1.7 1.8-1.7s1.8.75 1.8 1.7v4.9h3.7c.55 0 1-.45 1-1v-7.32h1.62a.9.9 0 0 0 .58-1.58L12 3.2Z"
                fill="url(#brassHomeGrad)"
                stroke="#402B0B"
                strokeWidth="0.7"
              />
            </svg>
          </div>
        </button>

        {/* Replay Button */}
        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay Level"
          title="Replay Level (R)"
          className="group relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl p-[2px] bg-gradient-to-b from-[#E8BE67] via-[#9E6E24] to-[#4A310C] shadow-[0_5px_12px_rgba(0,0,0,0.75)] active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <div className="w-full h-full rounded-[10px] bg-gradient-to-b from-[#20190F] to-[#110D08] border border-[#D4A449]/60 flex items-center justify-center group-hover:from-[#2B2114] group-hover:to-[#17120B] transition-colors">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="brassReplayGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FCE094" />
                  <stop offset="55%" stopColor="#D49E3D" />
                  <stop offset="100%" stopColor="#8F621B" />
                </linearGradient>
              </defs>
              <path
                d="M12 4.5a7.5 7.5 0 1 1-6.95 4.72.9.9 0 0 1 1.67.68A5.7 5.7 0 1 0 12 6.3h-.45l1.35 1.35a.85.85 0 0 1-1.2 1.2L8.9 6.05a.85.85 0 0 1 0-1.2l2.8-2.8a.85.85 0 1 1 1.2 1.2L11.6 4.5h.4Z"
                fill="url(#brassReplayGrad)"
                stroke="#402B0B"
                strokeWidth="0.45"
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Top-Right Cluster: Brass SUS Meter + Siren + Notepad Objective Button */}
      <div className="pointer-events-auto flex flex-col items-end gap-2 sm:gap-2.5 origin-top-right scale-[0.84] sm:scale-95 md:scale-100">
        {/* SUS Meter Frame */}
        <div
          className="relative flex items-center rounded-md p-[2px] bg-gradient-to-b from-[#F0CA73] via-[#A97524] to-[#52360D] shadow-[0_6px_16px_rgba(0,0,0,0.78)]"
          role="progressbar"
          aria-valuenow={clampedSus}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Suspicion meter ${clampedSus}%`}
        >
          <div className="relative flex items-center w-[206px] sm:w-[270px] md:w-[300px] h-7 sm:h-8 rounded-[4px] bg-[#120E08] border border-[#D4A449]/60 px-1.5 py-1 gap-1.5">
            {/* Inner Bar Track */}
            <div className="relative flex-1 h-full rounded-[3px] overflow-hidden border border-[#8E6524]/90 bg-gradient-to-b from-[#17D958] via-[#10C24A] to-[#0A7D30] shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]">
              {/* Suspicion Orange/Red Fill from Left */}
              <div
                className="h-full transition-[width] duration-150 ease-out relative"
                style={{
                  width: `${clampedSus}%`,
                  background: isCritical
                    ? 'linear-gradient(180deg, #FB7185 0%, #EF4444 45%, #B91C1C 100%)'
                    : 'linear-gradient(180deg, #FDBA4D 0%, #EA580C 52%, #B93808 100%)',
                  boxShadow: clampedSus > 0 ? '2px 0 8px rgba(0,0,0,0.55)' : 'none',
                }}
              />

              {/* Glossy top sheen */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[35%] bg-gradient-to-b from-white/25 to-transparent" />

              {/* Brass Divider Tick Marks (25%, 50%, 75%) */}
              <div className="pointer-events-none absolute inset-y-0 left-1/4 w-[1.5px] bg-[#E8BE67]/85 shadow-[0_0_2px_rgba(0,0,0,0.8)]" />
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1.5px] bg-[#E8BE67]/85 shadow-[0_0_2px_rgba(0,0,0,0.8)]" />
              <div className="pointer-events-none absolute inset-y-0 left-3/4 w-[1.5px] bg-[#E8BE67]/85 shadow-[0_0_2px_rgba(0,0,0,0.8)]" />

              {/* Current SUS % Text */}
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] sm:text-xs font-bold font-mono-tabular text-[#FFF8E1] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                {clampedSus}%
              </span>

              {/* 100% Cap Marker */}
              <span className="pointer-events-none absolute right-1.5 top-[1px] text-[9px] font-bold font-mono-tabular text-[#FFF5D6]/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                100%
              </span>
            </div>

            {/* Right Red Beacon Siren Dome */}
            <div
              className={`relative w-6 h-full rounded-[3px] bg-[#1D0D0C] border border-[#8E6524]/80 flex items-center justify-center shrink-0 ${
                isCritical ? 'animate-pulse' : ''
              }`}
              aria-hidden="true"
            >
              <div
                className="w-3.5 h-4 rounded-t-full rounded-b-[2px] border border-[#FCA5A5]/45"
                style={{
                  background: isCritical
                    ? 'radial-gradient(circle at 42% 35%, #FECACA 0%, #EF4444 45%, #7F1D1D 100%)'
                    : 'radial-gradient(circle at 42% 35%, #FCA5A5 0%, #DC2626 52%, #5C1111 100%)',
                  boxShadow: isCritical
                    ? '0 0 12px rgba(239,68,68,0.95)'
                    : '0 0 6px rgba(220,38,38,0.6)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Spiral Notepad Objective Button */}
        <button
          type="button"
          onClick={onObjective}
          aria-label="Open Objectives and Controls"
          title="Objectives, Map & Settings"
          className="group relative w-12 h-14 sm:w-[54px] sm:h-[60px] cursor-pointer active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {/* Spiral Binding Rings at Top */}
          <div className="relative z-10 flex items-center justify-between px-1.5 -mb-1.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <span
                key={idx}
                className="w-[4px] h-[9px] rounded-full bg-gradient-to-b from-[#6B7280] via-[#1F2937] to-[#090D16] border border-black/80 shadow-sm"
              />
            ))}
          </div>

          {/* Parchment Page Body */}
          <div
            className="relative w-full h-[46px] sm:h-[52px] rounded-b-md rounded-t-[3px] border border-[#5C492B] shadow-[0_6px_14px_rgba(0,0,0,0.75)] flex items-center justify-center overflow-hidden"
            style={{
              background:
                'linear-gradient(165deg, #E5D7B8 0%, #D3C09A 58%, #B29A6E 100%)',
            }}
          >
            {/* Subtle paper curl / bottom fold line */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-t from-[#6F5A38]/45 to-transparent" />

            {/* Crosshair Target Icon */}
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 sm:w-7 sm:h-7 text-[#1B150D] group-hover:scale-105 transition-transform"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.9" />
              <circle cx="14" cy="14" r="2.2" fill="currentColor" />
              <path
                d="M14 3.5v4M14 20.5v4M3.5 14h4M20.5 14h4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
};
