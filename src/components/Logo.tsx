interface LogoProps {
  subtitle?: string;
}

export function Logo({ subtitle }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className="h-9 w-9 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="36" height="36" rx="9" fill="#0F4C45" />
        <path
          d="M10 24.5V16.5a8 8 0 0 1 16 0v8"
          fill="none"
          stroke="#F7F6F2"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 27.5c3.2-1.6 6.5-1.6 9.5.4 3-2 6.3-2 9.5-.4"
          fill="none"
          stroke="#F7F6F2"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g stroke="#F7F6F2" strokeWidth="2.2" strokeLinecap="round">
          <line x1="14.2" y1="16.2" x2="14.2" y2="21.4" />
          <line x1="18" y1="13.2" x2="18" y2="23" />
          <line x1="21.8" y1="16.2" x2="21.8" y2="21.4" />
        </g>
      </svg>
      <div className="flex flex-col justify-center leading-none">
        <span
          lang="en"
          className="text-[1.125rem] tracking-[-0.025em] sm:text-[1.25rem]"
          style={{ fontFamily: 'var(--font-latin)' }}
        >
          <span className="font-medium text-[var(--ink)]">Suno</span>
          <span className="font-semibold text-[var(--teal)]">ASHA</span>
        </span>
        {subtitle && (
          <span
            lang="hi"
            className="hidden text-[0.6875rem] font-medium text-[var(--ink-muted)] sm:block"
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
