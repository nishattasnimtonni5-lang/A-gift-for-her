"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CalendarEvent,
  Habit,
  JournalEntry,
  MemoryItem,
  PlannerTask,
  StudyGoal,
  StudyState,
  StudySubject,
  ToastMessage,
  UserSettings,
  WishlistItem,
  WorldData,
} from "@/types/world";
import { createSeedData } from "@/lib/seed";
import { getTodayKey } from "@/lib/date";
import { ToastContainer } from "@/components/ui/ToastContainer";

const STORAGE_KEY = "her-little-world-v1";

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface WorldContextValue {
  data: WorldData;
  hydrated: boolean;
  todayKey: string;
  showToast: (message: string, type?: ToastMessage["type"]) => void;

  // Tasks
  addTask: (task: Omit<PlannerTask, "id" | "createdAt" | "completed">) => void;
  updateTask: (id: string, updates: Partial<Omit<PlannerTask, "id">>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Habits
  addHabit: (habit: Omit<Habit, "id" | "createdAt" | "completedDates">) => void;
  updateHabit: (id: string, updates: Partial<Omit<Habit, "id">>) => void;
  toggleHabitDate: (id: string, dateKey: string) => void;
  deleteHabit: (id: string) => void;

  // Study
  updateStudyDurations: (
    focusMinutes: number,
    shortBreakMinutes: number,
    longBreakMinutes: number
  ) => void;
  setActiveSubject: (subjectId: string | null) => void;
  recordCompletedStudySession: (minutes: number, subjectId?: string | null) => void;
  addStudySubject: (subject: Omit<StudySubject, "id">) => void;
  updateStudySubject: (id: string, updates: Partial<Omit<StudySubject, "id">>) => void;
  logSubjectMinutes: (id: string, minutes: number) => void;
  deleteStudySubject: (id: string) => void;
  addStudyGoal: (title: string) => void;
  toggleStudyGoal: (id: string) => void;
  deleteStudyGoal: (id: string) => void;

  // Journal
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "updatedAt">) => void;
  updateJournalEntry: (id: string, updates: Partial<Omit<JournalEntry, "id">>) => void;
  deleteJournalEntry: (id: string) => void;

  // Memories
  addMemory: (memory: Omit<MemoryItem, "id" | "createdAt">) => boolean;
  updateMemory: (id: string, updates: Partial<Omit<MemoryItem, "id">>) => void;
  toggleMemoryFavorite: (id: string) => void;
  deleteMemory: (id: string) => void;

  // Wishlist
  addWishlistItem: (item: Omit<WishlistItem, "id" | "createdAt" | "completed">) => void;
  updateWishlistItem: (id: string, updates: Partial<Omit<WishlistItem, "id">>) => void;
  toggleWishlistItem: (id: string) => void;
  deleteWishlistItem: (id: string) => void;

  // Calendar Events
  addEvent: (event: Omit<CalendarEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<Omit<CalendarEvent, "id">>) => void;
  deleteEvent: (id: string) => void;

  // Settings & Data Management
  updateSettings: (updates: Partial<UserSettings>) => void;
  importWorldData: (rawJson: string) => boolean;
  resetWorldData: () => void;
}

const WorldContext = createContext<WorldContextValue | null>(null);

const STATIC_INITIAL_DAY = "2026-01-01";

