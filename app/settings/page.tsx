"use client";

import React, { useState } from "react";
import {
  Check,
  Download,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { ThemePalette } from "@/types/world";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

const PALETTES: {
  id: ThemePalette;
  name: string;
  desc: string;
  swatches: [string, string, string];
}[] = [
  {
    id: "sakura",
    name: "Sakura Lavender",
    desc: "Soft blossom pink & dreamy lavender",
    swatches: ["#F472B6", "#A78BFA", "#FCE7F3"],
  },
  {
    id: "peach",
    name: "Peach Cream",
    desc: "Warm honey peach & rose milk",
    swatches: ["#FB923C", "#F472B6", "#FFEDD5"],
  },
  {
    id: "lilac",
    name: "Dreamy Lilac",
    desc: "Violet mist & pastel sky",
    swatches: ["#8B5CF6", "#EC4899", "#EDE9FE"],
  },
  {
    id: "mint",
    name: "Mint Blossom",
    desc: "Fresh sage mint & soft blush",
    swatches: ["#10B981", "#F472B6", "#D1FAE5"],
  },
];

export default function SettingsPage() {
  const {
    data,
    updateSettings,
    importWorldData,
    resetWorldData,
    showToast,
  } = useWorld();

  const [displayName, setDisplayName] = useState(data.settings.displayName);
  const [tagline, setTagline] = useState(data.settings.tagline);
  const [birthdayDate, setBirthdayDate] = useState(data.settings.birthdayDate);
  const [nameError, setNameError] = useState("");
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Sync local inputs once hydrated from localStorage
  const [syncedName, setSyncedName] = useState(false);
  if (!syncedName && data.settings.displayName !== displayName) {
    setDisplayName(data.settings.displayName);
    setTagline(data.settings.tagline);
    setBirthdayDate(data.settings.birthdayDate);
    setSyncedName(true);
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setNameError("Display name cannot be empty.");
      return;
    }
    setNameError("");
    updateSettings({
      displayName: displayName.trim(),
      tagline: tagline.trim() || "Dream big and sparkle gently.",
      birthdayDate,
    });
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `her-little-world-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup downloaded safely 💾");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importWorldData(String(reader.result));
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-up">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
          Settings
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Personalize your name, pastel colors, light/dark ambiance, and diary backups.
        </p>
      </div>

      {/* Profile Personalization */}
      <form
        onSubmit={handleSaveProfile}
        className="pastel-card rounded-3xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-[var(--accent-primary)]" />
          <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
            Personal Profile
          </h2>
        </div>

        {nameError && (
          <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3.5 py-2 rounded-2xl">
            {nameError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Display Name *
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Special Birthday Date
            </label>
            <input
              type="date"
              value={birthdayDate}
              onChange={(e) => setBirthdayDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Personal Tagline / Mantra
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Your daily gentle motto..."
            className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
          >
            Save Personalization
          </button>
        </div>
      </form>

      {/* Light / Dark Mode & Study Sound */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="pastel-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            {data.settings.colorMode === "dark" ? (
              <Moon className="w-5 h-5 text-violet-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
              Appearance Mode
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateSettings({ colorMode: "light" })}
              className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                data.settings.colorMode === "light"
                  ? "border-pink-500 bg-[var(--accent-soft)] text-[var(--text-main)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-soft)] text-[var(--text-muted)]"
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              Soft Light
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ colorMode: "dark" })}
              className={`p-3.5 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                data.settings.colorMode === "dark"
                  ? "border-violet-400 bg-[var(--accent-soft-2)] text-[var(--text-main)]"
                  : "border-[var(--border-soft)] bg-[var(--bg-soft)] text-[var(--text-muted)]"
              }`}
            >
              <Moon className="w-4 h-4 text-violet-400" />
              Starry Dark
            </button>
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            {data.settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-pink-500" />
            ) : (
              <VolumeX className="w-5 h-5 text-[var(--text-muted)]" />
            )}
            <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
              Study Room Chime
            </h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Play a gentle chime when your Pomodoro focus or break timer finishes.
          </p>
          <button
            type="button"
            onClick={() =>
              updateSettings({ soundEnabled: !data.settings.soundEnabled })
            }
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer ${
              data.settings.soundEnabled
                ? "pastel-gradient-btn border-transparent text-white"
                : "border-[var(--border-soft)] bg-[var(--bg-soft)] text-[var(--text-muted)]"
            }`}
          >
            {data.settings.soundEnabled
              ? "Chime Enabled ✨"
              : "Chime Muted (Tap to Enable)"}
          </button>
        </div>
      </div>

      {/* Pastel Theme Palette */}
      <div className="pastel-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-[var(--accent-primary)]" />
          <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
            Theme Preference
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PALETTES.map((palette) => {
            const active = data.settings.themePalette === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => updateSettings({ themePalette: palette.id })}
                className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  active
                    ? "border-pink-500 bg-[var(--accent-soft)]/60 shadow-sm"
                    : "border-[var(--border-soft)] bg-[var(--bg-soft)]/50 hover:bg-[var(--bg-soft)]"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[var(--text-main)]">
                      {palette.name}
                    </span>
                    {active && (
                      <Check className="w-4 h-4 text-[var(--accent-primary)]" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {palette.desc}
                  </p>
                </div>
                <div className="flex -space-x-1.5 shrink-0">
                  {palette.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-800 shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="pastel-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
          <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
            Keep Your Memories Safe
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          All of your tasks, habits, diary entries, photos, wishes, and events are
          saved privately in your browser&apos;s local storage. You can export a
          backup anytime or restore one later.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] bg-[var(--bg-soft)] hover:opacity-90 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Backup (.json)
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] bg-[var(--bg-soft)] hover:opacity-90 cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Backup
            <input
              type="file"
              accept="application/json"
              onChange={handleImportBackup}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-500 border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Starter Gift
          </button>
        </div>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={resetWorldData}
        title="Reset to Starter Gift Data?"
        description="This will replace your current tasks, habits, diary entries, memories, and events with the original starter gift content. Consider exporting a backup first!"
        confirmLabel="Yes, Reset Data"
      />
    </div>
  );
}
