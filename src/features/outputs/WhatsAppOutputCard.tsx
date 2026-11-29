import { Check, Copy, MessageSquare, Share2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { t } from '../../lib/i18n';
import type { Lang } from '../../types';

interface WhatsAppOutputCardProps {
  lang: Lang;
  text: string;
  copied: boolean;
  onCopy: () => void;
  onShare: () => void;
}

export function WhatsAppOutputCard({
  lang,
  text,
  copied,
  onCopy,
  onShare,
}: WhatsAppOutputCardProps) {
  const copy = t(lang);

  return (
    <article className="civic-card p-4 sm:p-5">
      <div className="flex items-center gap-2 pb-3">
        <MessageSquare
          aria-hidden="true"
          strokeWidth={1.75}
          className="h-5 w-5 text-[var(--teal)]"
        />
        <div>
          <h3 className="text-[1.0625rem] font-bold text-[var(--ink)]">
            {copy.outputCards.whatsappTitle}
          </h3>
          <p className="text-[0.8125rem] text-[var(--ink-muted)]">
            {copy.outputCards.whatsappSubtitle}
          </p>
        </div>
      </div>

      <pre className="tabular-nums whitespace-pre-wrap break-words rounded-[10px] border border-[var(--line)] bg-[var(--paper)] p-3.5 font-sans text-[0.9375rem] leading-relaxed text-[var(--ink)]">
        {text}
      </pre>

      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
        <Button
          variant="secondary"
          className="flex-1"
          icon={
            copied ? (
              <Check aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            ) : (
              <Copy aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            )
          }
          onClick={onCopy}
        >
          {copied ? copy.copied : copy.copy}
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          icon={<Share2 aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />}
          onClick={onShare}
        >
          {copy.sendWhatsapp}
        </Button>
      </div>
    </article>
  );
}
