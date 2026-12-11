"use client";

import { createLocalStore, useStore } from "@/lib/store";
import { cx } from "@/lib/cx";
import { DEFAULT_THEME, THEMES, THEME_LABEL, THEME_STORAGE_KEY, isTheme } from "@/lib/theme-config";
import type { Theme } from "@/lib/theme-config";

const themeStore = createLocalStore<Theme>(THEME_STORAGE_KEY, DEFAULT_THEME, isTheme);

function setTheme(theme: Theme) {
  themeStore.set(theme);
  document.documentElement.dataset.theme = theme;
}

/** Two little colour dots per theme – fixed tokens, independent of the active theme. */
const swatch: Record<Theme, [string, string]> = {
  campus: ["bg-swatch-campus", "bg-swatch-campus-alt"],
  bern: ["bg-swatch-bern", "bg-swatch-bern-alt"],
};

export function ThemeSwitch({
  className,
  compact = false,
}: {
  className?: string;
  /** Hide the visible labels below xl (navbar), keep them for screen readers. */
  compact?: boolean;
}) {
  const active = useStore(themeStore);

  return (
    <div
      role="group"
      aria-label="Design wählen"
      className={cx(
        "inline-flex shrink-0 items-center gap-0.5 rounded-pill border border-border p-0.5",
        className,
      )}
    >
      {THEMES.map((theme) => {
        const pressed = active === theme;
        return (
          <button
            key={theme}
            type="button"
            aria-pressed={pressed}
            title={THEME_LABEL[theme].long}
            onClick={() => setTheme(theme)}
            className={cx(
              "inline-flex h-4 items-center gap-0.5 rounded-pill px-1 font-mono text-xs font-medium transition-colors",
              pressed ? "bg-fg text-bg" : "text-fg-muted hover:bg-surface-muted hover:text-fg",
            )}
          >
            <span aria-hidden="true" className="flex -space-x-0.5">
              <span className={cx("size-1.5 rounded-full ring-1 ring-bg", swatch[theme][0])} />
              <span className={cx("size-1.5 rounded-full ring-1 ring-bg", swatch[theme][1])} />
            </span>
            <span className={compact ? "max-xl:sr-only" : undefined}>
              {THEME_LABEL[theme].short}
            </span>
            <span className="sr-only">: {THEME_LABEL[theme].long}</span>
          </button>
        );
      })}
    </div>
  );
}
