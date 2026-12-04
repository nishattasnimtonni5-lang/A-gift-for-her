import {
  CalendarEvent,
  Habit,
  JournalEntry,
  MemoryItem,
  PlannerTask,
  StudyGoal,
  StudySubject,
  UserSettings,
  WishlistItem,
  WorldData,
} from "@/types/world";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !json?.success) {
    throw new ApiClientError(
      json?.message || `Request failed with status ${res.status}`,
      res.status
    );
  }

  return json.data;
}

export function resolveAssetUrl(url: string | undefined): string {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  if (url.startsWith("/")) {
    return `${API_BASE_URL}${url}`;
  }
  return `${API_BASE_URL}/${url}`;
}

export const worldApi = {
  getWorld: () => apiRequest<WorldData>("/api/world"),

  importWorld: (payload: WorldData) =>
    apiRequest<WorldData>("/api/world/import", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resetWorld: () =>
    apiRequest<WorldData>("/api/world/reset", {
      method: "POST",
    }),

  // Tasks
  createTask: (task: Omit<PlannerTask, "id" | "createdAt" | "completed">) =>
    apiRequest<PlannerTask>("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: task.title,
        description: task.notes ?? "",
        notes: task.notes ?? "",
        category: task.category,
        priority: task.priority,
        dueDate: task.dueDate,
      }),
    }),

  updateTask: (id: string, updates: Partial<Omit<PlannerTask, "id">>) =>
    apiRequest<PlannerTask>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        ...updates,
        ...(updates.notes !== undefined ? { description: updates.notes } : {}),
      }),
    }),

  toggleTask: (id: string) =>
    apiRequest<PlannerTask>(`/api/tasks/${id}/toggle`, {
      method: "PATCH",
    }),

  deleteTask: (id: string) =>
    apiRequest<{ id: string }>(`/api/tasks/${id}`, {
      method: "DELETE",
    }),

  // Habits
  createHabit: (habit: Omit<Habit, "id" | "createdAt" | "completedDates">) =>
    apiRequest<Habit>("/api/habits", {
      method: "POST",
      body: JSON.stringify(habit),
    }),

  updateHabit: (id: string, updates: Partial<Omit<Habit, "id">>) =>
    apiRequest<Habit>(`/api/habits/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  toggleHabitDate: (id: string, date: string) =>
    apiRequest<Habit>(`/api/habits/${id}/toggle`, {
      method: "POST",
      body: JSON.stringify({ date }),
    }),

  deleteHabit: (id: string) =>
    apiRequest<{ id: string }>(`/api/habits/${id}`, {
      method: "DELETE",
    }),

  // Study
  updateStudyDurations: (
    focusMinutes: number,
    shortBreakMinutes: number,
    longBreakMinutes: number
  ) =>
    apiRequest<{
      focusMinutes: number;
      shortBreakMinutes: number;
      longBreakMinutes: number;
    }>("/api/study/durations", {
      method: "PUT",
      body: JSON.stringify({
        focusMinutes,
        shortBreakMinutes,
        longBreakMinutes,
      }),
    }),

  setActiveStudySubject: (activeSubjectId: string | null) =>
    apiRequest<{ activeSubjectId: string | null }>("/api/study/active-subject", {
      method: "PUT",
      body: JSON.stringify({ activeSubjectId }),
    }),

  saveStudySession: (payload: {
    subject?: string;
    subjectId?: string | null;
    duration: number;
    sessionType: "pomodoro" | "manual";
  }) =>
    apiRequest<{
      session: { id: string; subject: string; duration: number; completedAt: string };
      subjects: StudySubject[];
    }>("/api/study/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addStudySubject: (subject: Omit<StudySubject, "id">) =>
    apiRequest<StudySubject>("/api/study/subjects", {
      method: "POST",
      body: JSON.stringify(subject),
    }),

  updateStudySubject: (
    id: string,
    updates: Partial<Omit<StudySubject, "id">>
  ) =>
    apiRequest<StudySubject>(`/api/study/subjects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  deleteStudySubject: (id: string) =>
    apiRequest<{ id: string }>(`/api/study/subjects/${id}`, {
      method: "DELETE",
    }),

  addStudyGoal: (title: string) =>
    apiRequest<StudyGoal>("/api/study/goals", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),

  toggleStudyGoal: (id: string) =>
    apiRequest<StudyGoal>(`/api/study/goals/${id}/toggle`, {
      method: "PATCH",
    }),

  deleteStudyGoal: (id: string) =>
    apiRequest<{ id: string }>(`/api/study/goals/${id}`, {
      method: "DELETE",
    }),

  // Journal
  createJournalEntry: (entry: Omit<JournalEntry, "id" | "updatedAt">) =>
    apiRequest<JournalEntry>("/api/journal", {
      method: "POST",
      body: JSON.stringify(entry),
    }),

  updateJournalEntry: (
    id: string,
    updates: Partial<Omit<JournalEntry, "id">>
  ) =>
    apiRequest<JournalEntry>(`/api/journal/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  deleteJournalEntry: (id: string) =>
    apiRequest<{ id: string }>(`/api/journal/${id}`, {
      method: "DELETE",
    }),

  // Memories
  uploadMemoryImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return apiRequest<{
      imageUrl: string;
      imagePublicId?: string;
      storageProvider: string;
    }>("/api/memories/upload", {
      method: "POST",
      body: formData,
    });
  },

  createMemory: (
    memory: Omit<MemoryItem, "id" | "createdAt"> & { imagePublicId?: string }
  ) =>
    apiRequest<MemoryItem>("/api/memories", {
      method: "POST",
      body: JSON.stringify({
        title: memory.title,
        description: memory.description,
        imageUrl: memory.imageUrl ?? memory.imageDataUrl,
        imagePublicId: memory.imagePublicId,
        date: memory.date,
        favorite: memory.favorite,
      }),
    }),

  updateMemory: (
    id: string,
    updates: Partial<Omit<MemoryItem, "id">> & { imagePublicId?: string }
  ) =>
    apiRequest<MemoryItem>(`/api/memories/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        ...updates,
        ...(updates.imageDataUrl !== undefined && updates.imageUrl === undefined
          ? { imageUrl: updates.imageDataUrl }
          : {}),
      }),
    }),

  toggleMemoryFavorite: (id: string) =>
    apiRequest<MemoryItem>(`/api/memories/${id}/favorite`, {
      method: "PATCH",
    }),

  deleteMemory: (id: string) =>
    apiRequest<{ id: string }>(`/api/memories/${id}`, {
      method: "DELETE",
    }),

  // Wishlist
  createWishlistItem: (
    item: Omit<WishlistItem, "id" | "createdAt" | "completed">
  ) =>
    apiRequest<WishlistItem>("/api/wishlist", {
      method: "POST",
      body: JSON.stringify(item),
    }),

  updateWishlistItem: (
    id: string,
    updates: Partial<Omit<WishlistItem, "id">>
  ) =>
    apiRequest<WishlistItem>(`/api/wishlist/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  toggleWishlistItem: (id: string) =>
    apiRequest<WishlistItem>(`/api/wishlist/${id}/toggle`, {
      method: "PATCH",
    }),

  deleteWishlistItem: (id: string) =>
    apiRequest<{ id: string }>(`/api/wishlist/${id}`, {
      method: "DELETE",
    }),

  // Calendar Events
  createEvent: (event: Omit<CalendarEvent, "id">) =>
    apiRequest<CalendarEvent>("/api/events", {
      method: "POST",
      body: JSON.stringify({
        title: event.title,
        description: event.notes ?? "",
        notes: event.notes ?? "",
        date: event.date,
        time: event.time ?? "",
        category: event.category,
        isYearly: Boolean(event.isYearly),
      }),
    }),

  updateEvent: (id: string, updates: Partial<Omit<CalendarEvent, "id">>) =>
    apiRequest<CalendarEvent>(`/api/events/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        ...updates,
        ...(updates.notes !== undefined ? { description: updates.notes } : {}),
      }),
    }),

  deleteEvent: (id: string) =>
    apiRequest<{ id: string }>(`/api/events/${id}`, {
      method: "DELETE",
    }),

  // Settings
  updateSettings: (updates: Partial<UserSettings>) =>
    apiRequest<UserSettings>("/api/settings", {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
};
