"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Coffee,
  Edit3,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { StudySubject } from "@/types/world";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

type TimerMode = "focus" | "shortBreak" | "longBreak";

const SUBJECT_COLORS: {
  value: StudySubject["color"];
  label: string;
  bar: string;
  chip: string;
}[] = [
  {
    value: "pink",
    label: "Rose Pink",
    bar: "from-pink-400 to-rose-400",
    chip: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300",
  },
  {
    value: "lavender",
    label: "Lavender",
    bar: "from-violet-400 to-purple-400",
    chip: "bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
  },
  {
    value: "peach",
    label: "Warm Peach",
    bar: "from-orange-300 to-pink-400",
    chip: "bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300",
  },
  {
    value: "mint",
    label: "Mint Green",
    bar: "from-emerald-400 to-teal-400",
    chip: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    value: "sky",
    label: "Sky Blue",
    bar: "from-sky-400 to-indigo-400",
    chip: "bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300",
  },
];

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(
        0.12,
        ctx.currentTime + i * 0.16 + 0.04
      );
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.16 + 0.5
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.55);
    });
  } catch {
    // Ignore audio errors when autoplay/audio blocked
  }
}

export default function StudyRoomPage() {
  const {
    data,
    showToast,
    updateStudyDurations,
    setActiveSubject,
    recordCompletedStudySession,
    addStudySubject,
    updateStudySubject,
    logSubjectMinutes,
    deleteStudySubject,
    addStudyGoal,
    toggleStudyGoal,
    deleteStudyGoal,
  } = useWorld();

  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeftOverride, setSecondsLeftOverride] = useState<number | null>(
    null
  );
  const [isRunning, setIsRunning] = useState(false);

  const totalModeSeconds =
    mode === "focus"
      ? data.study.focusMinutes * 60
      : mode === "shortBreak"
        ? data.study.shortBreakMinutes * 60
        : data.study.longBreakMinutes * 60;

  const secondsLeft = secondsLeftOverride ?? totalModeSeconds;

  // Modals & forms
  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [focusInput, setFocusInput] = useState(data.study.focusMinutes);
  const [shortInput, setShortInput] = useState(data.study.shortBreakMinutes);
  const [longInput, setLongInput] = useState(data.study.longBreakMinutes);
  const [timerError, setTimerError] = useState("");

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<StudySubject | null>(
    null
  );
  const [subjName, setSubjName] = useState("");
  const [subjColor, setSubjColor] = useState<StudySubject["color"]>("pink");
  const [subjTarget, setSubjTarget] = useState(180);
  const [subjError, setSubjError] = useState("");
  const [subjectToDelete, setSubjectToDelete] = useState<StudySubject | null>(
    null
  );

  const [newGoalTitle, setNewGoalTitle] = useState("");

  const completedRef = useRef(false);

  // Countdown interval
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeftOverride((prevOverride) => {
        const current = prevOverride ?? totalModeSeconds;
        if (current <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            if (data.settings.soundEnabled) playGentleChime();
            if (mode === "focus") {
              recordCompletedStudySession(
                data.study.focusMinutes,
                data.study.activeSubjectId
              );
            } else {
              showToast("Break finished! Ready for a cozy focus block? ✨", "info");
            }
          }
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [
    isRunning,
    mode,
    totalModeSeconds,
    data.study.focusMinutes,
    data.study.activeSubjectId,
    data.settings.soundEnabled,
    recordCompletedStudySession,
    showToast,
  ]);

  const handleModeSwitch = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    const mins =
      nextMode === "focus"
        ? data.study.focusMinutes
        : nextMode === "shortBreak"
          ? data.study.shortBreakMinutes
          : data.study.longBreakMinutes;
    setSecondsLeftOverride(mins * 60);
    completedRef.current = false;
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeftOverride(totalModeSeconds);
    completedRef.current = false;
  };

  const openTimerSettings = () => {
    setFocusInput(data.study.focusMinutes);
    setShortInput(data.study.shortBreakMinutes);
    setLongInput(data.study.longBreakMinutes);
    setTimerError("");
    setTimerModalOpen(true);
  };

  const handleSaveTimerSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (focusInput < 1 || shortInput < 1 || longInput < 1) {
      setTimerError("All durations must be at least 1 minute.");
      return;
    }
    updateStudyDurations(focusInput, shortInput, longInput);
    setIsRunning(false);
    const nextMins =
      mode === "focus"
        ? focusInput
        : mode === "shortBreak"
          ? shortInput
          : longInput;
    setSecondsLeftOverride(nextMins * 60);
    completedRef.current = false;
    setTimerModalOpen(false);
  };

  const openNewSubject = () => {
    setEditingSubject(null);
    setSubjName("");
    setSubjColor("pink");
    setSubjTarget(180);
    setSubjError("");
    setSubjectModalOpen(true);
  };

  const openEditSubject = (subj: StudySubject) => {
    setEditingSubject(subj);
    setSubjName(subj.name);
    setSubjColor(subj.color);
    setSubjTarget(subj.targetMinutes);
    setSubjError("");
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim()) {
      setSubjError("Please enter a subject name.");
      return;
    }
    if (subjTarget < 15) {
      setSubjError("Target should be at least 15 minutes.");
      return;
    }
    if (editingSubject) {
      updateStudySubject(editingSubject.id, {
        name: subjName.trim(),
        color: subjColor,
        targetMinutes: subjTarget,
      });
    } else {
      addStudySubject({
        name: subjName.trim(),
        color: subjColor,
        targetMinutes: subjTarget,
        completedMinutes: 0,
      });
    }
    setSubjectModalOpen(false);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    addStudyGoal(newGoalTitle.trim());
    setNewGoalTitle("");
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");
  const progressRatio =
    totalModeSeconds > 0 ? 1 - secondsLeft / totalModeSeconds : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const activeSubject = data.study.subjects.find(
    (s) => s.id === data.study.activeSubjectId
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            Study Room
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Cozy Pomodoro sanctuary for peaceful deep work and proud milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={openTimerSettings}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold border border-[var(--border-soft)] bg-[var(--bg-card)] hover:bg-[var(--bg-soft)] cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Timer Durations
        </button>
      </div>

      {/* Top Row: Pomodoro Timer + Study Goals & Counters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pomodoro Timer Card */}
        <div className="lg:col-span-7 pastel-card rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 bg-[var(--bg-soft)] p-1.5 rounded-2xl">
            {[
              { id: "focus" as const, label: "Focus Time", icon: BookOpen },
              {
                id: "shortBreak" as const,
                label: "Short Break",
                icon: Coffee,
              },
              { id: "longBreak" as const, label: "Long Break", icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "pastel-gradient-btn text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Circular Ring */}
          <div className="relative flex items-center justify-center">
            <svg className="w-60 h-60 -rotate-90" viewBox="0 0 240 240">
              <defs>
                <linearGradient id="pomodoroGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <circle
                cx="120"
                cy="120"
                r={radius}
                stroke="var(--bg-soft)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                stroke="url(#pomodoroGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                {mode === "focus"
                  ? activeSubject
                    ? activeSubject.name
                    : "Deep Focus"
                  : mode === "shortBreak"
                    ? "Take a Sip"
                    : "Rest Well"}
              </span>
              <span className="font-serif text-5xl font-bold text-[var(--text-main)] mt-1 tabular-nums">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="text-xs text-[var(--text-muted)] mt-1">
                {isRunning ? "Session in progress..." : "Ready when you are"}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Start Timer
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold border border-[var(--border-soft)] bg-[var(--bg-soft)] hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {/* Active Subject Selector */}
          {data.study.subjects.length > 0 && (
            <div className="w-full pt-3 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Studying Subject:
              </span>
              <select
                value={data.study.activeSubjectId ?? ""}
                onChange={(e) =>
                  setActiveSubject(e.target.value ? e.target.value : null)
                }
                aria-label="Active study subject"
                className="px-3.5 py-2 rounded-2xl text-xs font-medium bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                <option value="">General Focus</option>
                {data.study.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Right Column: Session Counter + Study Goals */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Session Counter */}
          <div className="grid grid-cols-2 gap-4">
            <div className="pastel-card rounded-3xl p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Today&apos;s Sessions
              </span>
              <p className="font-serif text-4xl font-bold text-[var(--accent-primary)] mt-1">
                {data.study.sessionsCompletedToday}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Pomodoros finished today
              </p>
            </div>

            <div className="pastel-card rounded-3xl p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Total Sessions
              </span>
              <p className="font-serif text-4xl font-bold text-[var(--accent-secondary)] mt-1">
                {data.study.totalSessionsAllTime}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                All-time study blocks
              </p>
            </div>
          </div>

          {/* Study Goals Card */}
          <div className="pastel-card rounded-3xl p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-[var(--accent-primary)]" />
                <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
                  Study Goals
                </h2>
              </div>

              <form onSubmit={handleAddGoal} className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="Add a study goal..."
                  className="flex-1 px-3.5 py-2 rounded-2xl text-xs bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-2xl text-xs font-semibold pastel-gradient-btn cursor-pointer"
                >
                  Add
                </button>
              </form>

              {data.study.goals.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] text-center py-6">
                  Add small session goals to stay gently motivated!
                </p>
              ) : (
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {data.study.goals.map((goal) => (
                    <li
                      key={goal.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--bg-soft)]/70"
                    >
                      <button
                        type="button"
                        onClick={() => toggleStudyGoal(goal.id)}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 ${
                            goal.completed
                              ? "bg-violet-500 border-violet-500 text-white"
                              : "border-[var(--border-soft)] bg-white dark:bg-transparent"
                          }`}
                        >
                          {goal.completed && <Check className="w-3 h-3" />}
                        </span>
                        <span
                          className={`text-xs truncate ${
                            goal.completed
                              ? "line-through text-[var(--text-muted)]"
                              : "font-medium text-[var(--text-main)]"
                          }`}
                        >
                          {goal.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStudyGoal(goal.id)}
                        aria-label="Delete study goal"
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Progress Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
              Subject Progress
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Completed Focus sessions automatically add minutes to your selected subject.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewSubject}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold pastel-gradient-btn cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Subject
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.study.subjects.map((subj) => {
            const pct = Math.min(
              100,
              Math.round((subj.completedMinutes / Math.max(1, subj.targetMinutes)) * 100)
            );
            const meta =
              SUBJECT_COLORS.find((c) => c.value === subj.color) ??
              SUBJECT_COLORS[0];

            return (
              <div
                key={subj.id}
                className="pastel-card rounded-3xl p-5 space-y-3.5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full mb-1.5 ${meta.chip}`}
                    >
                      {pct}% complete
                    </span>
                    <h3 className="font-semibold text-base text-[var(--text-main)]">
                      {subj.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {subj.completedMinutes} / {subj.targetMinutes} mins studied
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditSubject(subj)}
                      aria-label="Edit subject"
                      className="p-1.5 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubjectToDelete(subj)}
                      aria-label="Delete subject"
                      className="p-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="h-2.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${meta.bar} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => logSubjectMinutes(subj.id, 15)}
                    className="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-soft)] hover:opacity-85 text-[var(--text-main)] cursor-pointer"
                  >
                    +15 min
                  </button>
                  <button
                    type="button"
                    onClick={() => logSubjectMinutes(subj.id, 25)}
                    className="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-soft)] hover:opacity-85 text-[var(--text-main)] cursor-pointer"
                  >
                    +25 min
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Timer Settings Modal */}
      <Modal
        open={timerModalOpen}
        onClose={() => setTimerModalOpen(false)}
        title="Customize Timer Durations"
        subtitle="Set lengths in minutes that feel right for your pace."
      >
        <form onSubmit={handleSaveTimerSettings} className="space-y-4">
          {timerError && (
            <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              {timerError}
            </p>
          )}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Focus (m)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={focusInput}
                onChange={(e) => setFocusInput(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Short Break
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={shortInput}
                onChange={(e) => setShortInput(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Long Break
              </label>
              <input
                type="number"
                min={1}
                max={90}
                value={longInput}
                onChange={(e) => setLongInput(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTimerModalOpen(false)}
              className="px-4 py-2 rounded-2xl text-sm border border-[var(--border-soft)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              Save Durations
            </button>
          </div>
        </form>
      </Modal>

      {/* Subject Modal */}
      <Modal
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title={editingSubject ? "Edit Subject" : "Add Study Subject"}
      >
        <form onSubmit={handleSaveSubject} className="space-y-4">
          {subjError && (
            <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              {subjError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Subject Name *
            </label>
            <input
              type="text"
              value={subjName}
              onChange={(e) => setSubjName(e.target.value)}
              placeholder="e.g., Art History"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Color Theme
              </label>
              <select
                value={subjColor}
                onChange={(e) =>
                  setSubjColor(e.target.value as StudySubject["color"])
                }
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {SUBJECT_COLORS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Target (mins)
              </label>
              <input
                type="number"
                min={15}
                max={5000}
                value={subjTarget}
                onChange={(e) => setSubjTarget(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSubjectModalOpen(false)}
              className="px-4 py-2 rounded-2xl text-sm border border-[var(--border-soft)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              {editingSubject ? "Save Subject" : "Add Subject"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(subjectToDelete)}
        onClose={() => setSubjectToDelete(null)}
        onConfirm={() => {
          if (subjectToDelete) deleteStudySubject(subjectToDelete.id);
        }}
        title="Remove Subject?"
        description={`Delete "${subjectToDelete?.name ?? ""}" and its logged study progress?`}
      />
    </div>
  );
}
