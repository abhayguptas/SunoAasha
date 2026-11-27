export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        aria-hidden="true"
        viewBox="0 0 512 512"
        className="h-9 w-9 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="512" height="512" rx="124" fill="#0F766E" />
        <path
          d="M146 380V252a110 110 0 0 1 220 0v128"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="34"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g stroke="#F5A524" strokeWidth="30" strokeLinecap="round">
          <line x1="216" y1="276" x2="216" y2="336" />
          <line x1="256" y1="236" x2="256" y2="372" />
          <line x1="296" y1="276" x2="296" y2="336" />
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
