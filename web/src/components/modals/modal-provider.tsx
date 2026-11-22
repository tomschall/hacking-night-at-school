"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { event } from "@/content/event";
import { Modal } from "@/components/ui/modal";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { RegistrationForm } from "./registration-form";
import { TopicForm } from "./topic-form";

type ModalKind = "register" | "topic";

const ModalContext = createContext<{ openModal: (kind: ModalKind) => void } | null>(null);

export function useModal() {
  const ctx = use(ModalContext);
  if (!ctx) throw new Error("useModal must be used inside <ModalProvider>");
  return ctx;
}

export function ModalProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<ModalKind | null>(null);
  const value = useMemo(() => ({ openModal: setKind }), []);
  const close = () => setKind(null);

  return (
    <ModalContext value={value}>
      {children}

      <Modal
        open={kind === "register"}
        onClose={close}
        eyebrow={`${event.date.short} · ab 18:00 · gibb Bern`}
        title="Termin annehmen & Platz sichern"
      >
        <RegistrationForm onClose={close} onPitchTopic={() => setKind("topic")} />
      </Modal>

      <Modal
        open={kind === "topic"}
        onClose={close}
        eyebrow="Themen-Pitch"
        title="Eigenes Thema einreichen"
      >
        <TopicForm onClose={close} />
      </Modal>
    </ModalContext>
  );
}

/** Any button on the (server-rendered) page that should open a dialog. */
export function OpenModalButton({
  modal,
  variant,
  size,
  className,
  children,
}: {
  modal: ModalKind;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}) {
  const { openModal } = useModal();
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      aria-haspopup="dialog"
      onClick={() => openModal(modal)}
    >
      {children}
    </Button>
  );
}
