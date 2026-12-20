import type { StatisticsReport } from '@/types';

export function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function row(cells: Array<string | number>): string {
  return cells.map(escapeCsvCell).join(',');
}

export function buildStatisticsCsv(report: StatisticsReport): string {
  const lines: string[] = [];

  lines.push(row(['UIU Lost & Found Portal - Statistics Report']));
  lines.push(
    row(['Date Range', `${report.dateRange.from} to ${report.dateRange.to}`]),
  );
  lines.push('');

  lines.push(row(['SUMMARY METRICS', 'VALUE']));
  lines.push(row(['Total Reported', report.summary.totalReported]));
  lines.push(row(['Total Lost', report.summary.totalLost]));
  lines.push(row(['Total Found', report.summary.totalFound]));
  lines.push(row(['Pending Approval', report.summary.pendingApproval]));
  lines.push(row(['Resolved Count', report.summary.resolvedCount]));
  lines.push(row(['Recovery Rate (%)', report.summary.recoveryRatePercent]));
  lines.push(row(['Open Disputes', report.summary.openDisputes]));
  lines.push(row(['Avg Resolution Days', report.summary.avgResolutionDays]));
  lines.push('');

  lines.push(row(['CATEGORY BREAKDOWN', 'LOST', 'FOUND', 'RESOLVED']));
  for (const cat of report.byCategory) {
    lines.push(row([cat.categoryName, cat.lost, cat.found, cat.resolved]));
  }
  lines.push('');

  lines.push(row(['MONTHLY TREND', 'LOST', 'FOUND', 'RESOLVED']));
  for (const month of report.monthlyTrend) {
    lines.push(row([month.month, month.lost, month.found, month.resolved]));
  }
  lines.push('');

  lines.push(row(['STATUS DISTRIBUTION', 'COUNT']));
  for (const entry of report.byStatus) {
    lines.push(row([entry.status, entry.count]));
  }

  return lines.join('\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return;
  }

  try {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  } catch {
    // Gracefully ignore in non-browser/test environments
  }
}
