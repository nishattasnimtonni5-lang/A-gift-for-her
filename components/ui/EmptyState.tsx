"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="pastel-card rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center justify-center gap-3 animate-fade-up">
      <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)] mb-1">
        {icon ?? <Sparkles className="w-7 h-7" />}
      </div>
      <h3 className="font-serif text-xl font-semibold text-[var(--text-main)]">
        {title}
      </h3>
      <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-5 py-2.5 rounded-2xl text-sm font-semibold pastel-gradient-btn cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
