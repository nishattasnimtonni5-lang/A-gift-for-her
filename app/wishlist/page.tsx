"use client";

import React, { useMemo, useState } from "react";
import { Check, Edit3, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import {
  WishlistCategory,
  WishlistItem,
  WishlistTerm,
} from "@/types/world";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";

const WISH_CATEGORIES: WishlistCategory[] = [
  "Travel",
  "Self-Care",
  "Creative",
  "Milestones",
  "Little Joys",
];

export default function WishlistPage() {
  const {
    data,
    addWishlistItem,
    updateWishlistItem,
    toggleWishlistItem,
    deleteWishlistItem,
  } = useWorld();

  const [termTab, setTermTab] = useState<"all" | WishlistTerm>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<WishlistItem | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [term, setTerm] = useState<WishlistTerm>("short-term");
  const [category, setCategory] = useState<WishlistCategory>("Little Joys");
  const [formError, setFormError] = useState("");

  const openNewModal = (defaultTerm: WishlistTerm = "short-term") => {
    setEditingItem(null);
    setTitle("");
    setDescription("");
    setTerm(defaultTerm);
    setCategory("Little Joys");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item: WishlistItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description ?? "");
    setTerm(item.term);
    setCategory(item.category);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please describe your wish or dream.");
      return;
    }
    if (editingItem) {
      updateWishlistItem(editingItem.id, {
        title: title.trim(),
        description: description.trim(),
        term,
        category,
      });
    } else {
      addWishlistItem({
        title: title.trim(),
        description: description.trim(),
        term,
        category,
      });
    }
    setModalOpen(false);
  };

  const shortTermItems = useMemo(
    () => data.wishlist.filter((w) => w.term === "short-term"),
    [data.wishlist]
  );
  const longTermItems = useMemo(
    () => data.wishlist.filter((w) => w.term === "long-term"),
    [data.wishlist]
  );

  const totalCompleted = data.wishlist.filter((w) => w.completed).length;
  const overallPct =
    data.wishlist.length > 0
      ? Math.round((totalCompleted / data.wishlist.length) * 100)
      : 0;

  const shortCompleted = shortTermItems.filter((w) => w.completed).length;
  const longCompleted = longTermItems.filter((w) => w.completed).length;

  const renderSection = (
    heading: string,
    subtitle: string,
    items: WishlistItem[],
    sectionTerm: WishlistTerm
  ) => (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--text-main)]">
            {heading}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openNewModal(sectionTerm)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] bg-[var(--bg-card)] hover:bg-[var(--bg-soft)] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add {sectionTerm === "short-term" ? "Short-Term" : "Long-Term"}
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Star className="w-6 h-6" />}
          title={`No ${sectionTerm} wishes yet`}
          description="Dream big or small—add something lovely you'd love to experience!"
          actionLabel="Add Wish"
          onAction={() => openNewModal(sectionTerm)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className={`pastel-card rounded-3xl p-5 flex items-start justify-between gap-3 transition-all ${
                item.completed ? "opacity-80" : ""
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => toggleWishlistItem(item.id)}
                  aria-label={
                    item.completed ? "Mark as unachieved" : "Mark as achieved"
                  }
                  className={`mt-0.5 w-6 h-6 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                    item.completed
                      ? "bg-gradient-to-br from-emerald-400 to-teal-500 border-transparent text-white"
                      : "border-pink-300 dark:border-purple-600 hover:border-pink-500"
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      {item.category}
                    </span>
                    {item.completed && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        Achieved ✨
                      </span>
                    )}
                  </div>
                  <h3
                    className={`font-semibold text-base mt-1.5 ${
                      item.completed
                        ? "line-through text-[var(--text-muted)]"
                        : "text-[var(--text-main)]"
                    }`}
                  >
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  aria-label="Edit wish"
                  className="p-2 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setItemToDelete(item)}
                  aria-label="Delete wish"
                  className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            Wishlist & Bucket List
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Collect little joys for this month and big dreams for the years ahead.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNewModal("short-term")}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Wish
        </button>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pastel-card rounded-3xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Dreams Achieved
            </span>
            <Sparkles className="w-4 h-4 text-pink-500" />
          </div>
          <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
            {totalCompleted}/{data.wishlist.length}{" "}
            <span className="text-sm font-sans font-semibold text-pink-500">
              ({overallPct}%)
            </span>
          </p>
          <div className="h-2.5 rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 to-violet-400 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Short-Term Goals
          </span>
          <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
            {shortCompleted}/{shortTermItems.length}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Cozy wins & nearby treats
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Long-Term Dreams
          </span>
          <p className="font-serif text-3xl font-bold text-[var(--text-main)]">
            {longCompleted}/{longTermItems.length}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Big adventures & milestones
          </p>
        </div>
      </div>

      {/* Term Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all" as const, label: "Show Both Sections" },
          { id: "short-term" as const, label: "Short-Term Only" },
          { id: "long-term" as const, label: "Long-Term Only" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTermTab(tab.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer ${
              termTab === tab.id
                ? "pastel-gradient-btn text-white"
                : "pastel-card text-[var(--text-muted)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(termTab === "all" || termTab === "short-term") &&
        renderSection(
          "Short-Term Wishes",
          "Sweet things to enjoy soon",
          shortTermItems,
          "short-term"
        )}

      {(termTab === "all" || termTab === "long-term") &&
        renderSection(
          "Long-Term Bucket List",
          "Someday adventures and proud milestones",
          longTermItems,
          "long-term"
        )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Edit Wish" : "Add a Wish or Dream"}
        subtitle="Write it down so you can watch it come true."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Wish / Dream Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Learn watercolor florals"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Details (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this makes your heart happy..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Timeframe
              </label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value as WishlistTerm)}
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                <option value="short-term">Short-Term</option>
                <option value="long-term">Long-Term</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as WishlistCategory)
                }
                className="w-full px-3 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
              >
                {WISH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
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
              {editingItem ? "Save Changes" : "Add Wish"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={() => {
          if (itemToDelete) deleteWishlistItem(itemToDelete.id);
        }}
        title="Remove Wish?"
        description={`Are you sure you want to remove "${itemToDelete?.title ?? ""}" from your wishlist?`}
      />
    </div>
  );
}
