"use client";

import { useEffect, useState } from "react";
import { nav } from "@/content/event";
import { useRegistration } from "@/lib/api";
import { cx } from "@/lib/cx";
import { Logo } from "@/components/logo";
import { ThemeSwitch } from "@/components/theme-switch";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useModal } from "@/components/modals/modal-provider";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const registration = useRegistration();
  const { openModal } = useModal();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const cta = registration ? (
    <Button
      variant="outline"
      size="sm"
      aria-haspopup="dialog"
      onClick={() => openModal("register")}
    >
      <Icon name="check" size={18} />
      Du bist dabei
    </Button>
  ) : (
    <Button size="sm" aria-haspopup="dialog" onClick={() => openModal("register")}>
      Jetzt anmelden
    </Button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="container-page flex h-9 items-center justify-between gap-2">
        <Logo />

        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-pill px-1 py-1 text-sm font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg xl:px-1.5"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden lg:block">
            <ThemeSwitch compact />
          </div>
          <div className="hidden sm:block">{cta}</div>
          <button
            type="button"
            className="grid size-6 place-items-center rounded-pill hover:bg-surface-muted lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Menü schliessen" : "Menü öffnen"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className={cx("border-t border-border bg-bg lg:hidden")}
      >
        <nav aria-label="Mobile Navigation" className="container-page flex flex-col gap-2 py-2">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-border py-1.5 text-lg font-semibold"
                >
                  {item.label}
                  <Icon name="arrowRight" size={20} className="text-fg-muted" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tracking-wide text-fg-muted uppercase">Design</span>
            <ThemeSwitch />
          </div>
          <div className="sm:hidden" onClickCapture={() => setMenuOpen(false)}>
            {cta}
          </div>
        </nav>
      </div>
    </header>
  );
}
