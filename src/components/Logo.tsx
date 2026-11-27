export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        aria-hidden="true"
        viewBox="0 0 512 512"
        className="h-9 w-9 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sunoasha-logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7B5CFF" />
            <stop offset="100%" stopColor="#5E3AD9" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" rx="132" fill="url(#sunoasha-logo-grad)" />
        <path
          d="M150 378V252a106 106 0 0 1 212 0v126"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="34"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g stroke="#E9E2FF" strokeWidth="30" strokeLinecap="round">
          <line x1="216" y1="274" x2="216" y2="334" />
          <line x1="256" y1="234" x2="256" y2="370" />
          <line x1="296" y1="274" x2="296" y2="334" />
        </g>
      </svg>
      <span
        lang="en"
        className="text-[1.25rem] font-bold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontFamily: 'var(--font-latin)' }}
      >
        SunoASHA
      </span>
    </div>
  );
}
