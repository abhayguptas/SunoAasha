import { AlertTriangle, CalendarClock, Check, Clock } from 'lucide-react';
import { t } from '../../lib/i18n';
import type { Lang } from '../../types';

interface TodayMetricsGridProps {
  lang: Lang;
  overdueCount: number;
  visitsCount: number;
  upcomingCount: number;
  avgSeconds: number | null;
}

export function TodayMetricsGrid({
  lang,
  overdueCount,
  visitsCount,
  upcomingCount,
  avgSeconds,
}: TodayMetricsGridProps) {
  const copy = t(lang);

  const metrics = [
    {
      label: copy.overdue,
      value: String(overdueCount).padStart(2, '0'),
      sub: copy.needsAttentionSub,
      icon: AlertTriangle,
      iconColor: 'text-[var(--alert)]',
    },
    {
      label: copy.visitsDone,
      value: String(visitsCount).padStart(2, '0'),
      sub: copy.loggedSessionSub,
      icon: Check,
      iconColor: 'text-[var(--ok)]',
    },
    {
      label: copy.pendingQueueLabel,
      value: String(upcomingCount).padStart(2, '0'),
      sub: copy.upcomingSub,
      icon: CalendarClock,
      iconColor: 'text-[var(--teal)]',
    },
    {
      label: copy.avgTime,
      value: avgSeconds !== null ? `${avgSeconds} ${copy.secondsShort}` : '—',
      sub: copy.zeroRetypingSub,
      icon: Clock,
      iconColor: 'text-[var(--ink-muted)]',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div key={metric.label} className="civic-card p-4">
            <div className="flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--ink-muted)]">
              <Icon
                aria-hidden="true"
                strokeWidth={1.75}
                className={`h-4 w-4 shrink-0 ${metric.iconColor}`}
              />
              <span>{metric.label}</span>
            </div>
            <p className="tabular-nums mt-2 text-[1.75rem] font-bold text-[var(--ink)]">
              {metric.value}
            </p>
            <p className="text-[0.8125rem] text-[var(--ink-muted)]">{metric.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
