"use client";

import React, { useMemo, useState } from "react";
import {
  BookHeart,
  Calendar,
  Edit3,
  Feather,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { JournalEntry, JournalMood } from "@/types/world";
import { formatReadableDate } from "@/lib/date";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";

const MOODS: {
  value: JournalMood;
  label: string;
  emoji: string;
  pill: string;
}[] = [
  {
    value: "happy",
    label: "Happy",
    emoji: "😊",
    pill: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    value: "grateful",
    label: "Grateful",
    emoji: "💖",
    pill: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300",
  },
  {
    value: "dreamy",
    label: "Dreamy",
    emoji: "☁️",
    pill: "bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300",
  },
  {
    value: "calm",
    label: "Calm",
    emoji: "🍵",
    pill: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    value: "inspired",
    label: "Inspired",
    emoji: "✨",
    pill: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300",
  },
  {
    value: "excited",
    label: "Excited",
    emoji: "🎉",
    pill: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  },
  {
    value: "reflective",
    label: "Reflective",
    emoji: "🌙",
    pill: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  {
    value: "tired",
    label: "Tired",
    emoji: "🧸",
    pill: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
];

export default function JournalPage() {
  const {
    data,
    todayKey,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
  } = useWorld();

  const [moodFilter, setMoodFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [readingEntry, setReadingEntry] = useState<JournalEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);

  // Form
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayKey);
  const [mood, setMood] = useState<JournalMood>("grateful");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [formError, setFormError] = useState("");

  const openNewModal = () => {
    setEditingEntry(null);
    setTitle("");
    setDate(todayKey);
    setMood("grateful");
    setContent("");
    setTagsInput("");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setTitle(entry.title);
    setDate(entry.date);
    setMood(entry.mood);
    setContent(entry.content);
    setTagsInput(entry.tags.join(", "));
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please give your diary entry a title.");
      return;
    }
    if (!content.trim()) {
      setFormError("Write at least a few words for your diary entry.");
      return;
    }
    if (!date) {
      setFormError("Please select a date.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingEntry) {
      updateJournalEntry(editingEntry.id, {
        title: title.trim(),
        date,
        mood,
        content: content.trim(),
        tags,
      });
    } else {
      addJournalEntry({
        title: title.trim(),
        date,
        mood,
        content: content.trim(),
        tags,
      });
    }
    setModalOpen(false);
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.journal]
      .filter((entry) => {
        if (moodFilter !== "all" && entry.mood !== moodFilter) return false;
        if (
          q &&
          !entry.title.toLowerCase().includes(q) &&
          !entry.content.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.journal, moodFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            My Journal
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            A soft digital diary for your thoughts, moods, and treasured stories.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Write New Entry
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="pastel-card rounded-3xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setMoodFilter("all")}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              moodFilter === "all"
                ? "pastel-gradient-btn text-white"
                : "bg-[var(--bg-soft)] text-[var(--text-muted)]"
            }`}
          >
            All Moods ({data.journal.length})
          </button>
          {MOODS.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMoodFilter(m.value)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                moodFilter === m.value
                  ? "pastel-gradient-btn text-white"
                  : "bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <span>{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <div className="relative shrink-0">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search diary..."
            className="w-full md:w-56 pl-9 pr-3.5 py-2 rounded-2xl text-xs bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
          />
        </div>
      </div>

      {/* Timeline */}
      {filteredEntries.length === 0 ? (
        <EmptyState
          icon={<Feather className="w-7 h-7" />}
          title="Your diary page awaits"
          description="Capture a sweet memory, a quiet evening thought, or how today made you feel."
          actionLabel="Write First Entry"
          onAction={openNewModal}
        />
      ) : (
        <div className="relative pl-6 sm:pl-9 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-pink-300 before:via-violet-300 before:to-transparent">
          {filteredEntries.map((entry) => {
            const moodMeta =
              MOODS.find((m) => m.value === entry.mood) ?? MOODS[0];

            return (
              <article key={entry.id} className="relative">
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[29px] top-6 w-4 h-4 rounded-full bg-gradient-to-br from-pink-400 to-violet-400 ring-4 ring-[var(--bg-page)]"
                />

                <div className="pastel-card diary-paper rounded-3xl p-5 sm:p-6 space-y-3 hover:shadow-lg transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatReadableDate(entry.date)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${moodMeta.pill}`}
                        >
                          <span>{moodMeta.emoji}</span>
                          <span>{moodMeta.label}</span>
                        </span>
                      </div>
                      <h2
                        onClick={() => setReadingEntry(entry)}
                        className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-main)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                      >
                        {entry.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        aria-label="Edit entry"
                        className="p-2 rounded-xl border border-[var(--border-soft)] bg-white/60 dark:bg-black/20 hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntryToDelete(entry)}
                        aria-label="Delete entry"
                        className="p-2 rounded-xl border border-[var(--border-soft)] bg-white/60 dark:bg-black/20 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--text-main)]/90 whitespace-pre-line line-clamp-4">
                    {entry.content}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--bg-soft)] text-[var(--text-muted)]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setReadingEntry(entry)}
                      className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      Read Full Entry →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Write / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEntry ? "Edit Diary Entry" : "New Diary Entry"}
        subtitle="Pour your heart onto today's pastel page."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">
                Entry Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunset Walk & Strawberry Milkshake"
                className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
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
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              How are you feeling?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMood(m.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold border transition-all cursor-pointer ${
                    mood === m.value
                      ? "border-pink-500 bg-[var(--accent-soft)] text-[var(--text-main)]"
                      : "border-[var(--border-soft)] bg-[var(--bg-soft)] text-[var(--text-muted)]"
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Dear Diary... *
            </label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write whatever is on your mind today..."
              className="w-full px-4 py-3 rounded-2xl text-sm leading-relaxed bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Tags (comma separated, optional)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., cozy, gratitude, weekend"
              className="w-full px-4 py-2 rounded-2xl text-xs bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>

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
              {editingEntry ? "Update Entry" : "Save Entry"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reading Modal */}
      <Modal
        open={Boolean(readingEntry)}
        onClose={() => setReadingEntry(null)}
        title={readingEntry?.title ?? ""}
        subtitle={
          readingEntry ? formatReadableDate(readingEntry.date) : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {readingEntry && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookHeart className="w-4 h-4 text-[var(--accent-primary)]" />
              <span className="text-xs font-semibold capitalize text-[var(--text-muted)]">
                Mood: {readingEntry.mood}
              </span>
            </div>
            <div className="p-5 rounded-2xl diary-paper bg-[var(--bg-soft)]/70 border border-[var(--border-soft)] text-sm leading-7 whitespace-pre-line text-[var(--text-main)]">
              {readingEntry.content}
            </div>
            {readingEntry.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {readingEntry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        onConfirm={() => {
          if (entryToDelete) deleteJournalEntry(entryToDelete.id);
        }}
        title="Delete Diary Entry?"
        description={`Are you sure you want to delete "${entryToDelete?.title ?? ""}"? This cannot be undone.`}
      />
    </div>
  );
}
