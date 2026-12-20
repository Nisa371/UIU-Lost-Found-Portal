import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type { StatisticsReport } from '@/types';
import { ITEM_STATUS_META } from '@/utils/statusMaps';

export interface ReportChartsProps {
  report: StatisticsReport;
}

export function ReportCharts({ report }: ReportChartsProps) {
  const totalForStatus = report.byStatus.reduce(
    (sum, entry) => sum + entry.count,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {report.monthlyTrend.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No trend data for the selected filters.
              </p>
            ) : (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height={260} minWidth={240}>
                  <BarChart data={report.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4DFD7" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="lost" name="Lost" fill="#E11D48" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="found" name="Found" fill="#059669" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#2E4857" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {report.byCategory.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No category data for the selected filters.
              </p>
            ) : (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height={260} minWidth={240}>
                  <BarChart data={report.byCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4DFD7" />
                    <XAxis dataKey="categoryName" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="lost" name="Lost" fill="#F68C1F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="found" name="Found" fill="#2E86AB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {report.byStatus.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No items match the current report filters.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {report.byStatus.map((entry) => {
                const percent =
                  totalForStatus === 0
                    ? 0
                    : Math.round((entry.count / totalForStatus) * 100);
                const meta = ITEM_STATUS_META[entry.status];

                return (
                  <div
                    key={entry.status}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-uiu-navy">
                        {meta.label}
                      </span>
                      <span className="font-semibold text-uiu-slate tabular-nums">
                        {entry.count} ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-uiu-orange"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
