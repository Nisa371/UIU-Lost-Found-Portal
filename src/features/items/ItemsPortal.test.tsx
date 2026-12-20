import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/router';
import { ToastContainer } from '@/components/feedback/ToastContainer';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { itemService } from '@/services';
import {
  resetMockDb,
  setMockCurrentUser,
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

describe('Student/Staff Portal (Milestone 5)', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
    switchMockRole('STUDENT_STAFF');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Portal Dashboard with greeting, quick actions, and user activity', async () => {
    renderAtRoute('/portal');

    expect(
      await screen.findByRole('heading', { name: /Portal Dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Welcome back,/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Nisa Rahman/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Browse All Listings/i })).toBeInTheDocument();
    expect(
      (await screen.findAllByText('Silver USB-C Laptop Charger (65W)')).length,
    ).toBeGreaterThan(0);
  });

  it('filters listings on /portal/items, handles empty reset, and supports error retry', async () => {
    const user = userEvent.setup();
    renderAtRoute('/portal/items');

    expect(
      await screen.findByText('Black Wireless Earbuds Case'),
    ).toBeInTheDocument();

    // Filter by Lost Items tab
    await user.click(screen.getByRole('tab', { name: 'Lost Items' }));
    await waitFor(() => {
      expect(
        screen.queryByText('Black Wireless Earbuds Case'),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByText('Silver USB-C Laptop Charger (65W)'),
    ).toBeInTheDocument();

    // Search with no results shows empty state with Clear filters
    const searchInput = screen.getByLabelText('Search listings');
    await user.type(searchInput, 'zzznomatch');
    expect(
      await screen.findByText('No listings match your filters'),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]);
    expect(
      await screen.findByText('Black Wireless Earbuds Case'),
    ).toBeInTheDocument();

    // Verify ErrorState retry behavior
    const spy = vi
      .spyOn(itemService, 'getItems')
      .mockRejectedValueOnce(new Error('Temporary outage'));

    await user.click(screen.getByRole('tab', { name: 'Found Items' }));
    expect(
      await screen.findByText(/Unable to load lost & found listings/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByText('Black Wireless Earbuds Case'),
    ).toBeInTheDocument();
    expect(spy).toHaveBeenCalled();
  });

  it('shows owner controls and 3-step timeline for own LOST post, and resolves it', async () => {
    const user = userEvent.setup();
    renderAtRoute('/portal/items/itm_106');

    expect(
      await screen.findByRole('heading', {
        name: 'Silver USB-C Laptop Charger (65W)',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/You posted this item/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Claim This Item/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Claim Verification')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Mark as Found \/ Resolved/i }),
    );
    expect(
      await screen.findByRole('dialog', {
        name: /Mark lost item as recovered\?/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mark as Resolved' }));

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /Mark as Found \/ Resolved/i }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText(/Item marked as Resolved/i)).toBeInTheDocument();
  });

  it('shows active claim CTA when user already claimed the item', async () => {
    renderAtRoute('/portal/items/itm_102');

    expect(
      await screen.findByRole('heading', {
        name: 'Casio Scientific Calculator',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /View My Claim Status/i }),
    ).toHaveAttribute('href', '/portal/claims/clm_201');
  });

  it('shows Claim This Item button for eligible approved items', async () => {
    renderAtRoute('/portal/items/itm_101');

    expect(
      await screen.findByRole('heading', {
        name: 'Black Wireless Earbuds Case',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Claim This Item/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/What brand is printed inside the lid/i),
    ).toBeInTheDocument();
  });

  it('hides Claim This Item on another user LOST item and shows message-reporter CTA', async () => {
    setMockCurrentUser('usr_student_2');
    renderAtRoute('/portal/items/itm_106');

    expect(
      await screen.findByRole('heading', {
        name: 'Silver USB-C Laptop Charger (65W)',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Claim This Item/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /I Found This — Message Reporter/i }),
    ).toBeInTheDocument();
  });

  it('hides Student/Staff-only post and claim sections on /portal for Admins', async () => {
    switchMockRole('ADMIN');
    renderAtRoute('/portal');

    expect(
      await screen.findByRole('heading', { name: /Portal Dashboard/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /Open Admin Console/i }).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText('My Recent Posts')).not.toBeInTheDocument();
    expect(screen.queryByText('My Recent Claims')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /My Posts/i }),
    ).not.toBeInTheDocument();
  });
});
