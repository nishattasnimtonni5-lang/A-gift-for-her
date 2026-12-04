"use client";

import React from "react";

export function BrandSparkleEmblem({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brandGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F472B6" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#brandGrad)" />
      <path
        d="M32 15C33.5 23 36.5 26 44.5 27.5C36.5 29 33.5 32 32 40C30.5 32 27.5 29 19.5 27.5C27.5 26 30.5 23 32 15Z"
        fill="#FFFFFF"
      />
      <circle cx="45" cy="43" r="3.5" fill="#FDE68A" />
      <circle cx="20" cy="44" r="2.2" fill="#FCE7F3" />
    </svg>
  );
}

export function CozySkyIllustration({
  period,
}: {
  period: "morning" | "afternoon" | "evening" | "night";
}) {
  if (period === "night") {
    return (
      <svg viewBox="0 0 120 120" fill="none" className="w-24 h-24 animate-float" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#EDE9FE" opacity="0.35" />
        <path
          d="M68 28C51 31 40 46 43 63C46 79 60 90 77 88C66 96 50 96 39 86C26 75 24 54 35 40C44 29 56 25 68 28Z"
          fill="#FDE68A"
        />
        <circle cx="84" cy="38" r="3.5" fill="#FBCFE8" className="animate-twinkle" />
        <circle cx="92" cy="58" r="2.5" fill="#DDD6FE" className="animate-twinkle" />
        <circle cx="34" cy="30" r="2.5" fill="#FDE68A" className="animate-twinkle" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" fill="none" className="w-24 h-24 animate-float" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill="#FCE7F3" opacity="0.65" />
      <circle
        cx="60"
        cy="56"
        r="24"
        fill={period === "evening" ? "#FDBA74" : "#FDE68A"}
      />
      <path
        d="M36 74C36 67 42 62 49 63C52 57 60 55 66 59C73 57 81 62 81 70C86 71 89 76 88 81C87 86 82 88 77 88H43C38 88 36 81 36 74Z"
        fill="#FFFFFF"
        opacity="0.92"
      />
      <circle cx="89" cy="34" r="3.5" fill="#F472B6" className="animate-twinkle" />
      <circle cx="30" cy="40" r="3" fill="#A78BFA" className="animate-twinkle" />
    </svg>
  );
}

export function BirthdayCakeIllustration({
  litCandles,
  onToggleCandle,
}: {
  litCandles: boolean[];
  onToggleCandle: (index: number) => void;
}) {
  const candlePositions = [72, 100, 128];
  return (
    <svg viewBox="0 0 200 170" fill="none" className="w-52 h-44 mx-auto select-none">
      {/* Plate */}
      <ellipse cx="100" cy="148" rx="74" ry="12" fill="#EDE9FE" />
      {/* Cake bottom tier */}
      <rect x="42" y="102" width="116" height="42" rx="14" fill="#FBCFE8" />
      <path
        d="M42 114C54 122 66 110 78 118C90 126 102 110 114 118C126 126 138 110 158 116V102C158 94 152 88 144 88H56C48 88 42 94 42 102V114Z"
        fill="#FFF5F9"
      />
      {/* Cake top tier */}
      <rect x="58" y="64" width="84" height="34" rx="12" fill="#DDD6FE" />
      <path
        d="M58 75C68 82 78 72 88 78C98 84 108 72 118 78C128 83 135 74 142 76V66C142 60 136 56 130 56H70C64 56 58 60 58 66V75Z"
        fill="#FFFFFF"
      />
      {/* Sprinkles */}
      <circle cx="76" cy="130" r="3" fill="#A78BFA" />
      <circle cx="100" cy="134" r="3" fill="#F472B6" />
      <circle cx="124" cy="128" r="3" fill="#FBBF24" />

      {/* Interactive Candles */}
      {candlePositions.map((cx, idx) => {
        const isLit = litCandles[idx] ?? true;
        return (
          <g
            key={cx}
            onClick={() => onToggleCandle(idx)}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={`Toggle candle ${idx + 1}`}
          >
            <rect
              x={cx - 4}
              y="36"
              width="8"
              height="24"
              rx="4"
              fill={idx === 1 ? "#F472B6" : "#A78BFA"}
            />
            {isLit ? (
              <g className="animate-twinkle">
                <ellipse cx={cx} cy="27" rx="6" ry="9" fill="#FDE68A" opacity="0.6" />
                <path
                  d={`M${cx} 19C${cx + 4} 24 ${cx + 4} 31 ${cx} 32C${cx - 4} 31 ${cx - 4} 24 ${cx} 19Z`}
                  fill="#FB923C"
                />
              </g>
            ) : (
              <path
                d={`M${cx} 33Q${cx + 4} 27 ${cx - 1} 21`}
                stroke="#C4B5FD"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
