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
  StudySubject,
  ToastMessage,
  UserSettings,
  WishlistItem,
  WorldData,
} from "@/types/world";
import { createSeedData } from "@/lib/seed";
import { getTodayKey } from "@/lib/date";
import { worldApi } from "@/lib/api";
import { ToastContainer } from "@/components/ui/ToastContainer";

const THEME_CACHE_KEY = "her-little-world-theme-v1";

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
  uploadMemoryImage: (file: File) => Promise<{
    imageUrl: string;
    imagePublicId?: string;
  }>;
  addMemory: (
    memory: Omit<MemoryItem, "id" | "createdAt">
  ) => Promise<boolean>;
  updateMemory: (
    id: string,
    updates: Partial<Omit<MemoryItem, "id">>
  ) => Promise<void>;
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
  importWorldData: (rawJson: string) => Promise<boolean>;
  resetWorldData: () => Promise<void>;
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

  const refreshWorld = useCallback(async () => {
    const serverData = await worldApi.getWorld();
    setData(serverData);
    return serverData;
  }, []);

  // Hydrate from MongoDB via backend API on client mount
  useEffect(() => {
    let active = true;
    const realToday = getTodayKey();

    // Apply cached theme immediately to reduce flicker before API resolves
    try {
      const cachedTheme = window.localStorage.getItem(THEME_CACHE_KEY);
      if (cachedTheme) {
        const parsed = JSON.parse(cachedTheme) as {
          themePalette?: string;
          colorMode?: string;
        };
        if (parsed.themePalette) {
          document.documentElement.setAttribute(
            "data-palette",
            parsed.themePalette
          );
        }
        if (parsed.colorMode === "dark") {
          document.documentElement.classList.add("dark");
        }
      }
    } catch {
      // Ignore cache read error
    }

    worldApi
      .getWorld()
      .then((world) => {
        if (!active) return;
        setTodayKey(realToday);
        setData(world);
      })
      .catch((err) => {
        if (!active) return;
        setTodayKey(realToday);
        const message =
          err instanceof Error
            ? err.message
            : "Could not connect to server.";
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  // Apply theme palette & light/dark mode to <html> and cache lightweight UI preference
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.setAttribute("data-palette", data.settings.themePalette);
    if (data.settings.colorMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(
        THEME_CACHE_KEY,
        JSON.stringify({
          themePalette: data.settings.themePalette,
          colorMode: data.settings.colorMode,
        })
      );
    } catch {
      // Ignore cache error
    }
  }, [data.settings.themePalette, data.settings.colorMode, hydrated]);

  // Tasks
  const addTask = useCallback(
    (task: Omit<PlannerTask, "id" | "createdAt" | "completed">) => {
      worldApi
        .createTask(task)
        .then((created) => {
          setData((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
          showToast("Task added to My Planner ✨");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to save task.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<PlannerTask, "id">>) => {
      worldApi
        .updateTask(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? updated : t)),
          }));
          showToast("Task updated 🌸");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update task.",
            "error"
          );
        });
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

      worldApi
        .toggleTask(id)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? updated : t)),
          }));
          if (becameComplete) {
            showToast("Yay! Task completed 🎉");
          }
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to toggle task.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      worldApi
        .deleteTask(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            tasks: prev.tasks.filter((t) => t.id !== id),
          }));
          showToast("Task removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete task.",
            "error"
          );
        });
    },
    [showToast]
  );

  // Habits
  const addHabit = useCallback(
    (habit: Omit<Habit, "id" | "createdAt" | "completedDates">) => {
      worldApi
        .createHabit(habit)
        .then((created) => {
          setData((prev) => ({ ...prev, habits: [...prev.habits, created] }));
          showToast("New habit added 🌱");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to add habit.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateHabit = useCallback(
    (id: string, updates: Partial<Omit<Habit, "id">>) => {
      worldApi
        .updateHabit(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            habits: prev.habits.map((h) => (h.id === id ? updated : h)),
          }));
          showToast("Habit updated 🌷");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update habit.",
            "error"
          );
        });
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

      worldApi
        .toggleHabitDate(id, dateKey)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            habits: prev.habits.map((h) => (h.id === id ? updated : h)),
          }));
          if (checked && dateKey === getTodayKey()) {
            showToast("Habit checked off for today! 💖");
          }
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to update habit.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      worldApi
        .deleteHabit(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            habits: prev.habits.filter((h) => h.id !== id),
          }));
          showToast("Habit removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete habit.",
            "error"
          );
        });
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
      worldApi
        .updateStudyDurations(focusMinutes, shortBreakMinutes, longBreakMinutes)
        .then(() => {
          showToast("Timer durations saved ⏱️");
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to save durations.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const setActiveSubject = useCallback(
    (subjectId: string | null) => {
      setData((prev) => ({
        ...prev,
        study: { ...prev.study, activeSubjectId: subjectId },
      }));
      worldApi.setActiveStudySubject(subjectId).catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Failed to update active subject.",
          "error"
        );
      });
    },
    [showToast]
  );

  const recordCompletedStudySession = useCallback(
    (minutes: number, subjectId?: string | null) => {
      const today = getTodayKey();
      const targetSubjId =
        subjectId !== undefined ? subjectId : data.study.activeSubjectId;
      const matched = data.study.subjects.find((s) => s.id === targetSubjId);

      setData((prev) => {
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

      worldApi
        .saveStudySession({
          subject: matched?.name || "General Focus",
          subjectId: targetSubjId ?? null,
          duration: minutes,
          sessionType: "pomodoro",
        })
        .then((res) => {
          setData((prev) => ({
            ...prev,
            study: {
              ...prev.study,
              subjects: res.subjects,
            },
          }));
          showToast("Study session complete! Great focus 🌟");
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to save study session.",
            "error"
          );
        });
    },
    [data.study.activeSubjectId, data.study.subjects, refreshWorld, showToast]
  );

  const addStudySubject = useCallback(
    (subject: Omit<StudySubject, "id">) => {
      worldApi
        .addStudySubject(subject)
        .then((created) => {
          setData((prev) => ({
            ...prev,
            study: {
              ...prev.study,
              subjects: [...prev.study.subjects, created],
              activeSubjectId: prev.study.activeSubjectId ?? created.id,
            },
          }));
          showToast("Subject card added 📚");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to add subject.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateStudySubject = useCallback(
    (id: string, updates: Partial<Omit<StudySubject, "id">>) => {
      worldApi
        .updateStudySubject(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            study: {
              ...prev.study,
              subjects: prev.study.subjects.map((s) =>
                s.id === id ? updated : s
              ),
            },
          }));
          showToast("Subject updated ✨");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update subject.",
            "error"
          );
        });
    },
    [showToast]
  );

  const logSubjectMinutes = useCallback(
    (id: string, minutes: number) => {
      const matched = data.study.subjects.find((s) => s.id === id);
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

      worldApi
        .saveStudySession({
          subject: matched?.name || "Study",
          subjectId: id,
          duration: minutes,
          sessionType: "manual",
        })
        .then((res) => {
          setData((prev) => ({
            ...prev,
            study: { ...prev.study, subjects: res.subjects },
          }));
          showToast(`Added ${minutes} mins to subject 📖`);
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to log study minutes.",
            "error"
          );
        });
    },
    [data.study.subjects, refreshWorld, showToast]
  );

  const deleteStudySubject = useCallback(
    (id: string) => {
      worldApi
        .deleteStudySubject(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            study: {
              ...prev.study,
              activeSubjectId:
                prev.study.activeSubjectId === id
                  ? null
                  : prev.study.activeSubjectId,
              subjects: prev.study.subjects.filter((s) => s.id !== id),
            },
          }));
          showToast("Subject removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete subject.",
            "error"
          );
        });
    },
    [showToast]
  );

  const addStudyGoal = useCallback(
    (title: string) => {
      worldApi
        .addStudyGoal(title)
        .then((goal) => {
          setData((prev) => ({
            ...prev,
            study: { ...prev.study, goals: [...prev.study.goals, goal] },
          }));
          showToast("Study goal added 🎯");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to add goal.",
            "error"
          );
        });
    },
    [showToast]
  );

  const toggleStudyGoal = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          goals: prev.study.goals.map((g) =>
            g.id === id ? { ...g, completed: !g.completed } : g
          ),
        },
      }));
      worldApi.toggleStudyGoal(id).catch((err) => {
        refreshWorld().catch(() => undefined);
        showToast(
          err instanceof Error ? err.message : "Failed to update goal.",
          "error"
        );
      });
    },
    [refreshWorld, showToast]
  );

  const deleteStudyGoal = useCallback(
    (id: string) => {
      worldApi
        .deleteStudyGoal(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            study: {
              ...prev.study,
              goals: prev.study.goals.filter((g) => g.id !== id),
            },
          }));
          showToast("Study goal removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete goal.",
            "error"
          );
        });
    },
    [showToast]
  );

  // Journal
  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "updatedAt">) => {
      worldApi
        .createJournalEntry(entry)
        .then((created) => {
          setData((prev) => ({
            ...prev,
            journal: [created, ...prev.journal],
          }));
          showToast("Diary entry tucked away safely 💌");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to save diary entry.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateJournalEntry = useCallback(
    (id: string, updates: Partial<Omit<JournalEntry, "id">>) => {
      worldApi
        .updateJournalEntry(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            journal: prev.journal.map((j) => (j.id === id ? updated : j)),
          }));
          showToast("Journal entry updated ✨");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update entry.",
            "error"
          );
        });
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      worldApi
        .deleteJournalEntry(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            journal: prev.journal.filter((j) => j.id !== id),
          }));
          showToast("Journal entry deleted", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete entry.",
            "error"
          );
        });
    },
    [showToast]
  );

  // Memories
  const uploadMemoryImage = useCallback(async (file: File) => {
    const uploaded = await worldApi.uploadMemoryImage(file);
    return {
      imageUrl: uploaded.imageUrl,
      imagePublicId: uploaded.imagePublicId,
    };
  }, []);

  const addMemory = useCallback(
    async (memory: Omit<MemoryItem, "id" | "createdAt">): Promise<boolean> => {
      try {
        const created = await worldApi.createMemory(memory);
        setData((prev) => ({
          ...prev,
          memories: [created, ...prev.memories],
        }));
        showToast("Memory framed in your gallery 📸");
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to save memory.",
          "error"
        );
        return false;
      }
    },
    [showToast]
  );

  const updateMemory = useCallback(
    async (id: string, updates: Partial<Omit<MemoryItem, "id">>) => {
      try {
        const updated = await worldApi.updateMemory(id, updates);
        setData((prev) => ({
          ...prev,
          memories: prev.memories.map((m) => (m.id === id ? updated : m)),
        }));
        showToast("Memory updated 🎀");
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to update memory.",
          "error"
        );
      }
    },
    [showToast]
  );

  const toggleMemoryFavorite = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        memories: prev.memories.map((m) =>
          m.id === id ? { ...m, favorite: !m.favorite } : m
        ),
      }));
      worldApi
        .toggleMemoryFavorite(id)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            memories: prev.memories.map((m) => (m.id === id ? updated : m)),
          }));
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to update favorite.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const deleteMemory = useCallback(
    (id: string) => {
      worldApi
        .deleteMemory(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            memories: prev.memories.filter((m) => m.id !== id),
          }));
          showToast("Memory removed from gallery", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete memory.",
            "error"
          );
        });
    },
    [showToast]
  );

  // Wishlist
  const addWishlistItem = useCallback(
    (item: Omit<WishlistItem, "id" | "createdAt" | "completed">) => {
      worldApi
        .createWishlistItem(item)
        .then((created) => {
          setData((prev) => ({
            ...prev,
            wishlist: [created, ...prev.wishlist],
          }));
          showToast("Wish added to your bucket list 🌟");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to add wish.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateWishlistItem = useCallback(
    (id: string, updates: Partial<Omit<WishlistItem, "id">>) => {
      worldApi
        .updateWishlistItem(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            wishlist: prev.wishlist.map((w) => (w.id === id ? updated : w)),
          }));
          showToast("Wish updated 🌸");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update wish.",
            "error"
          );
        });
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

      worldApi
        .toggleWishlistItem(id)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            wishlist: prev.wishlist.map((w) => (w.id === id ? updated : w)),
          }));
          if (achieved) {
            showToast("Dream came true! Marked achieved 🎉✨");
          }
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to update wish.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const deleteWishlistItem = useCallback(
    (id: string) => {
      worldApi
        .deleteWishlistItem(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            wishlist: prev.wishlist.filter((w) => w.id !== id),
          }));
          showToast("Wish removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete wish.",
            "error"
          );
        });
    },
    [showToast]
  );

  // Events
  const addEvent = useCallback(
    (event: Omit<CalendarEvent, "id">) => {
      worldApi
        .createEvent(event)
        .then((created) => {
          setData((prev) => ({ ...prev, events: [...prev.events, created] }));
          showToast("Event pinned to calendar 📅");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to save event.",
            "error"
          );
        });
    },
    [showToast]
  );

  const updateEvent = useCallback(
    (id: string, updates: Partial<Omit<CalendarEvent, "id">>) => {
      worldApi
        .updateEvent(id, updates)
        .then((updated) => {
          setData((prev) => ({
            ...prev,
            events: prev.events.map((e) => (e.id === id ? updated : e)),
          }));
          showToast("Event updated 🌸");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to update event.",
            "error"
          );
        });
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      worldApi
        .deleteEvent(id)
        .then(() => {
          setData((prev) => ({
            ...prev,
            events: prev.events.filter((e) => e.id !== id),
          }));
          showToast("Event removed", "info");
        })
        .catch((err) => {
          showToast(
            err instanceof Error ? err.message : "Failed to delete event.",
            "error"
          );
        });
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
      worldApi
        .updateSettings(updates)
        .then((updated) => {
          setData((prev) => ({ ...prev, settings: updated }));
          showToast("Personalization saved 💖");
        })
        .catch((err) => {
          refreshWorld().catch(() => undefined);
          showToast(
            err instanceof Error ? err.message : "Failed to save settings.",
            "error"
          );
        });
    },
    [refreshWorld, showToast]
  );

  const importWorldData = useCallback(
    async (rawJson: string): Promise<boolean> => {
      try {
        const parsed = JSON.parse(rawJson) as WorldData;
        if (!parsed || !Array.isArray(parsed.tasks) || !parsed.settings) {
          showToast("That file doesn't look like a valid backup.", "error");
          return false;
        }
        const restored = await worldApi.importWorld(parsed);
        setData(restored);
        showToast("Backup restored successfully! ✨");
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Could not read backup file.",
          "error"
        );
        return false;
      }
    },
    [showToast]
  );

  const resetWorldData = useCallback(async () => {
    try {
      const fresh = await worldApi.resetWorld();
      setData(fresh);
      showToast("Restored to starter gift state 🌸", "info");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to reset data.",
        "error"
      );
    }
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
        uploadMemoryImage,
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
