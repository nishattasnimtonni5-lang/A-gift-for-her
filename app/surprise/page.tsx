"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Edit3,
  Gift,
  Heart,
  Mail,
  MailOpen,
  PartyPopper,
  Sparkles,
  Ticket,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { formatReadableDate } from "@/lib/date";
import { resolveAssetUrl } from "@/lib/api";
import { BirthdayCakeIllustration } from "@/components/ui/CuteIllustrations";
import { Modal } from "@/components/ui/Modal";

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
}

const CONFETTI_COLORS = [
  "#F472B6",
  "#A78BFA",
  "#FBBF24",
  "#34D399",
  "#FB7185",
  "#60A5FA",
];

const BIRTHDAY_COUPONS = [
  {
    id: "c1",
    title: "Ice Cream & Dessert Date",
    desc: "Redeemable anytime for your favorite flavor & toppings!",
    emoji: "🍨",
  },
  {
    id: "c2",
    title: "Cozy Movie Night Boss",
    desc: "You pick the movie, snacks, and blankets—zero vetoes.",
    emoji: "🎬",
  },
  {
    id: "c3",
    title: "Surprise Coffee / Boba Run",
    desc: "A sweet drink delivered right to your study desk.",
    emoji: "🧋",
  },
  {
    id: "c4",
    title: "Unlimited Sibling Cheers",
    desc: "Always in your corner, celebrating every win big or small.",
    emoji: "💖",
  },
];

