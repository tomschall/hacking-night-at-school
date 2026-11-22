"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

/**
 * Accessible modal built on the native <dialog> element:
 * focus trap, Esc to close, inert background and top-layer for free.
 */
export function Modal({ open, onClose, title, eyebrow, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        // The native `close` event fires asynchronously. Only report it when the
        // dialog was closed by the user (Esc) – not when we closed it ourselves
        // because another modal took over, otherwise that one would close too.
        if (open) onClose();
      }}
      onClick={(e) => {
        // click on the backdrop (outside the panel) closes the dialog
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto dialog-max-h dialog-w max-w-dialog overflow-hidden rounded-xl bg-bg p-0 text-fg shadow-overlay backdrop:bg-backdrop backdrop:backdrop-blur-sm open:animate-modal-in"
    >
      {open && (
        <div className="flex dialog-max-h flex-col">
          <header className="flex items-start justify-between gap-2 border-b border-border px-3 pt-3 pb-2">
            <div>
              {eyebrow && (
                <p className="font-mono text-xs font-medium tracking-wide text-accent-ink uppercase">
                  {eyebrow}
                </p>
              )}
              <h2 id={titleId} className="mt-0.5 text-2xl font-bold tracking-tight">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="-mt-0.5 -mr-1 grid size-6 shrink-0 place-items-center rounded-pill text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
              aria-label="Dialog schliessen"
            >
              <Icon name="close" />
            </button>
          </header>
          <div className="overflow-y-auto overscroll-contain px-3 py-3">{children}</div>
        </div>
      )}
    </dialog>
  );
}
