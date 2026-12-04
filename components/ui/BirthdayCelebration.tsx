"use client";

import { useEffect, useRef, useState } from "react";

const BIRTHDAY_AT = new Date("2026-12-05T00:00:00+06:00").getTime();
const DISMISSED_KEY = "her-little-world-birthday-2026-dismissed";
const MAX_TIMEOUT_DELAY = 2_147_483_647;

const HEART_POSITIONS = [5, 16, 29, 42, 57, 69, 82, 94];
const BALLOON_POSITIONS = [12, 27, 74, 89];
const CONFETTI_COLORS = ["#f472b6", "#a78bfa", "#fbbf24", "#34d399", "#60a5fa"];

export function BirthdayCelebration() {
  const [isOpen, setIsOpen] = useState(false);
  const celebrateButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let timeoutId: number | undefined;

    const checkBirthday = () => {
      if (window.localStorage.getItem(DISMISSED_KEY) === "true") return;

      const remaining = BIRTHDAY_AT - Date.now();
      if (remaining <= 0) {
        setIsOpen(true);
        return;
      }

      timeoutId = window.setTimeout(
        checkBirthday,
        Math.min(remaining, MAX_TIMEOUT_DELAY)
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      checkBirthday();
    };

    checkBirthday();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    celebrateButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="birthday-celebration"
      role="dialog"
      aria-modal="true"
      aria-labelledby="birthday-celebration-title"
    >
      <div className="birthday-celebration__confetti" aria-hidden="true">
        {Array.from({ length: 28 }, (_, index) => (
          <span
            key={index}
            className="birthday-celebration__confetti-piece"
            style={{
              left: `${(index * 37) % 100}%`,
              backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
              animationDelay: `${(index % 12) * -0.31}s`,
              animationDuration: `${3.4 + (index % 5) * 0.35}s`,
            }}
          />
        ))}
      </div>

      <div className="birthday-celebration__hearts" aria-hidden="true">
        {HEART_POSITIONS.map((left, index) => (
          <span
            key={left}
            className="birthday-celebration__heart"
            style={{
              left: `${left}%`,
              animationDelay: `${index * -0.9}s`,
            }}
          >
            {index % 2 === 0 ? "💗" : "💕"}
          </span>
        ))}
      </div>

      <div className="birthday-celebration__balloons" aria-hidden="true">
        {BALLOON_POSITIONS.map((left, index) => (
          <span
            key={left}
            className="birthday-celebration__balloon"
            style={{
              left: `${left}%`,
              animationDelay: `${index * -1.7}s`,
            }}
          >
            🎈
          </span>
        ))}
      </div>

      <section className="birthday-celebration__card">
        <span className="birthday-celebration__sparkle" aria-hidden="true">
          ✨
        </span>
        <div className="birthday-celebration__cake" aria-hidden="true">
          🎂
        </div>
        <p className="birthday-celebration__eyebrow">A little surprise, with love</p>
        <h1
          id="birthday-celebration-title"
          className="birthday-celebration__title"
        >
          Happy Birthday, My Little Princess! 💗
        </h1>
        <p className="birthday-celebration__message">
          May your day be sprinkled with giggles, warm hugs, sweet surprises,
          and every bit of magic your beautiful heart deserves. You make every
          day brighter—today, the whole world celebrates you! ✨
        </p>
        <button
          ref={celebrateButtonRef}
          type="button"
          onClick={dismiss}
          className="birthday-celebration__button"
        >
          Let&apos;s Celebrate! <span aria-hidden="true">🎉</span>
        </button>
      </section>
    </div>
  );
}
