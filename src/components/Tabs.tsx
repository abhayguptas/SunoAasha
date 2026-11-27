import { useRef } from 'react';

export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}

export function Tabs<T extends string>({ items, activeId, onChange, ariaLabel }: TabsProps<T>) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (index: number, key: string) => {
    let nextIndex = index;
    if (key === 'ArrowRight') nextIndex = (index + 1) % items.length;
    else if (key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length;
    else if (key === 'Home') nextIndex = 0;
    else if (key === 'End') nextIndex = items.length - 1;
    else return;

    const target = items[nextIndex];
    if (target) {
      onChange(target.id);
      btnRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="grid grid-cols-3 gap-1 rounded-[var(--radius-btn)] border border-[var(--line)] bg-[var(--paper)] p-1"
    >
      {items.map((item, idx) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            role="tab"
            type="button"
            id={`tab-${item.id}`}
            aria-selected={selected}
            aria-controls={`panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              onChange(item.id);
            }}
            onKeyDown={(e) => {
              handleKeyDown(idx, e.key);
            }}
            className={`touch-target rounded-[12px] px-2 py-2 text-[0.9375rem] font-semibold transition-colors ${
              selected
                ? 'bg-[var(--teal)] text-[var(--teal-ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
