export type TaskPriority = "low" | "medium" | "high";

export type TaskCategory =
  | "Personal"
  | "Study"
  | "Health"
  | "Creative"
  | "Errands";

export interface PlannerTask {
  id: string;
  title: string;
  notes?: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: "pink" | "lavender" | "peach" | "mint";
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export interface StudySubject {
  id: string;
  name: string;
  color: "pink" | "lavender" | "peach" | "mint" | "sky";
  targetMinutes: number;
  completedMinutes: number;
}

export interface StudyGoal {
  id: string;
  title: string;
  completed: boolean;
}

export interface StudyState {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsCompletedToday: number;
  lastSessionDate: string; // YYYY-MM-DD
  totalSessionsAllTime: number;
  activeSubjectId: string | null;
  subjects: StudySubject[];
  goals: StudyGoal[];
}

export type JournalMood =
  | "happy"
  | "grateful"
  | "dreamy"
  | "calm"
  | "inspired"
  | "tired"
  | "excited"
  | "reflective";

export interface JournalEntry {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  mood: JournalMood;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  imageUrl?: string;
  imageDataUrl: string;
  imagePublicId?: string;
  favorite: boolean;
  createdAt: string;
}

export type WishlistTerm = "short-term" | "long-term";
export type WishlistCategory =
  | "Travel"
  | "Self-Care"
  | "Creative"
  | "Milestones"
  | "Little Joys";

export interface WishlistItem {
  id: string;
  title: string;
  description?: string;
  term: WishlistTerm;
  category: WishlistCategory;
  completed: boolean;
  createdAt: string;
}

export type EventCategory =
  | "Birthday"
  | "Special Date"
  | "Study"
  | "Hangout"
  | "Reminder";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  category: EventCategory;
  notes?: string;
  isYearly?: boolean;
}

export type ThemePalette = "sakura" | "peach" | "lilac" | "mint";
export type ColorMode = "light" | "dark";

export interface UserSettings {
  displayName: string;
  tagline: string;
  birthdayDate: string; // MM-DD or YYYY-MM-DD
  themePalette: ThemePalette;
  colorMode: ColorMode;
  soundEnabled: boolean;
  siblingLetter: string;
  siblingSignature: string;
  claimedCoupons?: string[];
}

export interface WorldData {
  tasks: PlannerTask[];
  habits: Habit[];
  study: StudyState;
  journal: JournalEntry[];
  memories: MemoryItem[];
  wishlist: WishlistItem[];
  events: CalendarEvent[];
  settings: UserSettings;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "info" | "error";
}