export function WorldProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<WorldData>(() =>
    createSeedData(STATIC_INITIAL_DAY)
  );
  const [hydrated, setHydrated] = useState(false);
  const [todayKey, setTodayKey] = useState(STATIC_INITIAL_DAY);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (message: string, type: ToastMessage["type"] = "success") => {
      const id = createId("toast");
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const realToday = getTodayKey();
      setTodayKey(realToday);

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<WorldData>;
          const fallback = createSeedData(realToday);
          const mergedStudy: StudyState = {
            ...fallback.study,
            ...(parsed.study ?? {}),
            sessionsCompletedToday:
              parsed.study?.lastSessionDate === realToday
                ? parsed.study.sessionsCompletedToday ?? 0
                : 0,
            lastSessionDate: realToday,
          };
          setData({
            tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
            habits: Array.isArray(parsed.habits)
              ? parsed.habits
              : fallback.habits,
            study: mergedStudy,
            journal: Array.isArray(parsed.journal)
              ? parsed.journal
              : fallback.journal,
            memories: Array.isArray(parsed.memories)
              ? parsed.memories
              : fallback.memories,
            wishlist: Array.isArray(parsed.wishlist)
              ? parsed.wishlist
              : fallback.wishlist,
            events: Array.isArray(parsed.events)
              ? parsed.events
              : fallback.events,
            settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
          });
        } else {
          const seed = createSeedData(realToday);
          setData(seed);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        }
      } catch {
        const seed = createSeedData(realToday);
        setData(seed);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Quota errors are surfaced directly on memory upload
    }
  }, [data, hydrated]);

  // Apply theme palette & light/dark mode to <html>
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute("data-palette", data.settings.themePalette);
    if (data.settings.colorMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [data.settings.themePalette, data.settings.colorMode, hydrated]);

  // Tasks
  const addTask = useCallback(
    (task: Omit<PlannerTask, "id" | "createdAt" | "completed">) => {
      const newTask: PlannerTask = {
        ...task,
        id: createId("task"),
        completed: false,
        createdAt: getTodayKey(),
      };
      setData((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
      showToast("Task added to My Planner ✨");
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<PlannerTask, "id">>) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      showToast("Task updated 🌸");
    },
    [showToast]
  );

  const toggleTask = useCallback(
    (id: string) => {
      let becameComplete = false;
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== id) return t;
          becameComplete = !t.completed;
          return { ...t, completed: !t.completed };
        }),
      }));
      if (becameComplete) {
        showToast("Yay! Task completed 🎉");
      }
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      showToast("Task removed", "info");
    },
    [showToast]
  );

  // Habits
  const addHabit = useCallback(
    (habit: Omit<Habit, "id" | "createdAt" | "completedDates">) => {
      const newHabit: Habit = {
        ...habit,
        id: createId("habit"),
        completedDates: [],
        createdAt: getTodayKey(),
      };
      setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
      showToast("New habit added 🌱");
    },
    [showToast]
  );

  const updateHabit = useCallback(
    (id: string, updates: Partial<Omit<Habit, "id">>) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
      }));
      showToast("Habit updated 🌷");
    },
    [showToast]
  );

  const toggleHabitDate = useCallback(
    (id: string, dateKey: string) => {
      let checked = false;
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
          if (h.id !== id) return h;
          const exists = h.completedDates.includes(dateKey);
          checked = !exists;
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== dateKey)
              : [...h.completedDates, dateKey],
          };
        }),
      }));
      if (checked && dateKey === getTodayKey()) {
        showToast("Habit checked off for today! 💖");
      }
    },
    [showToast]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      }));
      showToast("Habit removed", "info");
    },
    [showToast]
  );

  // Study
  const updateStudyDurations = useCallback(
    (
      focusMinutes: number,
      shortBreakMinutes: number,
      longBreakMinutes: number
    ) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          focusMinutes,
          shortBreakMinutes,
          longBreakMinutes,
        },
      }));
      showToast("Timer durations saved ⏱️");
    },
    [showToast]
  );

  const setActiveSubject = useCallback((subjectId: string | null) => {
    setData((prev) => ({
      ...prev,
      study: { ...prev.study, activeSubjectId: subjectId },
    }));
  }, []);

  const recordCompletedStudySession = useCallback(
    (minutes: number, subjectId?: string | null) => {
      const today = getTodayKey();
      setData((prev) => {
        const targetSubjId =
          subjectId !== undefined ? subjectId : prev.study.activeSubjectId;
        const baseToday =
          prev.study.lastSessionDate === today
            ? prev.study.sessionsCompletedToday
            : 0;
        return {
          ...prev,
          study: {
            ...prev.study,
            sessionsCompletedToday: baseToday + 1,
            lastSessionDate: today,
            totalSessionsAllTime: prev.study.totalSessionsAllTime + 1,
            subjects: prev.study.subjects.map((s) =>
              s.id === targetSubjId
                ? { ...s, completedMinutes: s.completedMinutes + minutes }
                : s
            ),
          },
        };
      });
      showToast("Study session complete! Great focus 🌟");
    },
    [showToast]
  );

  const addStudySubject = useCallback(
    (subject: Omit<StudySubject, "id">) => {
      const newSubj: StudySubject = { ...subject, id: createId("subj") };
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          subjects: [...prev.study.subjects, newSubj],
          activeSubjectId: prev.study.activeSubjectId ?? newSubj.id,
        },
      }));
      showToast("Subject card added 📚");
    },
    [showToast]
  );

  const updateStudySubject = useCallback(
    (id: string, updates: Partial<Omit<StudySubject, "id">>) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          subjects: prev.study.subjects.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        },
      }));
      showToast("Subject updated ✨");
    },
    [showToast]
  );

  const logSubjectMinutes = useCallback(
    (id: string, minutes: number) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          subjects: prev.study.subjects.map((s) =>
            s.id === id
              ? {
                  ...s,
                  completedMinutes: Math.max(0, s.completedMinutes + minutes),
                }
              : s
          ),
        },
      }));
      showToast(`Added ${minutes} mins to subject 📖`);
    },
    [showToast]
  );

  const deleteStudySubject = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          activeSubjectId:
            prev.study.activeSubjectId === id ? null : prev.study.activeSubjectId,
          subjects: prev.study.subjects.filter((s) => s.id !== id),
        },
      }));
      showToast("Subject removed", "info");
    },
    [showToast]
  );

  const addStudyGoal = useCallback(
    (title: string) => {
      const goal: StudyGoal = { id: createId("sgoal"), title, completed: false };
      setData((prev) => ({
        ...prev,
        study: { ...prev.study, goals: [...prev.study.goals, goal] },
      }));
      showToast("Study goal added 🎯");
    },
    [showToast]
  );

  const toggleStudyGoal = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      study: {
        ...prev.study,
        goals: prev.study.goals.map((g) =>
          g.id === id ? { ...g, completed: !g.completed } : g
        ),
      },
    }));
  }, []);

  const deleteStudyGoal = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          goals: prev.study.goals.filter((g) => g.id !== id),
        },
      }));
      showToast("Study goal removed", "info");
    },
    [showToast]
  );

  // Journal
  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "updatedAt">) => {
      const newEntry: JournalEntry = {
        ...entry,
        id: createId("journal"),
        updatedAt: getTodayKey(),
      };
      setData((prev) => ({
        ...prev,
        journal: [newEntry, ...prev.journal],
      }));
      showToast("Diary entry tucked away safely 💌");
    },
    [showToast]
  );

  const updateJournalEntry = useCallback(
    (id: string, updates: Partial<Omit<JournalEntry, "id">>) => {
      setData((prev) => ({
        ...prev,
        journal: prev.journal.map((j) =>
          j.id === id ? { ...j, ...updates, updatedAt: getTodayKey() } : j
        ),
      }));
      showToast("Journal entry updated ✨");
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        journal: prev.journal.filter((j) => j.id !== id),
      }));
      showToast("Journal entry deleted", "info");
    },
    [showToast]
  );

  // Memories
  const addMemory = useCallback(
    (memory: Omit<MemoryItem, "id" | "createdAt">): boolean => {
      const newMemory: MemoryItem = {
        ...memory,
        id: createId("mem"),
        createdAt: getTodayKey(),
      };
      try {
        const nextMemories = [newMemory, ...data.memories];
        const testPayload = JSON.stringify({ ...data, memories: nextMemories });
        window.localStorage.setItem(STORAGE_KEY, testPayload);
        setData((prev) => ({ ...prev, memories: [newMemory, ...prev.memories] }));
        showToast("Memory framed in your gallery 📸");
        return true;
      } catch {
        showToast(
          "Image is too large for browser storage. Please choose a smaller photo.",
          "error"
        );
        return false;
      }
    },
    [data, showToast]
  );

  const updateMemory = useCallback(
    (id: string, updates: Partial<Omit<MemoryItem, "id">>) => {
      setData((prev) => ({
        ...prev,
        memories: prev.memories.map((m) =>
          m.id === id ? { ...m, ...updates } : m
        ),
      }));
      showToast("Memory updated 🎀");
    },
    [showToast]
  );

  const toggleMemoryFavorite = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.id === id ? { ...m, favorite: !m.favorite } : m
      ),
    }));
  }, []);

  const deleteMemory = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        memories: prev.memories.filter((m) => m.id !== id),
      }));
      showToast("Memory removed from gallery", "info");
    },
    [showToast]
  );

  // Wishlist
  const addWishlistItem = useCallback(
    (item: Omit<WishlistItem, "id" | "createdAt" | "completed">) => {
      const newItem: WishlistItem = {
        ...item,
        id: createId("wish"),
        completed: false,
        createdAt: getTodayKey(),
      };
      setData((prev) => ({
        ...prev,
        wishlist: [newItem, ...prev.wishlist],
      }));
      showToast("Wish added to your bucket list 🌟");
    },
    [showToast]
  );

  const updateWishlistItem = useCallback(
    (id: string, updates: Partial<Omit<WishlistItem, "id">>) => {
      setData((prev) => ({
        ...prev,
        wishlist: prev.wishlist.map((w) =>
          w.id === id ? { ...w, ...updates } : w
        ),
      }));
      showToast("Wish updated 🌸");
    },
    [showToast]
  );

  const toggleWishlistItem = useCallback(
    (id: string) => {
      let achieved = false;
      setData((prev) => ({
        ...prev,
        wishlist: prev.wishlist.map((w) => {
          if (w.id !== id) return w;
          achieved = !w.completed;
          return { ...w, completed: !w.completed };
        }),
      }));
      if (achieved) {
        showToast("Dream came true! Marked achieved 🎉✨");
      }
    },
    [showToast]
  );

  const deleteWishlistItem = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        wishlist: prev.wishlist.filter((w) => w.id !== id),
      }));
      showToast("Wish removed", "info");
    },
    [showToast]
  );

  // Events
  const addEvent = useCallback(
    (event: Omit<CalendarEvent, "id">) => {
      const newEv: CalendarEvent = { ...event, id: createId("ev") };
      setData((prev) => ({ ...prev, events: [...prev.events, newEv] }));
      showToast("Event pinned to calendar 📅");
    },
    [showToast]
  );

  const updateEvent = useCallback(
    (id: string, updates: Partial<Omit<CalendarEvent, "id">>) => {
      setData((prev) => ({
        ...prev,
        events: prev.events.map((e) =>
          e.id === id ? { ...e, ...updates } : e
        ),
      }));
      showToast("Event updated 🌸");
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
      }));
      showToast("Event removed", "info");
    },
    [showToast]
  );

  // Settings
  const updateSettings = useCallback(
    (updates: Partial<UserSettings>) => {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      showToast("Personalization saved 💖");
    },
    [showToast]
  );

  const importWorldData = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as WorldData;
        if (!parsed || !Array.isArray(parsed.tasks) || !parsed.settings) {
          showToast("That file doesn't look like a valid backup.", "error");
          return false;
        }
        setData(parsed);
        showToast("Backup restored successfully! ✨");
        return true;
      } catch {
        showToast("Could not read backup file.", "error");
        return false;
      }
    },
    [showToast]
  );

  const resetWorldData = useCallback(() => {
    const fresh = createSeedData(getTodayKey());
    setData(fresh);
    showToast("Restored to starter gift state 🌸", "info");
  }, [showToast]);

  return (
    <WorldContext.Provider
      value={{
        data,
        hydrated,
        todayKey,
        showToast,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        addHabit,
        updateHabit,
        toggleHabitDate,
        deleteHabit,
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
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        addMemory,
        updateMemory,
        toggleMemoryFavorite,
        deleteMemory,
        addWishlistItem,
        updateWishlistItem,
        toggleWishlistItem,
        deleteWishlistItem,
        addEvent,
        updateEvent,
        deleteEvent,
        updateSettings,
        importWorldData,
        resetWorldData,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </WorldContext.Provider>
  );
}

export function useWorld() {
  const ctx = useContext(WorldContext);
  if (!ctx) {
    throw new Error("useWorld must be used inside WorldProvider");
  }
  return ctx;
}
