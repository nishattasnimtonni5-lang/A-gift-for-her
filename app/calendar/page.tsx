"use client";

import React, { useMemo, useState } from "react";
import {
  Cake,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { CalendarEvent, EventCategory } from "@/types/world";
import {
  formatReadableDate,
  getDaysUntilDate,
  getMonthCalendarCells,
  parseDateKey,
} from "@/lib/date";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

const EVENT_CATEGORIES: EventCategory[] = [
  "Birthday",
  "Special Date",
  "Study",
  "Hangout",
  "Reminder",
];

const CATEGORY_STYLES: Record<EventCategory, string> = {
  Birthday: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300",
  "Special Date":
    "bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
  Study: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  Hangout:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  Reminder:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
  const { data, todayKey, addEvent, updateEvent, deleteEvent } = useWorld();

  const initialDate = parseDateKey(todayKey);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Sync initial view once real todayKey resolves
  const [syncedToday, setSyncedToday] = useState(false);
  if (!syncedToday && todayKey !== "2026-01-01") {
    const dt = parseDateKey(todayKey);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    setSelectedDateKey(todayKey);
    setSyncedToday(true);
  }

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(
    null
  );

  // Form
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayKey);
  const [time, setTime] = useState("");
  const [category, setCategory] = useState<EventCategory>("Special Date");
  const [notes, setNotes] = useState("");
  const [isYearly, setIsYearly] = useState(false);
  const [formError, setFormError] = useState("");

  const monthCells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  const eventsForCell = (cellKey: string) => {
    const monthDay = cellKey.slice(5); // MM-DD
    return data.events.filter(
      (ev) => ev.date === cellKey || (ev.isYearly && ev.date.slice(5) === monthDay)
    );
  };

  const selectedDayEvents = useMemo(
    () => eventsForCell(selectedDateKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.events, selectedDateKey]
  );

  const birthdayAndSpecialReminders = useMemo(() => {
    return [...data.events]
      .filter(
        (ev) =>
          ev.category === "Birthday" ||
          ev.category === "Special Date" ||
          ev.isYearly
      )
      .map((ev) => ({
        ...ev,
        daysUntil: getDaysUntilDate(ev.date, todayKey, ev.isYearly),
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [data.events, todayKey]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    const dt = parseDateKey(todayKey);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    setSelectedDateKey(todayKey);
  };

  const openNewModal = (prefillDate?: string) => {
    setEditingEvent(null);
    setTitle("");
    setDate(prefillDate ?? selectedDateKey);
    setTime("");
    setCategory("Special Date");
    setNotes("");
    setIsYearly(false);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (ev: CalendarEvent) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time ?? "");
    setCategory(ev.category);
    setNotes(ev.notes ?? "");
    setIsYearly(Boolean(ev.isYearly));
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter an event title.");
      return;
    }
    if (!date) {
      setFormError("Please choose a date.");
      return;
    }

    if (editingEvent) {
      updateEvent(editingEvent.id, {
        title: title.trim(),
        date,
        time: time.trim() || undefined,
        category,
        notes: notes.trim() || undefined,
        isYearly,
      });
    } else {
      addEvent({
        title: title.trim(),
        date,
        time: time.trim() || undefined,
        category,
        notes: notes.trim() || undefined,
        isYearly,
      });
    }
    setSelectedDateKey(date);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            My Calendar
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Keep track of birthdays, celebrations, cozy hangouts, and important dates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNewModal(selectedDateKey)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {/* Main Grid: Monthly Calendar + Selected Day / Special Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Calendar */}
        <div className="lg:col-span-8 pastel-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold text-[var(--text-main)]">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={jumpToToday}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)] cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[var(--text-muted)]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-2">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const cellEvents = eventsForCell(cell.dateKey);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  className={`min-h-[68px] sm:min-h-[82px] p-1.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? "border-pink-500 bg-[var(--accent-soft)]/70 ring-2 ring-pink-300/60"
                      : isToday
                        ? "border-violet-400 bg-[var(--accent-soft-2)]/60"
                        : "border-[var(--border-soft)] hover:bg-[var(--bg-soft)]/70"
                  } ${!cell.inCurrentMonth ? "opacity-40" : ""}`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold ${
                      isToday
                        ? "pastel-gradient-btn text-white"
                        : "text-[var(--text-main)]"
                    }`}
                  >
                    {cell.day}
                  </span>

                  <div className="space-y-0.5 w-full overflow-hidden">
                    {cellEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md truncate ${CATEGORY_STYLES[ev.category]}`}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {cellEvents.length > 2 && (
                      <div className="text-[10px] text-[var(--text-muted)] px-1">
                        +{cellEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Selected Day Events + Birthday Reminders */}
        <div className="lg:col-span-4 space-y-5">
          {/* Selected Date Events */}
          <div className="pastel-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Selected Date
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--text-main)]">
                  {selectedDateKey === todayKey
                    ? `Today • ${formatReadableDate(selectedDateKey)}`
                    : formatReadableDate(selectedDateKey)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openNewModal(selectedDateKey)}
                aria-label="Add event on selected date"
                className="p-2 rounded-xl pastel-gradient-btn cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <CalendarDays className="w-7 h-7 mx-auto text-[var(--text-muted)] opacity-60" />
                <p className="text-xs text-[var(--text-muted)]">
                  Nothing planned for this date yet.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-[var(--bg-soft)]/80 border border-[var(--border-soft)] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mb-1 ${CATEGORY_STYLES[ev.category]}`}
                        >
                          {ev.category}
                          {ev.isYearly ? " • Yearly" : ""}
                        </span>
                        <h4 className="font-semibold text-sm text-[var(--text-main)]">
                          {ev.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(ev)}
                          aria-label="Edit event"
                          className="p-1.5 rounded-lg hover:bg-white/60 dark:hover:bg-black/20 text-[var(--text-muted)] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEventToDelete(ev)}
                          aria-label="Delete event"
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {ev.time && (
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {ev.time}
                      </p>
                    )}
                    {ev.notes && (
                      <p className="text-xs text-[var(--text-muted)]">
                        {ev.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Birthdays & Special Dates Reminders */}
          <div className="pastel-card rounded-3xl p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Cake className="w-5 h-5 text-[var(--accent-primary)]" />
              <h3 className="font-serif text-xl font-bold text-[var(--text-main)]">
                Birthdays & Special Dates
              </h3>
            </div>
            {birthdayAndSpecialReminders.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-3">
                Add birthdays or special anniversaries to see countdown reminders here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {birthdayAndSpecialReminders.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--bg-soft)]/70"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-main)] truncate">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {formatReadableDate(ev.date)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 text-[var(--accent-primary)]">
                      {ev.daysUntil === 0
                        ? "Today! 🎉"
                        : ev.daysUntil === 1
                          ? "Tomorrow"
                          : ev.daysUntil > 0
                            ? `${ev.daysUntil}d left`
                            : "Passed"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? "Edit Event" : "Add Calendar Event"}
        subtitle="Pin a birthday, reminder, or cozy plan."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Event Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Best Friend's Birthday"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Time (Optional)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any details or gift ideas..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isYearly}
              onChange={(e) => setIsYearly(e.target.checked)}
              className="rounded accent-pink-500 w-4 h-4"
            />
            Repeat every year (great for Birthdays & Anniversaries!)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl text-sm border border-[var(--border-soft)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
            >
              {editingEvent ? "Save Event" : "Pin Event"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={() => {
          if (eventToDelete) deleteEvent(eventToDelete.id);
        }}
        title="Delete Event?"
        description={`Remove "${eventToDelete?.title ?? ""}" from your calendar?`}
      />
    </div>
  );
}
