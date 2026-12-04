"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Heart,
  ImagePlus,
  Plus,
  Trash2,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { MemoryItem } from "@/types/world";
import { formatReadableDate } from "@/lib/date";
import { resolveAssetUrl } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export default function MemoriesPage() {
  const {
    data,
    todayKey,
    uploadMemoryImage,
    addMemory,
    updateMemory,
    toggleMemoryFavorite,
    deleteMemory,
  } = useWorld();

  const [filterMode, setFilterMode] = useState<"all" | "favorites">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const [memoryToDelete, setMemoryToDelete] = useState<MemoryItem | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayKey);
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [formError, setFormError] = useState("");
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const displayedMemories = useMemo(() => {
    return [...data.memories]
      .filter((m) => (filterMode === "favorites" ? m.favorite : true))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.memories, filterMode]);

  const openNewModal = () => {
    setEditingMemory(null);
    setTitle("");
    setDescription("");
    setDate(todayKey);
    setImageDataUrl("");
    setPendingFile(null);
    setFavorite(false);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (mem: MemoryItem) => {
    setEditingMemory(mem);
    setTitle(mem.title);
    setDescription(mem.description);
    setDate(mem.date);
    setImageDataUrl(mem.imageUrl || mem.imageDataUrl);
    setPendingFile(null);
    setFavorite(mem.favorite);
    setFormError("");
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setFormError("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormError("Image is too large. Maximum allowed file size is 5 MB.");
      return;
    }
    setFormError("");
    if (imageDataUrl.startsWith("blob:")) {
      URL.revokeObjectURL(imageDataUrl);
    }
    setPendingFile(file);
    setImageDataUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Please enter a memory title.");
      return;
    }
    if (!imageDataUrl && !pendingFile) {
      setFormError("Please upload a photo for your memory.");
      return;
    }
    if (!date) {
      setFormError("Please select a date.");
      return;
    }

    let finalImageUrl = imageDataUrl;
    let imagePublicId: string | undefined;

    if (pendingFile) {
      setIsProcessingImage(true);
      try {
        const uploaded = await uploadMemoryImage(pendingFile);
        finalImageUrl = uploaded.imageUrl;
        imagePublicId = uploaded.imagePublicId;
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : "Could not upload image. Please try again."
        );
        setIsProcessingImage(false);
        return;
      }
      setIsProcessingImage(false);
    }

    if (editingMemory) {
      await updateMemory(editingMemory.id, {
        title: title.trim(),
        description: description.trim(),
        date,
        imageUrl: finalImageUrl,
        imageDataUrl: finalImageUrl,
        ...(imagePublicId ? { imagePublicId } : {}),
        favorite,
      });
      setModalOpen(false);
    } else {
      const ok = await addMemory({
        title: title.trim(),
        description: description.trim(),
        date,
        imageUrl: finalImageUrl,
        imageDataUrl: finalImageUrl,
        ...(imagePublicId ? { imagePublicId } : {}),
        favorite,
      });
      if (ok) setModalOpen(false);
    }
  };

  const lightboxMemory =
    lightboxIdx !== null ? displayedMemories[lightboxIdx] ?? null : null;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
            My Memories
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            A Polaroid gallery of snapshots, sweet dates, and moments to hold close.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Upload Memory
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterMode("all")}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer ${
            filterMode === "all"
              ? "pastel-gradient-btn text-white"
              : "pastel-card text-[var(--text-muted)]"
          }`}
        >
          All Memories ({data.memories.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode("favorites")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer ${
            filterMode === "favorites"
              ? "pastel-gradient-btn text-white"
              : "pastel-card text-[var(--text-muted)]"
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          Favorites ({data.memories.filter((m) => m.favorite).length})
        </button>
      </div>

      {/* Gallery Grid */}
      {displayedMemories.length === 0 ? (
        <EmptyState
          icon={<Camera className="w-7 h-7" />}
          title="No memories in this view yet"
          description="Upload a favorite photo with a sweet caption to frame it in your gallery."
          actionLabel="Upload First Photo"
          onAction={openNewModal}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedMemories.map((mem, idx) => (
            <article
              key={mem.id}
              className="group pastel-card rounded-3xl p-4 flex flex-col justify-between gap-3 hover:-translate-y-1 transition-all duration-200"
            >
              <div>
                <div
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--bg-soft)] cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAssetUrl(mem.imageUrl || mem.imageDataUrl)}
                    alt={mem.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMemoryFavorite(mem.id);
                    }}
                    aria-label="Toggle favorite"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/85 dark:bg-black/45 backdrop-blur-sm shadow-sm cursor-pointer hover:scale-110 transition-transform"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        mem.favorite
                          ? "text-rose-500 fill-rose-500"
                          : "text-slate-600 dark:text-slate-200"
                      }`}
                    />
                  </button>
                </div>

                <div className="pt-3 px-1">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatReadableDate(mem.date)}</span>
                  </div>
                  <h2
                    onClick={() => setLightboxIdx(idx)}
                    className="font-serif text-xl font-bold text-[var(--text-main)] mt-1 cursor-pointer hover:text-[var(--accent-primary)]"
                  >
                    {mem.title}
                  </h2>
                  {mem.description && (
                    <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed line-clamp-2">
                      {mem.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-soft)]">
                <button
                  type="button"
                  onClick={() => openEditModal(mem)}
                  aria-label="Edit memory"
                  className="p-2 rounded-xl hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMemoryToDelete(mem)}
                  aria-label="Delete memory"
                  className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Upload / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMemory ? "Edit Memory" : "Frame a New Memory"}
        subtitle="Upload a photo and write the story behind the moment."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300 px-3.5 py-2.5 rounded-2xl">
              {formError}
            </p>
          )}

          {/* Photo upload + preview */}
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Photo *
            </label>
            <label className="block border-2 border-dashed border-[var(--border-soft)] rounded-2xl p-4 text-center cursor-pointer hover:bg-[var(--bg-soft)]/70 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
              {imageDataUrl ? (
                <div className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAssetUrl(imageDataUrl)}
                    alt="Memory preview"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <span className="inline-block text-xs font-semibold text-[var(--accent-primary)]">
                    Click to replace photo
                  </span>
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center gap-2 text-[var(--text-muted)]">
                  <ImagePlus className="w-8 h-8 text-[var(--accent-primary)]" />
                  <span className="text-xs font-semibold text-[var(--text-main)]">
                    {isProcessingImage
                      ? "Optimizing photo..."
                      : "Click to choose a photo from your device"}
                  </span>
                  <span className="text-[11px]">
                    JPG, PNG, or WebP (automatically optimized for your browser)
                  </span>
                </div>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">
                Memory Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ice Cream by the Lake"
                className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none"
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
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What made this moment special?"
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-[var(--bg-soft)] border border-[var(--border-soft)] outline-none resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="rounded accent-pink-500 w-4 h-4"
            />
            Mark as Favorite Memory 💖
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
              disabled={isProcessingImage}
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer disabled:opacity-60"
            >
              {editingMemory ? "Save Changes" : "Save Memory"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Lightbox Modal */}
      <Modal
        open={Boolean(lightboxMemory)}
        onClose={() => setLightboxIdx(null)}
        title={lightboxMemory?.title ?? ""}
        subtitle={
          lightboxMemory ? formatReadableDate(lightboxMemory.date) : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {lightboxMemory && (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-[var(--bg-soft)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveAssetUrl(lightboxMemory.imageUrl || lightboxMemory.imageDataUrl)}
                alt={lightboxMemory.title}
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>
            {lightboxMemory.description && (
              <p className="text-sm text-[var(--text-main)] leading-relaxed">
                {lightboxMemory.description}
              </p>
            )}
            {displayedMemories.length > 1 && lightboxIdx !== null && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + displayedMemories.length) %
                        displayedMemories.length
                    )
                  }
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <span className="text-xs text-[var(--text-muted)]">
                  {lightboxIdx + 1} of {displayedMemories.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % displayedMemories.length)
                  }
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(memoryToDelete)}
        onClose={() => setMemoryToDelete(null)}
        onConfirm={() => {
          if (memoryToDelete) deleteMemory(memoryToDelete.id);
        }}
        title="Remove Memory?"
        description={`Are you sure you want to remove "${memoryToDelete?.title ?? ""}" from your gallery?`}
      />
    </div>
  );
}
