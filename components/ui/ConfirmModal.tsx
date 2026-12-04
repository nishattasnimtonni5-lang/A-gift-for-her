"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
}: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3.5 mb-6">
        <div className="p-2.5 rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
      </div>
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-2xl text-sm font-medium border border-[var(--border-soft)] hover:bg-[var(--bg-soft)] transition-colors cursor-pointer"
        >
          Keep it
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="px-4 py-2.5 rounded-2xl text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white shadow-sm transition-colors cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
