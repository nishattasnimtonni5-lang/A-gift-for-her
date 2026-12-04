export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysToKey(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return formatDateKey(dt);
}

export function formatReadableDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getTimeGreeting(hour: number): {
  greeting: string;
  subtitle: string;
  period: "morning" | "afternoon" | "evening" | "night";
} {
  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Good Morning",
      subtitle: "Fresh pages, soft sunlight, and gentle steps today.",
      period: "morning",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      greeting: "Good Afternoon",
      subtitle: "Take a sweet breath—you are doing wonderfully.",
      period: "afternoon",
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      greeting: "Good Evening",
      subtitle: "Golden hour calm for reflection, study, and little joys.",
      period: "evening",
    };
  }
  return {
    greeting: "Sweet Night",
    subtitle: "Wind down softly, starry thoughts and cozy dreams await.",
    period: "night",
  };
}

export function getLastNDaysKeys(n: number, endKey: string): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(addDaysToKey(endKey, -i));
  }
  return keys;
}

export function calculateHabitStreak(
  completedDates: string[],
  todayKey: string
): number {
  const set = new Set(completedDates);
  let cursor = set.has(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = addDaysToKey(cursor, -1);
  }
  return streak;
}

export function getDaysUntilDate(
  targetDateKey: string,
  todayKey: string,
  isYearly?: boolean
): number {
  const today = parseDateKey(todayKey);
  let target = parseDateKey(targetDateKey);

  if (isYearly) {
    target = new Date(
      today.getFullYear(),
      target.getMonth(),
      target.getDate()
    );
    if (target.getTime() < today.getTime()) {
      target = new Date(
        today.getFullYear() + 1,
        target.getMonth(),
        target.getDate()
      );
    }
  }

  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getMonthCalendarCells(year: number, monthIndex: number): {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const cells: { dateKey: string; day: number; inCurrentMonth: boolean }[] = [];

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startOffset + i);
    cells.push({
      dateKey: formatDateKey(cellDate),
      day: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}
