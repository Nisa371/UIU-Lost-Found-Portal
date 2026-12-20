import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/router';
import { ToastContainer } from '@/components/feedback/ToastContainer';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import {
  resetMockDb,
  setMockLatencyMs,
  switchMockRole,
} from '@/services/mock/mockDb';

function renderAtRoute(initialRoute: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialRoute]}>
            <ToastContainer />
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Admin Console (Milestone 9)', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
    switchMockRole('ADMIN');
  });

  it('approves and rejects pending postings on /admin/moderation', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin/moderation');

    expect(
      await screen.findByText('Data Structures Textbook'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Bunch of Hostel Keys with Green Tag'),
    ).toBeInTheDocument();

    // Approve first pending item
    const approveButtons = screen.getAllByRole('button', {
      name: /Approve Post/i,
    });
    await user.click(approveButtons[0]);

    await waitFor(() => {
      expect(
        screen.queryByText('Data Structures Textbook'),
      ).not.toBeInTheDocument();
    });

    // Reject remaining pending item with reason
    await user.click(screen.getByRole('button', { name: /Reject Post/i }));
    const dialog = await screen.findByRole('dialog', {
      name: /Reject Item Posting/i,
    });
    await user.type(
      within(dialog).getByLabelText(/Rejection Reason/i),
      'Photo is too blurry to verify details clearly.',
    );
    await user.click(
      within(dialog).getByRole('button', { name: /Confirm Rejection/i }),
    );

    expect(await screen.findByText('All caught up!')).toBeInTheDocument();
  });

  it('handles Category CRUD, toggle active, 409 in-use protection, and deletion', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin/categories');

    expect(await screen.findByText('Electronics')).toBeInTheDocument();

    // Create a new category
    await user.click(screen.getByRole('button', { name: /New Category/i }));
    const createDialog = await screen.findByRole('dialog', {
      name: /New Category/i,
    });
    await user.type(
      within(createDialog).getByLabelText(/Category Name/i),
      'Lab Equipment',
    );
    await user.type(
      within(createDialog).getByLabelText(/Description/i),
      'Oscilloscope probes and breadboards.',
    );
    await user.click(
      within(createDialog).getByRole('button', { name: /Create Category/i }),
    );

    expect(await screen.findByText('Lab Equipment')).toBeInTheDocument();

    // Toggle newly created category active status
    await user.click(
      screen.getByRole('button', {
        name: /Toggle Lab Equipment active status/i,
      }),
    );
    expect(
      await screen.findByText(/Category deactivated/i),
    ).toBeInTheDocument();

    // Deleting in-use Electronics shows 409 conflict toast
    await user.click(
      screen.getByRole('button', { name: /Delete Electronics/i }),
    );
    const conflictDialog = await screen.findByRole('dialog', {
      name: /Delete category\?/i,
    });
    await user.click(
      within(conflictDialog).getByRole('button', { name: /Delete Category/i }),
    );
    expect(
      await screen.findByText(/Cannot delete a category that is currently assigned/i),
    ).toBeInTheDocument();

    // Deleting unused Sports Gear succeeds
    await user.click(
      screen.getByRole('button', { name: /Delete Sports Gear/i }),
    );
    const deleteDialog = await screen.findByRole('dialog', {
      name: /Delete category\?/i,
    });
    await user.click(
      within(deleteDialog).getByRole('button', { name: /Delete Category/i }),
    );
    await waitFor(() => {
      expect(screen.queryByText('Sports Gear')).not.toBeInTheDocument();
    });
  });

  it('resolves an open disputed claim via side-by-side comparison modal', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin/disputes');

    expect(
      await screen.findByText('Brown Leather Wallet'),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Inspect & Resolve/i }),
    );
    const modal = await screen.findByRole('dialog', {
      name: /Resolve Dispute: Brown Leather Wallet/i,
    });

    // Select Nisa Rahman's claim
    await user.click(within(modal).getByText('Nisa Rahman'));
    await user.type(
      within(modal).getByLabelText(/Admin Resolution Notes/i),
      'Verified library card number matching Nisa Rahman.',
    );
    await user.click(
      within(modal).getByRole('button', { name: /Issue Binding Resolution/i }),
    );

    expect(await screen.findByText('No open disputes')).toBeInTheDocument();

    // Confirm it moved to Resolved Disputes tab
    await user.click(screen.getByRole('tab', { name: /Resolved Disputes/i }));
    expect(
      await screen.findByText('Brown Leather Wallet'),
    ).toBeInTheDocument();
  });

  it('renders statistics KPIs, category summary, filters, and CSV export toast', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin/reports');

    expect(
      await screen.findByRole('heading', { name: /Statistics & Reports/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Total Reported')).toBeInTheDocument();
    expect(
      screen.getByText('Category Breakdown Summary'),
    ).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Electronics')).toBeInTheDocument();

    // Filter by category
    await user.selectOptions(screen.getByLabelText(/^Category$/i), 'cat_elec');
    await waitFor(() => {
      expect(within(table).queryByText('Keys')).not.toBeInTheDocument();
    });

    // Export CSV triggers feedback toast
    await user.click(screen.getByRole('button', { name: /Export CSV/i }));
    expect(await screen.findByText(/CSV exported/i)).toBeInTheDocument();
  });
});
