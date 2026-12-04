"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckSquare,
  Edit3,
  Plus,
  Search,
  Trash2,
  Calendar,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { PlannerTask, TaskCategory, TaskPriority } from "@/types/world";
import { formatReadableDate } from "@/lib/date";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";

const CATEGORIES: TaskCategory[] = [
  "Personal",
  "Study",
  "Health",
  "Creative",
  "Errands",
];

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export default function PlannerPage() {
  const { data, todayKey, addTask, updateTask, toggleTask, deleteTask } =
    useWorld();

  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "completed"
  >("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<PlannerTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<PlannerTask | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [category, setCategory] = useState<TaskCategory>("Personal");
  const [dueDate, setDueDate] = useState(todayKey);
  const [formError, setFormError] = useState("");

  const openNewModal = () => {
    setEditingTask(null);
    setTitle("");
    setNotes("");
    setPriority("medium");
    setCategory("Personal");
    setDueDate(todayKey);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (task: PlannerTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setNotes(task.notes ?? "");
    setPriority(task.priority);
    setCategory(task.category);
    setDueDate(task.dueDate);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please write a task title before saving.");
      return;
    }
    if (!dueDate) {
      setFormError("Please pick a due date.");
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, {
        title: title.trim(),
        notes: notes.trim(),
        priority,
        category,
        dueDate,
      });
    } else {
      addTask({
        title: title.trim(),
        notes: notes.trim(),
        priority,
        category,
        dueDate,
      });
    }
    setModalOpen(false);
  };

  const todayTasks = useMemo(
    () => data.tasks.filter((t) => t.dueDate === todayKey),
    [data.tasks, todayKey]
  );
  const todayCompleted = todayTasks.filter((t) => t.completed).length;
  const dailyProgress =
    todayTasks.length > 0
      ? Math.round((todayCompleted / todayTasks.length) * 100)
      : 0;

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.tasks
      .filter((t) => {
        if (statusFilter === "pending" && t.completed) return false;
        if (statusFilter === "completed" && !t.completed) return false;
        if (categoryFilter !== "All" && t.category !== categoryFilter)
          return false;
        if (
          q &&
          !t.title.toLowerCase().includes(q) &&
          !(t.notes ?? "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [data.tasks, statusFilter, categoryFilter, searchQuery]);

  const totalPending = data.tasks.filter((t) => !t.completed).length;
  const totalCompleted = data.tasks.filter((t) => t.completed).length;
  const highPriorityPending = data.tasks.filter(
    (t) => !t.completed && t.priority === "high"
  ).length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            My Planner
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Plan your days gently with clear priorities, categories, and calm focus.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Task
        </button>
      </div>

      {/* Stats + Daily Progress */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 pastel-card rounded-3xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--text-main)]">
              Today&apos;s Task Progress
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              {todayCompleted}/{todayTasks.length} completed ({dailyProgress}%)
            </span>
          </div>
          <div className="h-3 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-violet-400 transition-all duration-500"
              style={{ width: `${dailyProgress}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {todayTasks.length === 0
              ? "No tasks specifically due today yet."
              : dailyProgress === 100
                ? "All of today's tasks are complete! Time to celebrate 🎉"
                : "One small step at a time—you've got this."}
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 flex flex-col justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Pending / Completed
          </span>
          <p className="font-serif text-3xl font-bold text-[var(--text-main)] mt-1">
            {totalPending}{" "}
            <span className="text-base font-sans font-normal text-[var(--text-muted)]">
              / {totalCompleted} done
            </span>
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 flex flex-col justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            High Priority Left
          </span>
          <p className="font-serif text-3xl font-bold text-rose-500 mt-1">
            {highPriorityPending}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="pastel-card rounded-3xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "pending", "completed"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                statusFilter === tab
                  ? "pastel-gradient-btn text-white"
                  : "bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3.5 py-2 rounded-2xl text-xs font-medium bg-[var(--bg-soft)] border border-[var(--border-soft)] text-[var(--text-main)] outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full sm:w-56 pl-9 pr-3.5 py-2 rounded-2xl text-xs bg-[var(--bg-soft)] border border-[var(--border-soft)] text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="w-7 h-7" />}
          title="No matching tasks here"
          description="Try switching filters or add a fresh task to organize your day."
          actionLabel="Add a Task"
          onAction={openNewModal}
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.dueDate < todayKey;
            return (
              <div
                key={task.id}
                className={`pastel-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md ${
                  task.completed ? "opacity-75" : ""
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={
                      task.completed ? "Mark as pending" : "Mark as completed"
                    }
                    className={`mt-0.5 w-6 h-6 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      task.completed
                        ? "bg-gradient-to-br from-pink-500 to-violet-500 border-transparent text-white"
                        : "border-pink-300 dark:border-purple-600 hover:border-pink-500"
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`font-semibold text-base ${
                          task.completed
                            ? "line-through text-[var(--text-muted)]"
                            : "text-[var(--text-main)]"
                        }`}
                      >
                        {task.title}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                          task.priority === "high"
                            ? "bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300"
                            : task.priority === "medium"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--accent-soft-2)] text-[var(--accent-secondary)]">
                        {task.category}
                      </span>
                    </div>

                    {task.notes && (
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                        {task.notes}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 text-xs mt-2">
                      <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span
                        className={
                          isOverdue
                            ? "text-rose-500 font-semibold"
                            : "text-[var(--text-muted)]"
                        }
                      >
                        {task.dueDate === todayKey
                          ? "Due Today"
                          : formatReadableDate(task.dueDate)}
                        {isOverdue ? " (Overdue)" : ""}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label="Edit task"
                    className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskToDelete(task)}
                    aria-label="Delete task"
                    className="p-2 rounded-xl border border-[var(--border-soft)] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Edit Task" : "Add New Task"}
        subtitle="Set a gentle intention and priority for your planner."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-main)] mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Practice piano for 20 minutes"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-main)] mb-1.5">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any little details or reminders..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-main)] mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-main)] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-main)] mb-1.5">
                Due Date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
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
              {editingTask ? "Save Changes" : "Add Task"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        open={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) deleteTask(taskToDelete.id);
        }}
        title="Delete Task?"
        description={`Are you sure you want to remove "${taskToDelete?.title ?? ""}" from your planner?`}
      />
    </div>
  );
}
