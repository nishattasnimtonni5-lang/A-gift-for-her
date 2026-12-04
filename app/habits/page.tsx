"use client";

import React, { useMemo, useState } from "react";
import { Check, Edit3, Flame, Plus, Sparkles, Trash2 } from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { Habit } from "@/types/world";
import {
  calculateHabitStreak,
  getLastNDaysKeys,
  parseDateKey,
} from "@/lib/date";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";

const EMOJI_OPTIONS = ["🌸", "💧", "📖", "🦋", "🍵", "🧘‍♀️", "✍️", "🎨", "🌙", "🍓"];
const COLOR_OPTIONS: {
  value: Habit["color"];
  label: string;
  badge: string;
}[] = [
  {
    value: "pink",
    label: "Blush Pink",
    badge: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300",
  },
  {
    value: "lavender",
    label: "Lavender",
    badge:
      "bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
  },
  {
    value: "peach",
    label: "Warm Peach",
    badge:
      "bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300",
  },
  {
    value: "mint",
    label: "Soft Mint",
    badge:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
];

export default function HabitsPage() {
  const {
    data,
    todayKey,
    addHabit,
    updateHabit,
    toggleHabitDate,
    deleteHabit,
  } = useWorld();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🌸");
  const [color, setColor] = useState<Habit["color"]>("pink");
  const [targetPerWeek, setTargetPerWeek] = useState(5);
  const [formError, setFormError] = useState("");

  const weekDays = useMemo(() => getLastNDaysKeys(7, todayKey), [todayKey]);

  const openNewModal = () => {
    setEditingHabit(null);
    setName("");
    setEmoji("🌸");
    setColor("pink");
    setTargetPerWeek(5);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setName(habit.name);
    setEmoji(habit.emoji);
    setColor(habit.color);
    setTargetPerWeek(habit.targetPerWeek);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Please name your habit.");
      return;
    }
    if (editingHabit) {
      updateHabit(editingHabit.id, {
        name: name.trim(),
        emoji,
        color,
        targetPerWeek,
      });
    } else {
      addHabit({
        name: name.trim(),
        emoji,
        color,
        targetPerWeek,
      });
    }
    setModalOpen(false);
  };

  const completedTodayCount = data.habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;
  const dailyPercent =
    data.habits.length > 0
      ? Math.round((completedTodayCount / data.habits.length) * 100)
      : 0;

  const weeklyStats = useMemo(() => {
    if (data.habits.length === 0) return { done: 0, total: 0, percent: 0 };
    let done = 0;
    let total = 0;
    for (const h of data.habits) {
      const weeklyDone = weekDays.filter((d) =>
        h.completedDates.includes(d)
      ).length;
      done += Math.min(weeklyDone, h.targetPerWeek);
      total += h.targetPerWeek;
    }
    return {
      done,
      total,
      percent: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [data.habits, weekDays]);

  const bestStreak = useMemo(() => {
    return data.habits.reduce(
      (max, h) => Math.max(max, calculateHabitStreak(h.completedDates, todayKey)),
      0
    );
  }, [data.habits, todayKey]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            Habit Tracker
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Nurture cozy daily rituals and watch your streaks bloom day by day.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Habit
        </button>
      </div>

      {/* Progress Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pastel-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Daily Progress
            </span>
            <Sparkles className="w-4 h-4 text-pink-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
              {completedTodayCount}/{data.habits.length}
            </p>
            <span className="text-xs font-bold text-pink-500">
              {dailyPercent}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all duration-500"
              style={{ width: `${dailyPercent}%` }}
            />
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Weekly Target Progress
            </span>
            <Check className="w-4 h-4 text-violet-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
              {weeklyStats.percent}%
            </p>
            <span className="text-xs text-[var(--text-muted)]">
              {weeklyStats.done}/{weeklyStats.total} check-ins
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-400 to-pink-400 transition-all duration-500"
              style={{ width: `${weeklyStats.percent}%` }}
            />
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Top Active Streak
            </span>
            <p className="font-serif text-3xl font-bold text-[var(--text-main)] mt-1">
              {bestStreak}{" "}
              <span className="text-base font-sans font-normal text-[var(--text-muted)]">
                days
              </span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center text-amber-500">
            <Flame className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Habit List with 7-Day Grid */}
      {data.habits.length === 0 ? (
        <EmptyState
          icon={<Flame className="w-7 h-7" />}
          title="No habits yet"
          description="Create gentle daily habits like drinking water, journaling, or reading 15 pages."
          actionLabel="Create First Habit"
          onAction={openNewModal}
        />
      ) : (
        <div className="space-y-4">
          {data.habits.map((habit) => {
            const streak = calculateHabitStreak(habit.completedDates, todayKey);
            const doneToday = habit.completedDates.includes(todayKey);
            const weekDoneCount = weekDays.filter((d) =>
              habit.completedDates.includes(d)
            ).length;
            const weekPct = Math.min(
              100,
              Math.round((weekDoneCount / Math.max(1, habit.targetPerWeek)) * 100)
            );
            const colorMeta =
              COLOR_OPTIONS.find((c) => c.value === habit.color) ??
              COLOR_OPTIONS[0];

            return (
              <div
                key={habit.id}
                className="pastel-card rounded-3xl p-5 space-y-4 transition-all hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--bg-soft)] flex items-center justify-center text-2xl shrink-0">
                      {habit.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-lg text-[var(--text-main)] truncate">
                          {habit.name}
                        </h3>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${colorMeta.badge}`}
                        >
                          {weekDoneCount}/{habit.targetPerWeek} this week
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 flex items-center gap-2">
                        <span>🔥 {streak} day streak</span>
                        <span>•</span>
                        <span>{weekPct}% of weekly goal</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => toggleHabitDate(habit.id, todayKey)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                        doneToday
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "pastel-gradient-btn"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {doneToday ? "Done Today" : "Complete Today"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(habit)}
                      aria-label="Edit habit"
                      className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHabitToDelete(habit)}
                      aria-label="Delete habit"
                      className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 7-day interactive grid */}
                <div className="grid grid-cols-7 gap-2 pt-2 border-t border-[var(--border-soft)]">
                  {weekDays.map((dayKey) => {
                    const dt = parseDateKey(dayKey);
                    const dayShort = dt.toLocaleDateString("en-US", {
                      weekday: "short",
                    });
                    const dayNum = dt.getDate();
                    const checked = habit.completedDates.includes(dayKey);
                    const isToday = dayKey === todayKey;

                    return (
                      <button
                        key={dayKey}
                        type="button"
                        onClick={() => toggleHabitDate(habit.id, dayKey)}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl border text-xs transition-all cursor-pointer ${
                          checked
                            ? "bg-gradient-to-br from-pink-400 to-violet-400 border-transparent text-white shadow-sm"
                            : isToday
                              ? "border-pink-400 bg-[var(--accent-soft)]/40 text-[var(--text-main)]"
                              : "border-[var(--border-soft)] bg-[var(--bg-soft)]/50 text-[var(--text-muted)] hover:bg-[var(--bg-soft)]"
                        }`}
                      >
                        <span className="text-[10px] opacity-85">
                          {dayShort}
                        </span>
                        <span className="font-bold text-xs mt-0.5">
                          {checked ? "✓" : dayNum}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? "Edit Habit" : "Create New Habit"}
        subtitle="Little consistent rituals create big gentle transformations."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Habit Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Drink 8 glasses of water"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Choose Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-10 h-10 rounded-2xl text-lg flex items-center justify-center border transition-all cursor-pointer ${
                    emoji === em
                      ? "border-pink-500 bg-[var(--accent-soft)] scale-105"
                      : "border-[var(--border-soft)] bg-[var(--bg-soft)]"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Pastel Tag
              </label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as Habit["color"])}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {COLOR_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Weekly Goal (days)
              </label>
              <input
                type="number"
                min={1}
                max={7}
                value={targetPerWeek}
                onChange={(e) =>
                  setTargetPerWeek(
                    Math.min(7, Math.max(1, Number(e.target.value) || 1))
                  )
                }
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl text-sm font-medium border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              {editingHabit ? "Save Habit" : "Add Habit"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(habitToDelete)}
        onClose={() => setHabitToDelete(null)}
        onConfirm={() => {
          if (habitToDelete) deleteHabit(habitToDelete.id);
        }}
        title="Delete Habit?"
        description={`Remove "${habitToDelete?.name ?? ""}" and its streak history?`}
      />
    </div>
  );
}
