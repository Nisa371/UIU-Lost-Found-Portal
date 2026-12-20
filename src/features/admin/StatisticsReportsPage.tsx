import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { ErrorState, LoadingSkeleton } from '@/components/feedback';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui';
import { ReportCharts } from '@/features/admin/components/ReportCharts';
import { ReportKpiGrid } from '@/features/admin/components/ReportKpiGrid';
import {
  useAdminCategories,
  useAdminStatistics,
} from '@/features/admin/hooks/useAdmin';
import { useToast } from '@/hooks/useToast';
import { buildStatisticsCsv, downloadCsvFile } from '@/utils/csvExport';

export function StatisticsReportsPage() {
  const { showToast } = useToast();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const categoriesQuery = useAdminCategories();
  const statsQuery = useAdminStatistics({
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    categoryId: categoryId || undefined,
  });

  const handleReset = () => {
    setDateFrom('');
    setDateTo('');
    setCategoryId('');
  };

  const handleExportCsv = () => {
    if (!statsQuery.data) return;
    const csv = buildStatisticsCsv(statsQuery.data);
    downloadCsvFile('uiu-lost-and-found-statistics.csv', csv);
    showToast({
      title: 'CSV exported',
      message: 'Statistics report exported successfully.',
      variant: 'success',
    });
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...(categoriesQuery.data ?? []).map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
            Statistics &amp; Reports
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Analyze Lost &amp; Found trends, recovery rates, and export reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
          >
            Print Report
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!statsQuery.data}
            onClick={handleExportCsv}
            leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
        <Input
          label="Date From"
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
        />
        <Input
          label="Date To"
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
        />
        <Select
          label="Category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          options={categoryOptions}
        />
        <div className="flex items-end">
          <Button
            variant="outline"
            fullWidth
            onClick={handleReset}
            disabled={!dateFrom && !dateTo && !categoryId}
          >
            Reset Filters
          </Button>
        </div>
      </div>

      {statsQuery.isLoading && <LoadingSkeleton variant="card-grid" count={3} />}

      {statsQuery.isError && (
        <ErrorState
          message="Could not generate statistics report."
          onRetry={() => void statsQuery.refetch()}
        />
      )}

      {statsQuery.data && (
        <div className="space-y-6">
          <ReportKpiGrid summary={statsQuery.data.summary} />
          <ReportCharts report={statsQuery.data} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Category Breakdown Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statsQuery.data.byCategory.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No records found for the selected filters.
                </p>
              ) : (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeaderCell>Category</TableHeaderCell>
                      <TableHeaderCell className="text-right">Lost</TableHeaderCell>
                      <TableHeaderCell className="text-right">Found</TableHeaderCell>
                      <TableHeaderCell className="text-right">
                        Resolved
                      </TableHeaderCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {statsQuery.data.byCategory.map((row) => (
                      <TableRow key={row.categoryName}>
                        <TableCell className="font-medium text-uiu-navy">
                          {row.categoryName}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.lost}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.found}
                        </TableCell>
                        <TableCell className="text-right tabular-nums font-semibold text-emerald-700">
                          {row.resolved}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
