"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  CheckSquare,
  Feather,
  Flame,
  Gift,
  Quote,
  RefreshCw,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import {
  calculateHabitStreak,
  formatLongDate,
  formatReadableDate,
  getDaysUntilDate,
  getTimeGreeting,
} from "@/lib/date";
import { MOTIVATIONAL_QUOTES } from "@/lib/seed";
import { CozySkyIllustration } from "@/components/ui/CuteIllustrations";

const QUICK_ACCESS_CARDS = [
  {
    href: "/planner",
    title: "My Planner",
    desc: "Organize tasks & priorities",
    icon: CheckSquare,
    tone: "from-pink-100 to-rose-50 dark:from-pink-950/40 dark:to-rose-950/20",
    iconColor: "text-pink-500",
  },
  {
    href: "/habits",
    title: "Habit Tracker",
    desc: "Build gentle daily streaks",
    icon: Flame,
    tone: "from-amber-100 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/20",
    iconColor: "text-amber-500",
  },
  {
    href: "/study",
    title: "Study Room",
    desc: "Pomodoro timer & subjects",
    icon: BookOpen,
    tone: "from-violet-100 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/20",
    iconColor: "text-violet-500",
  },
  {
    href: "/journal",
    title: "My Journal",
    desc: "Moods, thoughts & timeline",
    icon: Feather,
    tone: "from-fuchsia-100 to-pink-50 dark:from-fuchsia-950/40 dark:to-pink-950/20",
    iconColor: "text-fuchsia-500",
  },
  {
    href: "/memories",
    title: "My Memories",
    desc: "Polaroid photo keepsakes",
    icon: Camera,
    tone: "from-sky-100 to-indigo-50 dark:from-sky-950/40 dark:to-indigo-950/20",
    iconColor: "text-sky-500",
  },
  {
    href: "/wishlist",
    title: "Wishlist",
    desc: "Short & long-term dreams",
    icon: Sparkles,
    tone: "from-emerald-100 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/20",
    iconColor: "text-emerald-500",
  },
  {
    href: "/calendar",
    title: "Calendar",
    desc: "Birthdays & special dates",
    icon: CalendarDays,
    tone: "from-rose-100 to-pink-50 dark:from-rose-950/40 dark:to-pink-950/20",
    iconColor: "text-rose-500",
  },
  {
    href: "/surprise",
    title: "Birthday Surprise",
    desc: "Your special gift & letter",
    icon: Gift,
    tone: "from-pink-200/80 to-violet-100 dark:from-pink-900/40 dark:to-violet-900/30",
    iconColor: "text-pink-600 dark:text-pink-400",
  },
  {
    href: "/settings",
    title: "Settings",
    desc: "Themes, dark mode & name",
    icon: Settings,
    tone: "from-slate-100 to-purple-50 dark:from-slate-900/60 dark:to-purple-950/30",
    iconColor: "text-purple-500",
  },
];

