import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/router';
import { ToastContainer } from '@/components/feedback/ToastContainer';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { resetMockDb, setMockLatencyMs } from '@/services/mock/mockDb';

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

describe('Guest Public Portal', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('lists only approved non-sensitive found items on /found and supports search reset', async () => {
    const user = userEvent.setup();
    renderAtRoute('/found');

    expect(
      await screen.findByText('Black Wireless Earbuds Case'),
    ).toBeInTheDocument();

    // Pending found item (Hostel Keys) and LOST item (USB-C Charger) must NOT appear
    expect(
      screen.queryByText(/Bunch of Hostel Keys/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Silver USB-C Laptop Charger/i),
    ).not.toBeInTheDocument();

    // Sensitive reporter details and verification prompt must NOT appear in main content
    const main = screen.getByRole('main');
    expect(within(main).queryByText(/Tanvir Ahmed/i)).not.toBeInTheDocument();
    expect(
      within(main).queryByText(/What brand is printed inside the lid/i),
    ).not.toBeInTheDocument();

    // Search with no match shows empty state with Clear filters
    const searchInput = screen.getByLabelText('Filter found items');
    await user.type(searchInput, 'zzzznonexistent');

    expect(
      await screen.findByText('No matching found items'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => {
      expect(
        screen.getByText('Black Wireless Earbuds Case'),
      ).toBeInTheDocument();
    });
  });

  it('shows non-sensitive detail and sign-in-to-claim CTA on /found/:id', async () => {
    renderAtRoute('/found/itm_101');

    expect(
      await screen.findByRole('heading', {
        name: 'Black Wireless Earbuds Case',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('UIU Main Campus - Library Floor 2'),
    ).toBeInTheDocument();

    // Sensitive info must stay hidden in main content
    const main = screen.getByRole('main');
    expect(within(main).queryByText(/Tanvir Ahmed/i)).not.toBeInTheDocument();
    expect(
      within(main).queryByText(/What brand is printed inside the lid/i),
    ).not.toBeInTheDocument();

    const claimLink = screen.getByRole('link', {
      name: /Sign in with UIU Account to Claim/i,
    });
    expect(claimLink).toHaveAttribute('href', '/login');
  });

  it('renders high-contrast hero buttons on / without conflicting variant classes', async () => {
    renderAtRoute('/');

    const browseButton = await screen.findByRole('button', {
      name: /Browse Found Items/i,
    });
    const signInButton = screen.getByRole('button', {
      name: /Sign In with UIU Account/i,
    });

    expect(browseButton.className).toContain('text-white');
    expect(browseButton.className).not.toContain('bg-white');
    expect(signInButton.className).toContain('text-amber-200');
    expect(signInButton.className).not.toContain('text-uiu-slate');
  });
});
