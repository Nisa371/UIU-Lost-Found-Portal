import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { Card } from '@/components/ui';
import type { StatisticsReport } from '@/types';

export interface ReportKpiGridProps {
  summary: StatisticsReport['summary'];
}

export function ReportKpiGrid({ summary }: ReportKpiGridProps) {
  const metrics = [
    {
      label: 'Total Reported',
      value: summary.totalReported,
      sub: `${summary.totalLost} Lost \u2022 ${summary.totalFound} Found`,
      icon: <ClipboardList className="h-5 w-5 text-uiu-orange" aria-hidden="true" />,
    },
    {
      label: 'Resolved Cases',
      value: summary.resolvedCount,
      sub: `${summary.pendingApproval} pending approval`,
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
    },
    {
      label: 'Recovery Rate',
      value: `${summary.recoveryRatePercent}%`,
      sub: 'Share of resolved items',
      icon: <TrendingUp className="h-5 w-5 text-blue-600" aria-hidden="true" />,
    },
    {
      label: 'Open Disputes',
      value: summary.openDisputes,
      sub: `Avg resolution: ${summary.avgResolutionDays} days`,
      icon: <Scale className="h-5 w-5 text-rose-600" aria-hidden="true" />,
    },
    {
      label: 'Avg Resolution Time',
      value: `${summary.avgResolutionDays}d`,
      sub: 'Report to handover',
      icon: <Clock className="h-5 w-5 text-slate-600" aria-hidden="true" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.label} className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {metric.label}
            </p>
            {metric.icon}
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-uiu-navy tabular-nums">
            {metric.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{metric.sub}</p>
        </Card>
      ))}
    </div>
  );
}
