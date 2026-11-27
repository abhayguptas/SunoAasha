import { ClipboardList, FileSpreadsheet, MessageSquare } from 'lucide-react';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

const OUTPUT_CARDS = [
  { icon: ClipboardList, bg: 'bg-purple-50', text: 'text-purple-600' },
  { icon: FileSpreadsheet, bg: 'bg-amber-50', text: 'text-amber-600' },
  { icon: MessageSquare, bg: 'bg-emerald-50', text: 'text-emerald-600' },
] as const;

export function OutputsPreviewSection() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section aria-labelledby="outputs-preview-heading" className="space-y-3 text-start">
      <h2
        id="outputs-preview-heading"
        className="px-1 text-[1.0625rem] font-semibold text-slate-800"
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
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-[0.9375rem] font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-[0.8125rem] text-slate-500">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
