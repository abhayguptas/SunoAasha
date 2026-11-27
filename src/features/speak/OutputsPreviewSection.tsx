import { ClipboardList, FileSpreadsheet, MessageSquare } from 'lucide-react';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

const OUTPUT_CARDS = [
  { icon: ClipboardList, bg: 'bg-[var(--teal-soft)]', text: 'text-[var(--teal)]' },
  { icon: FileSpreadsheet, bg: 'bg-[var(--peach-bg)]', text: 'text-[var(--peach)]' },
  { icon: MessageSquare, bg: 'bg-[var(--ok-bg)]', text: 'text-[var(--ok)]' },
] as const;

export function OutputsPreviewSection() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section aria-labelledby="outputs-preview-heading" className="space-y-3 text-start">
      <h2
        id="outputs-preview-heading"
        className="px-1 text-[1.0625rem] font-bold text-[var(--ink)]"
      >
        {copy.outputsPreviewTitle}
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {copy.outputsPreviewItems.map((item, idx) => {
          const style = OUTPUT_CARDS[idx] ?? OUTPUT_CARDS[0];
          const Icon = style.icon;
          return (
            <div
              key={idx}
              className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs"
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-[1rem] font-bold text-[var(--ink)]">{item.title}</h3>
              <p className="mt-1 text-[0.875rem] text-[var(--ink-muted)]">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
