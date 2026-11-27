import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'confirm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--teal)] text-[var(--teal-ink)] shadow-2xs hover:bg-[var(--teal-bright)] font-semibold rounded-full',
  confirm:
    'bg-[var(--teal)] text-white shadow-2xs hover:bg-[var(--teal-bright)] font-semibold rounded-full',
  secondary:
    'bg-white text-slate-700 border border-slate-200/90 shadow-2xs hover:border-purple-300 hover:text-[var(--teal)] font-medium rounded-full',
  ghost: 'bg-transparent text-slate-500 hover:bg-slate-100/70 hover:text-slate-800 rounded-full',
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
      className={`touch-target inline-flex items-center justify-center gap-2 rounded-[var(--radius-btn)] px-4 py-3 text-[1rem] font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
