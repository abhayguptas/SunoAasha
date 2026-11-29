import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'confirm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--teal)] text-[var(--teal-ink)] hover:bg-[var(--teal-hover)] active:bg-[var(--teal-hover)] font-semibold',
  confirm:
    'bg-[var(--teal)] text-[var(--teal-ink)] hover:bg-[var(--teal-hover)] active:bg-[var(--teal-hover)] font-semibold',
  secondary:
    'bg-[var(--surface)] text-[var(--ink)] border border-[var(--line-strong)] hover:border-[var(--teal)] hover:text-[var(--teal)] font-semibold',
  ghost:
    'bg-transparent text-[var(--ink-muted)] hover:bg-[var(--mist)] hover:text-[var(--ink)] font-semibold',
};

export function Button({
  variant = 'primary',
  icon,
  children,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`touch-target inline-flex items-center justify-center gap-2 rounded-[var(--radius-btn)] px-4 py-3 text-[0.9375rem] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