export default function DashboardPage() {
  const { data, hydrated, todayKey, toggleTask, toggleHabitDate } = useWorld();

  const [nowInfo, setNowInfo] = useState<{
    hour: number;
    longDate: string;
    timeString: string;
  }>({
    hour: 10,
    longDate: "A Lovely Day",
    timeString: "",
  });

  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowInfo({
        hour: now.getHours(),
        longDate: formatLongDate(now),
        timeString: now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      });
    };
    const initTimer = setTimeout(() => {
      updateClock();
      setQuoteIdx(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
    }, 0);
    const timer = setInterval(updateClock, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const greetingInfo = getTimeGreeting(nowInfo.hour);

  const todayTasks = useMemo(
    () => data.tasks.filter((t) => t.dueDate === todayKey),
    [data.tasks, todayKey]
  );
  const completedTodayTasks = todayTasks.filter((t) => t.completed).length;
  const taskProgress =
    todayTasks.length > 0
      ? Math.round((completedTodayTasks / todayTasks.length) * 100)
      : 0;

  const habitsCompletedToday = data.habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;
  const habitProgress =
    data.habits.length > 0
      ? Math.round((habitsCompletedToday / data.habits.length) * 100)
      : 0;

  const studyGoalsDone = data.study.goals.filter((g) => g.completed).length;

  const upcomingEvents = useMemo(() => {
    return [...data.events]
      .map((ev) => ({
        ...ev,
        daysUntil: getDaysUntilDate(ev.date, todayKey, ev.isYearly),
      }))
      .filter((ev) => ev.daysUntil >= 0)
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 4);
  }, [data.events, todayKey]);

  const activeQuote = MOTIVATIONAL_QUOTES[quoteIdx] ?? MOTIVATIONAL_QUOTES[0];

  const handleNextQuote = () => {
    setQuoteIdx((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl pastel-card p-6 sm:p-8 bg-gradient-to-br from-white/90 via-pink-50/80 to-violet-50/85 dark:from-[#261b34] dark:via-[#2c1d36] dark:to-[#1f182d]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <span>{nowInfo.longDate}</span>
              {nowInfo.timeString && (
                <>
                  <span>•</span>
                  <span>{nowInfo.timeString}</span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-main)]">
              {greetingInfo.greeting},{" "}
              <span className="bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
                {hydrated ? data.settings.displayName : "..."}
              </span>{" "}
              ✨
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {greetingInfo.subtitle} {data.settings.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/surprise"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn"
              >
                <Gift className="w-4 h-4" />
                Open Birthday Surprise
              </Link>
              <Link
                href="/planner"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold border border-[var(--border-soft)] bg-white/75 dark:bg-white/5 hover:bg-[var(--bg-soft)] text-[var(--text-main)] transition-colors"
              >
                Plan Today
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end justify-center shrink-0">
            <CozySkyIllustration period={greetingInfo.period} />
            <span className="font-hand text-xl text-[var(--accent-primary)] -mt-1">
              your cozy little corner ♡
            </span>
          </div>
        </div>
      </section>

      {/* Motivational Quote Strip */}
      <section className="pastel-card rounded-3xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-[var(--accent-soft-2)] text-[var(--accent-secondary)] shrink-0">
            <Quote className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-medium italic text-[var(--text-main)]">
              &ldquo;{activeQuote.text}&rdquo;
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              — {activeQuote.author}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleNextQuote}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          New Quote
        </button>
      </section>

      {/* Daily Goals Overview Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="pastel-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Today&apos;s Tasks
            </span>
            <CheckSquare className="w-4 h-4 text-pink-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
              {completedTodayTasks}/{todayTasks.length}
            </p>
            <span className="text-xs font-semibold text-pink-500">
              {taskProgress}% done
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all duration-500"
              style={{ width: `${taskProgress}%` }}
            />
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Daily Habits
            </span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
              {habitsCompletedToday}/{data.habits.length}
            </p>
            <span className="text-xs font-semibold text-amber-500">
              {habitProgress}% glowing
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-400 transition-all duration-500"
              style={{ width: `${habitProgress}%` }}
            />
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Daily Study Goals
            </span>
            <Target className="w-4 h-4 text-violet-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
              {data.study.sessionsCompletedToday}{" "}
              <span className="text-sm font-sans font-medium text-[var(--text-muted)]">
                sessions
              </span>
            </p>
            <span className="text-xs font-semibold text-violet-500">
              {studyGoalsDone}/{data.study.goals.length} goals
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all duration-500"
              style={{
                width: `${
                  data.study.goals.length > 0
                    ? Math.round((studyGoalsDone / data.study.goals.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Main 3-Column Overview: Today's Tasks, Habit Summary, Upcoming Events */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Tasks Overview */}
        <div className="pastel-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
                Today&apos;s Tasks
              </h2>
              <Link
                href="/planner"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                Open Planner <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {todayTasks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                No tasks scheduled for today yet. Add a gentle to-do in My Planner!
              </p>
            ) : (
              <ul className="space-y-2.5">
                {todayTasks.slice(0, 5).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[var(--bg-soft)] transition-colors text-left cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          task.completed
                            ? "bg-pink-500 border-pink-500 text-white"
                            : "border-[var(--border-soft)] bg-white dark:bg-transparent"
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm flex-1 truncate ${
                          task.completed
                            ? "line-through text-[var(--text-muted)]"
                            : "text-[var(--text-main)] font-medium"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                          task.priority === "high"
                            ? "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                            : task.priority === "medium"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Habit Completion Summary */}
        <div className="pastel-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
                Habit Check-In
              </h2>
              <Link
                href="/habits"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                All Habits <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {data.habits.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                No habits added yet. Create your first daily ritual!
              </p>
            ) : (
              <ul className="space-y-2.5">
                {data.habits.slice(0, 5).map((habit) => {
                  const doneToday = habit.completedDates.includes(todayKey);
                  const streak = calculateHabitStreak(
                    habit.completedDates,
                    todayKey
                  );
                  return (
                    <li key={habit.id}>
                      <button
                        type="button"
                        onClick={() => toggleHabitDate(habit.id, todayKey)}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                          doneToday
                            ? "bg-[var(--accent-soft)]/60 border-pink-200 dark:border-pink-800/40"
                            : "border-transparent hover:bg-[var(--bg-soft)]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-lg">{habit.emoji}</span>
                          <span
                            className={`text-sm truncate ${
                              doneToday
                                ? "font-semibold text-[var(--text-main)]"
                                : "text-[var(--text-main)]"
                            }`}
                          >
                            {habit.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/50 px-2 py-0.5 rounded-full">
                            🔥 {streak}d
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                              doneToday
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : "border-[var(--border-soft)]"
                            }`}
                          >
                            {doneToday && <Check className="w-3 h-3" />}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="pastel-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--text-main)]">
                Upcoming Events
              </h2>
              <Link
                href="/calendar"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline flex items-center gap-1"
              >
                Calendar <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                No upcoming events on the horizon yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="p-3 rounded-2xl bg-[var(--bg-soft)]/75 border border-[var(--border-soft)] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-main)] truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {formatReadableDate(ev.date)}
                        {ev.time ? ` • ${ev.time}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/30 text-[var(--accent-primary)]">
                      {ev.daysUntil === 0
                        ? "Today!"
                        : ev.daysUntil === 1
                          ? "Tomorrow"
                          : `In ${ev.daysUntil}d`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Quick-Access Cards for All Features */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
            Explore Your World
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Every corner crafted for you
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_ACCESS_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group pastel-card rounded-3xl p-4 flex items-center gap-4 hover:-translate-y-1 transition-all duration-200"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.tone} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-base text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {card.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:translate-x-1 group-hover:text-[var(--accent-primary)] transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
