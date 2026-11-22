import { useId, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export const inputClasses =
  "block w-full rounded-md border-2 border-border-input bg-bg px-1.5 py-1 text-base text-fg placeholder:text-fg-muted transition-colors hover:border-fg focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-soft-hover aria-invalid:border-danger-ink aria-invalid:ring-danger-soft";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}

/** Label + control + hint/error, wired up with the correct ARIA attributes. */
export function Field({ label, hint, error, optional, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cx("flex flex-col gap-0.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {label}
        {optional && <span className="ml-0.5 font-normal text-fg-muted">(optional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-semibold text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}

interface ChoiceProps {
  type: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  invalid?: boolean;
  describedBy?: string;
  value?: string;
}

/** Large, tappable checkbox / radio rendered as a selectable tile. */
export function Choice({
  type,
  name,
  checked,
  onChange,
  children,
  invalid,
  describedBy,
  value,
}: ChoiceProps) {
  return (
    <label
      className={cx(
        "flex min-h-6 cursor-pointer items-center gap-1 rounded-md border-2 px-1.5 py-1 text-sm transition-colors has-focus-visible:ring-4 has-focus-visible:ring-primary-soft-hover",
        checked
          ? "border-primary bg-primary-soft text-primary-ink"
          : "border-border hover:border-fg",
        invalid && !checked && "border-danger-ink",
      )}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="size-2 shrink-0 accent-primary focus-visible:outline-none"
      />
      <span>{children}</span>
    </label>
  );
}
