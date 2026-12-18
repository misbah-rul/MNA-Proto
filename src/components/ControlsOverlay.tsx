import React from 'react';

interface ControlsOverlayProps {
  dontShowAgain: boolean;
  onToggleDontShowAgain: () => void;
  onDismiss: () => void;
}

const ActionCircleBadge: React.FC<{ arrow?: 'up' | 'down' }> = ({ arrow }) => (
  <div className="flex items-center gap-1.5 shrink-0">
    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full p-[2px] bg-gradient-to-b from-[#E5BA60] via-[#9E6E24] to-[#4A310C] shadow-sm">
      <div className="w-full h-full rounded-full bg-[#120C06] border border-[#D4A449]/60" />
    </div>
    {arrow && (
      <svg
        viewBox="0 0 20 20"
        className={`w-4 h-4 text-[#2C180B] ${arrow === 'up' ? '-rotate-90' : 'rotate-90'}`}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M3 8.5h9.2L9.4 5.7a1 1 0 1 1 1.4-1.4l4.8 4.8a1 1 0 0 1 0 1.4l-4.8 4.8a1 1 0 0 1-1.4-1.4l2.8-2.8H3a1 1 0 1 1 0-2Z" />
      </svg>
    )}
  </div>
);

export const ControlsOverlay: React.FC<ControlsOverlayProps> = ({
  dontShowAgain,
  onToggleDontShowAgain,
  onDismiss,
}) => {
  return (
    <div
      className="absolute inset-0 z-50 overflow-hidden flex flex-col items-center justify-between px-4 py-2.5 sm:py-4 select-none"
      style={{
        background:
          'radial-gradient(ellipse at center, rgba(240, 224, 192, 0.96) 0%, rgba(223, 200, 159, 0.94) 58%, rgba(62, 43, 22, 0.93) 100%)',
      }}
    >
      {/* Top Ornamental Title */}
      <div className="w-full max-w-3xl flex flex-col items-center shrink-0">
        <div className="flex items-center gap-3 text-[#4A2210]">
          <span className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent to-[#6E3E1E]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#421B0D]">
            Controls
          </h2>
          <span className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-l from-transparent to-[#6E3E1E]" />
        </div>
        <div className="mt-1 w-full max-w-sm sm:max-w-md h-[1.5px] bg-gradient-to-r from-transparent via-[#7A4D24]/75 to-transparent" />
      </div>

      {/* Non-Scrollable Landscape 2-Column Split: Left Side / Right Side */}
      <div className="w-full max-w-3xl grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8 min-h-0">
        {/* Left Side */}
        <div className="flex flex-col items-center text-center">
          <p className="font-display text-lg sm:text-2xl font-semibold text-[#472512]">
            Left Side
          </p>

          <div className="my-1.5 sm:my-3 relative w-28 h-20 sm:w-32 sm:h-24 flex items-center justify-center">
            <svg viewBox="0 0 140 100" className="w-full h-full text-[#2B170A]" aria-hidden="true">
              <path
                d="M12 50 L28 38 L28 45 L46 45 L46 55 L28 55 L28 62 Z"
                fill="#2B170A"
                stroke="#C69745"
                strokeWidth="1"
              />
              <path
                d="M128 50 L112 38 L112 45 L94 45 L94 55 L112 55 L112 62 Z"
                fill="#2B170A"
                stroke="#C69745"
                strokeWidth="1"
              />
              <path
                d="M70 10 L62 22 L67 22 L67 30 L73 30 L73 22 L78 22 Z"
                fill="#2B170A"
                opacity="0.55"
              />
              <path
                d="M70 90 L62 78 L67 78 L67 70 L73 70 L73 78 L78 78 Z"
                fill="#2B170A"
                opacity="0.55"
              />
            </svg>
            <div className="absolute w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[3px] bg-gradient-to-b from-[#F0CA73] via-[#9E6E24] to-[#4A310C] shadow-lg">
              <div className="w-full h-full rounded-full bg-[#120C06] border border-[#D4A449]/70" />
            </div>
          </div>

          <p className="font-display text-base sm:text-xl font-bold text-[#3D1F0E] leading-tight">
            Drag Left / Right to Move
          </p>
          <p className="text-[11px] sm:text-xs text-[#5A3B19] mt-0.5">
            Drag Up / Down on ladders
          </p>
        </div>

        {/* Center Ornamental Vertical Divider */}
        <div className="flex flex-col items-center justify-center h-36 sm:h-44" aria-hidden="true">
          <div className="w-[1px] flex-1 bg-gradient-to-b from-transparent via-[#7A4D24]/70 to-[#7A4D24]/70" />
          <span className="my-1.5 w-2.5 h-2.5 rotate-45 border border-[#7A4D24] bg-[#D8BC87]" />
          <div className="w-[1px] flex-1 bg-gradient-to-t from-transparent via-[#7A4D24]/70 to-[#7A4D24]/70" />
        </div>

        {/* Right Side */}
        <div className="flex flex-col items-start justify-center">
          <p className="font-display text-lg sm:text-2xl font-semibold text-[#472512] self-center mb-2 sm:mb-3">
            Right Side
          </p>

          <ul className="space-y-2 sm:space-y-3 text-xs sm:text-base font-semibold text-[#3B1E0D]">
            <li className="flex items-center gap-2 sm:gap-3">
              <ActionCircleBadge />
              <span>Tap to Collect, Hide, or Interact</span>
            </li>
            <li className="flex items-center gap-2 sm:gap-3">
              <ActionCircleBadge arrow="up" />
              <span>Swipe up to Jump</span>
            </li>
            <li className="flex items-center gap-2 sm:gap-3">
              <ActionCircleBadge arrow="down" />
              <span>Swipe down to Crawl</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom GOT IT CTA + Don't Show Again */}
      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[42px] px-8 sm:px-12 py-1.5 rounded-full p-[3px] bg-gradient-to-b from-[#F0CA73] via-[#A97524] to-[#4A310C] shadow-[0_8px_20px_rgba(0,0,0,0.45)] active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <span className="flex items-center justify-center px-5 py-1 rounded-full bg-gradient-to-b from-[#13292D] via-[#0B191C] to-[#061012] border border-[#D4A449]/65 font-display text-lg sm:text-xl font-bold tracking-wider text-[#F6D57A]">
            GOT IT
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleDontShowAgain}
          className="min-h-[34px] px-3 py-0.5 flex items-center gap-2 text-xs sm:text-sm font-medium text-[#472512] hover:text-[#231006] cursor-pointer"
        >
          <span
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-2 border-[#7A511D] flex items-center justify-center transition-colors ${
              dontShowAgain ? 'bg-[#D9A441]' : 'bg-[#D8BC87]/50'
            }`}
            aria-hidden="true"
          >
            {dontShowAgain && <span className="w-1.5 h-1.5 rounded-full bg-[#2A1708]" />}
          </span>
          <span>Don&apos;t show again</span>
        </button>
      </div>
    </div>
  );
};