export default function BirthdaySurprisePage() {
  const { data, updateSettings, showToast } = useWorld();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const [letterOpen, setLetterOpen] = useState(true);
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true]);
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);
  const claimedCoupons = data.settings.claimedCoupons ?? [];

  const [editLetterOpen, setEditLetterOpen] = useState(false);
  const [letterDraft, setLetterDraft] = useState(data.settings.siblingLetter);
  const [signatureDraft, setSignatureDraft] = useState(
    data.settings.siblingSignature
  );

  const launchConfetti = useCallback((count = 110) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const newPieces: ConfettiPiece[] = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 5,
      vy: 2.5 + Math.random() * 4.5,
      size: 6 + Math.random() * 7,
      color:
        CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.16,
      life: 1,
    }));

    piecesRef.current = [...piecesRef.current, ...newPieces];

    const renderFrame = () => {
      const cvs = canvasRef.current;
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, cvs.width, cvs.height);
      piecesRef.current = piecesRef.current.filter(
        (p) => p.y < cvs.height + 40 && p.life > 0.05
      );

      for (const p of piecesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rotation += p.vr;
        if (p.y > cvs.height * 0.75) {
          p.life -= 0.015;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }

      if (piecesRef.current.length > 0) {
        animFrameRef.current = requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        animFrameRef.current = null;
      }
    };

    if (!animFrameRef.current) {
      animFrameRef.current = requestAnimationFrame(renderFrame);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => launchConfetti(95), 300);
    return () => {
      clearTimeout(timer);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [launchConfetti]);

  const handleToggleCandle = (idx: number) => {
    setLitCandles((prev) => {
      const next = prev.map((v, i) => (i === idx ? !v : v));
      if (next.every((v) => !v)) {
        launchConfetti(140);
        showToast("All candles blown out! Make your brightest birthday wish 🌟");
      }
      return next;
    });
  };

  const handleRelightCandles = () => {
    setLitCandles([true, true, true]);
    showToast("Candles relit! 🕯️", "info");
  };

  const handleOpenSurprise = () => {
    setSurpriseRevealed(true);
    launchConfetti(160);
    showToast("Happy Birthday Surprise unlocked! 🎁✨");
  };

  const handleToggleCoupon = (id: string) => {
    const exists = claimedCoupons.includes(id);
    if (!exists) {
      showToast("Birthday treat coupon saved! 💕");
    }
    const next = exists
      ? claimedCoupons.filter((c) => c !== id)
      : [...claimedCoupons, id];
    updateSettings({ claimedCoupons: next });
  };

  const handleSaveLetter = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      siblingLetter: letterDraft.trim() || data.settings.siblingLetter,
      siblingSignature: signatureDraft.trim() || data.settings.siblingSignature,
    });
    setEditLetterOpen(false);
  };

  const highlightMemories = data.memories.slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Confetti Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 w-full h-full"
      />

      {/* Celebratory Hero */}
      <section className="relative overflow-hidden rounded-3xl pastel-card p-6 sm:p-10 text-center bg-gradient-to-br from-pink-100/90 via-white/90 to-violet-100/90 dark:from-[#2d1836] dark:via-[#22172f] dark:to-[#1d1c36]">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-black/30 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] shadow-sm mb-4">
          <Sparkles className="w-3.5 h-3.5 animate-twinkle" />
          Birthday Celebration Edition
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--text-main)] leading-tight">
          Happy Birthday,{" "}
          <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 bg-clip-text text-transparent">
            {data.settings.displayName}
          </span>
          ! 🎂
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-[var(--text-muted)] mt-4 leading-relaxed">
          Today celebrates the light, laughter, and sweetness you bring into the
          world. Click the cake candles below to make a wish, unfold your sibling
          letter, and open your special birthday surprise!
        </p>

        {/* Interactive Cake */}
        <div className="mt-6">
          <BirthdayCakeIllustration
            litCandles={litCandles}
            onToggleCandle={handleToggleCandle}
          />
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {litCandles.every((v) => !v)
              ? "✨ Wish made! May every single dream come true."
              : "Tap each candle flame to blow it out & make a wish!"}
          </p>
        </div>

        {/* Celebration Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={handleOpenSurprise}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            {surpriseRevealed ? "Celebrate Again!" : "Open Special Surprise"}
          </button>
          <button
            type="button"
            onClick={() => launchConfetti(130)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold border border-[var(--border-soft)] bg-white/80 dark:bg-white/10 hover:bg-[var(--bg-soft)] cursor-pointer"
          >
            <PartyPopper className="w-4 h-4 text-pink-500" />
            Launch Confetti
          </button>
          {litCandles.some((v) => !v) && (
            <button
              type="button"
              onClick={handleRelightCandles}
              className="px-4 py-3 rounded-2xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              Relight Candles
            </button>
          )}
        </div>
      </section>

      {/* Special Surprise Reveal Section */}
      {surpriseRevealed && (
        <section className="pastel-card rounded-3xl p-6 sm:p-8 border-2 border-pink-300/70 dark:border-pink-700/50 space-y-5 animate-pop">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl pastel-gradient-btn flex items-center justify-center">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[var(--text-main)]">
                  Your Birthday Treat Vouchers 🎁
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Tap any voucher to claim your sibling birthday perks!
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BIRTHDAY_COUPONS.map((coupon) => {
              const claimed = claimedCoupons.includes(coupon.id);
              return (
                <button
                  key={coupon.id}
                  type="button"
                  onClick={() => handleToggleCoupon(coupon.id)}
                  className={`p-4 rounded-2xl border-2 border-dashed text-left flex items-start gap-3.5 transition-all cursor-pointer ${
                    claimed
                      ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-400"
                      : "bg-[var(--bg-soft)]/70 border-pink-300 dark:border-pink-800 hover:scale-[1.01]"
                  }`}
                >
                  <span className="text-3xl">{coupon.emoji}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm text-[var(--text-main)]">
                        {coupon.title}
                      </h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          claimed
                            ? "bg-emerald-500 text-white"
                            : "bg-white/80 dark:bg-black/30 text-[var(--accent-primary)]"
                        }`}
                      >
                        {claimed ? "Claimed ✓" : "Tap to Claim"}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {coupon.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Special Sibling Letter */}
      <section className="pastel-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              {letterOpen ? (
                <MailOpen className="w-5 h-5" />
              ) : (
                <Mail className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[var(--text-main)]">
                A Letter From Your Sibling
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Written with so much love for your special day
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLetterOpen((v) => !v)}
              className="px-4 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] bg-[var(--bg-soft)] cursor-pointer"
            >
              {letterOpen ? "Fold Letter" : "Unfold Letter"}
            </button>
            <button
              type="button"
              onClick={() => {
                setLetterDraft(data.settings.siblingLetter);
                setSignatureDraft(data.settings.siblingSignature);
                setEditLetterOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Personalize
            </button>
          </div>
        </div>

        {letterOpen && (
          <div className="diary-paper rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#FFFDF9] to-[#FFF4F8] dark:from-[#261b33] dark:to-[#1f162b] border border-pink-200/70 dark:border-purple-800/40 shadow-inner space-y-5 animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="font-hand text-2xl text-[var(--accent-primary)]">
                For {data.settings.displayName} ♡
              </span>
              <Heart className="w-5 h-5 text-pink-500 fill-pink-400 animate-twinkle" />
            </div>

            <p className="text-sm sm:text-base leading-8 whitespace-pre-line text-[var(--text-main)]">
              {data.settings.siblingLetter}
            </p>

            <p className="font-hand text-2xl text-[var(--accent-primary)] pt-2">
              {data.settings.siblingSignature}
            </p>
          </div>
        )}
      </section>

      {/* Photo Memories Highlight Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--text-main)]">
              Cherished Photo Memories
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Snapshots from your gallery—add more anytime in My Memories.
            </p>
          </div>
          <Link
            href="/memories"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            <Camera className="w-4 h-4" />
            Open Full Gallery
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {highlightMemories.map((mem) => (
            <Link
              key={mem.id}
              href="/memories"
              className="group pastel-card rounded-3xl p-3.5 hover:-translate-y-1 transition-all duration-200"
            >
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--bg-soft)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveAssetUrl(mem.imageUrl || mem.imageDataUrl)}
                  alt={mem.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="pt-3 px-1">
                <p className="font-serif font-bold text-base text-[var(--text-main)]">
                  {mem.title}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {formatReadableDate(mem.date)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Edit Letter Modal */}
      <Modal
        open={editLetterOpen}
        onClose={() => setEditLetterOpen(false)}
        title="Personalize Birthday Letter"
        subtitle="Customize the birthday letter and signature."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveLetter} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Letter Message
            </label>
            <textarea
              rows={8}
              value={letterDraft}
              onChange={(e) => setLetterDraft(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl text-sm leading-relaxed bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Signature
            </label>
            <input
              type="text"
              value={signatureDraft}
              onChange={(e) => setSignatureDraft(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditLetterOpen(false)}
              className="px-4 py-2 rounded-2xl text-sm border border-[var(--border-soft)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              Save Letter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
