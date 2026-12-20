import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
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

describe('Auth & Role Guards', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('redirects Guests visiting /portal to /login', async () => {
    renderAtRoute('/portal');

    expect(
      await screen.findByRole('heading', { name: /Sign in with UIU Account/i }),
    ).toBeInTheDocument();
  });

  it('redirects Guests visiting /admin to /login', async () => {
    renderAtRoute('/admin');

    expect(
      await screen.findByRole('heading', { name: /Sign in with UIU Account/i }),
    ).toBeInTheDocument();
  });

  it('redirects Student/Staff visiting /admin to /unauthorized', async () => {
    switchMockRole('STUDENT_STAFF');
    renderAtRoute('/admin');

    expect(
      await screen.findByRole('heading', { name: /Access Denied/i }),
    ).toBeInTheDocument();
  });

  it('allows Admin to access /admin console', async () => {
    switchMockRole('ADMIN');
    renderAtRoute('/admin');

    expect(
      await screen.findByRole('heading', { name: /Admin Console Overview/i }),
    ).toBeInTheDocument();
  });

  it('redirects Admin visiting /portal/report/lost to /unauthorized', async () => {
    switchMockRole('ADMIN');
    renderAtRoute('/portal/report/lost');

    expect(
      await screen.findByRole('heading', { name: /Access Denied/i }),
    ).toBeInTheDocument();
  });

  it('shows error on invalid credentials and redirects to intended route after valid login', async () => {
    const user = userEvent.setup();
    renderAtRoute('/portal');

    await screen.findByRole('heading', { name: /Sign in with UIU Account/i });

    await user.type(
      screen.getByLabelText(/UIU Email or University ID/i),
      'nobody@uiu.ac.bd',
    );
    await user.type(screen.getByLabelText(/Password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Invalid UIU credentials/i,
    );

    const identifierInput = screen.getByLabelText(/UIU Email or University ID/i);
    await user.clear(identifierInput);
    await user.type(identifierInput, 'student@uiu.ac.bd');
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Portal Dashboard/i }),
      ).toBeInTheDocument();
    });
  });

  it('tracks the exact signed-in mock user in MockRoleSwitcher dropdown and switches accounts', async () => {
    const user = userEvent.setup();
    renderAtRoute('/login');

    await user.click(
      await screen.findByRole('button', { name: /Tanvir Ahmed/i }),
    );

    expect(
      await screen.findByRole('heading', { name: /Portal Dashboard/i }),
    ).toBeInTheDocument();

    const switcher = screen.getByLabelText('Switch mock account') as HTMLSelectElement;
    expect(switcher.value).toBe('usr_staff_1');

    await user.selectOptions(switcher, 'usr_admin_1');
    expect(
      await screen.findByRole('heading', { name: /Admin Console Overview/i }),
    ).toBeInTheDocument();
    expect(
      (screen.getByLabelText('Switch mock account') as HTMLSelectElement).value,
    ).toBe('usr_admin_1');
  });
});
