"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CheckSquare,
  Flame,
  BookOpen,
  Feather,
  Camera,
  Sparkles,
  CalendarDays,
  Gift,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Heart,
} from "lucide-react";
import { useWorld } from "@/context/WorldContext";
import { BrandSparkleEmblem } from "@/components/ui/CuteIllustrations";

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/planner", label: "My Planner", icon: CheckSquare },
  { href: "/habits", label: "Habit Tracker", icon: Flame },
  { href: "/study", label: "Study Room", icon: BookOpen },
  { href: "/journal", label: "My Journal", icon: Feather },
  { href: "/memories", label: "My Memories", icon: Camera },
  { href: "/wishlist", label: "Wishlist", icon: Sparkles },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/surprise", label: "Birthday Surprise", icon: Gift, highlight: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, todayKey, updateSettings } = useWorld();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDark = data.settings.colorMode === "dark";

  const todayTasks = data.tasks.filter((t) => t.dueDate === todayKey);
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;
  const habitsDoneToday = data.habits.filter((h) =>
    h.completedDates.includes(todayKey)
  ).length;

  const toggleColorMode = () => {
    updateSettings({ colorMode: isDark ? "light" : "dark" });
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Primary Navigation">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
              active
                ? "pastel-gradient-btn text-white shadow-md"
                : item.highlight
                  ? "bg-[var(--accent-soft)]/70 text-[var(--text-main)] hover:bg-[var(--accent-soft)] border border-[var(--border-soft)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-soft)]"
            }`}
          >
            <Icon
              className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                active
                  ? "text-white"
                  : item.highlight
                    ? "text-[var(--accent-primary)]"
                    : ""
              }`}
            />
            <span className="truncate flex-1">{item.label}</span>
            {item.highlight && !active && (
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/25 text-[var(--accent-primary)]">
                Gift
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row overflow-x-hidden">
      {/* Ambient Pastel Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
      >
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-75"
          style={{ background: "var(--blob-1)" }}
        />
        <div
          className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-70"
          style={{ background: "var(--blob-2)" }}
        />
        <div
          className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full blur-3xl opacity-65"
          style={{ background: "var(--blob-3)" }}
        />
      </div>

      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[var(--border-soft)] px-4 py-5 justify-between backdrop-blur-xl"
        style={{ background: "var(--bg-sidebar)" }}
      >
        <div className="flex flex-col gap-5 overflow-y-auto pr-1">
          {/* Brand Header */}
          <Link
            href="/"
            className="flex items-center gap-3 px-2 py-1 rounded-2xl hover:opacity-90 transition-opacity"
          >
            <BrandSparkleEmblem className="w-10 h-10 shrink-0 shadow-sm rounded-xl" />
            <div className="min-w-0">
              <p className="font-serif text-lg font-bold leading-tight text-[var(--text-main)] truncate">
                Her Little World
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {data.settings.displayName}&apos;s Cozy Sanctuary
              </p>
            </div>
          </Link>

          {/* Mini Daily Snapshot */}
          <div className="rounded-2xl p-3.5 bg-gradient-to-br from-[var(--accent-soft)] to-[var(--accent-soft-2)] border border-[var(--border-soft)]">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-main)] mb-2">
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[var(--accent-primary)] fill-[var(--accent-primary)]" />
                Today&apos;s Glow
              </span>
              <span className="text-[var(--text-muted)]">
                {completedTodayCount}/{todayTasks.length} tasks
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Habits checked</span>
              <span className="font-semibold text-[var(--text-main)]">
                {habitsDoneToday}/{data.habits.length}
              </span>
            </div>
          </div>

          {renderNavLinks()}
        </div>

        {/* Bottom Theme Switcher */}
        <div className="pt-3 border-t border-[var(--border-soft)] flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={toggleColorMode}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-semibold border border-[var(--border-soft)] bg-[var(--bg-card)] hover:bg-[var(--bg-soft)] text-[var(--text-main)] transition-colors cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-violet-500" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Sticky Top Header */}
      <header
        className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-[var(--border-soft)] backdrop-blur-xl"
        style={{ background: "var(--bg-sidebar)" }}
      >
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <BrandSparkleEmblem className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <span className="font-serif text-base font-bold text-[var(--text-main)] block leading-tight truncate">
              Her Little World
            </span>
            <span className="text-[11px] text-[var(--text-muted)] block truncate">
              For {data.settings.displayName} ✨
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label="Toggle light or dark mode"
            className="p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-main)] cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-violet-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-main)] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div
            className="w-72 max-w-[85vw] h-full p-5 flex flex-col justify-between overflow-y-auto shadow-2xl animate-fade-up border-r border-[var(--border-soft)]"
            style={{ background: "var(--bg-card-solid)" }}
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <BrandSparkleEmblem className="w-9 h-9" />
                  <div>
                    <p className="font-serif font-bold text-base">
                      Her Little World
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {data.settings.displayName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-full hover:bg-[var(--bg-soft)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderNavLinks(() => setMobileMenuOpen(false))}
            </div>
            <p className="text-xs text-center text-[var(--text-muted)] pt-4 border-t border-[var(--border-soft)] mt-4">
              Made with 💕 just for you
            </p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Quick Bar */}
      <nav
        aria-label="Quick Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-soft)] backdrop-blur-xl px-2 py-1.5 flex items-center justify-around"
        style={{ background: "var(--bg-sidebar)" }}
      >
        {[
          { href: "/", label: "Home", icon: Home },
          { href: "/planner", label: "Planner", icon: CheckSquare },
          { href: "/habits", label: "Habits", icon: Flame },
          { href: "/journal", label: "Journal", icon: Feather },
          { href: "/surprise", label: "Gift", icon: Gift },
        ].map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                active
                  ? "text-[var(--accent-primary)] font-semibold"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
