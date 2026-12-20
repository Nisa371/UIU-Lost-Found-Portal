import { describe, expect, it } from 'vitest';
import { buildStatisticsCsv, escapeCsvCell } from '@/utils/csvExport';
import type { StatisticsReport } from '@/types';

describe('csvExport', () => {
  it('escapes commas, double quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvCell('Plain')).toBe('Plain');
    expect(escapeCsvCell(42)).toBe('42');
    expect(escapeCsvCell('Bags, Wallets')).toBe('"Bags, Wallets"');
    expect(escapeCsvCell('Note "urgent"')).toBe('"Note ""urgent"""');
    expect(escapeCsvCell('Line1\nLine2')).toBe('"Line1\nLine2"');
  });

  it('builds a multi-section CSV from StatisticsReport', () => {
    const sample: StatisticsReport = {
      dateRange: { from: '2026-01-01', to: '2026-12-31' },
      summary: {
        totalReported: 12,
        totalLost: 5,
        totalFound: 7,
        pendingApproval: 2,
        resolvedCount: 4,
        recoveryRatePercent: 33.3,
        openDisputes: 1,
        avgResolutionDays: 3.5,
      },
      byCategory: [
        { categoryName: 'Electronics', lost: 2, found: 3, resolved: 1 },
      ],
      monthlyTrend: [{ month: '2026-12', lost: 3, found: 5, resolved: 2 }],
      byStatus: [{ status: 'RESOLVED', count: 4 }],
    };

    const csv = buildStatisticsCsv(sample);
    expect(csv).toContain('SUMMARY METRICS,VALUE');
    expect(csv).toContain('Total Reported,12');
    expect(csv).toContain('CATEGORY BREAKDOWN,LOST,FOUND,RESOLVED');
    expect(csv).toContain('Electronics,2,3,1');
    expect(csv).toContain('MONTHLY TREND,LOST,FOUND,RESOLVED');
    expect(csv).toContain('2026-12,3,5,2');
    expect(csv).toContain('STATUS DISTRIBUTION,COUNT');
    expect(csv).toContain('RESOLVED,4');
  });
});
