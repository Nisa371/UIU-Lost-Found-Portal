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

describe('Handover Chat & Messaging (Milestone 8)', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('shows unread badge, clears unread on thread open, and sends a message', async () => {
    const user = userEvent.setup();
    setMockCurrentUser('usr_student_1');
    renderAtRoute('/portal/messages');

    // Thread and unread count appear
    expect(
      await screen.findByText('Casio Scientific Calculator'),
    ).toBeInTheDocument();
    expect(
      await screen.findByLabelText('1 unread in Casio Scientific Calculator'),
    ).toBeInTheDocument();

    // Select thread
    await user.click(
      screen.getByRole('button', { name: /Casio Scientific Calculator/i }),
    );

    // Existing message loads
    expect(
      await screen.findByText(/Hi Nisa, I approved your claim/i),
    ).toBeInTheDocument();

    // Unread badge clears
    await waitFor(() => {
      expect(
        screen.queryByLabelText('1 unread in Casio Scientific Calculator'),
      ).not.toBeInTheDocument();
    });

    // Send new message
    const composer = screen.getByLabelText('Write a message');
    await user.type(composer, 'Heading to the Library Lobby now!');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(
      (await screen.findAllByText('Heading to the Library Lobby now!')).length,
    ).toBeGreaterThanOrEqual(2);
    expect(composer).toHaveValue('');
  });

  it('renders empty inbox state when user has no conversations', async () => {
    switchMockRole('ADMIN');
    renderAtRoute('/portal/messages');

    expect(
      await screen.findByText('No conversations yet'),
    ).toBeInTheDocument();
  });

  it('launches handover conversation from ClaimDetailPage', async () => {
    const user = userEvent.setup();
    setMockCurrentUser('usr_student_1');
    renderAtRoute('/portal/claims/clm_201');

    await user.click(
      await screen.findByRole('button', { name: /Open Handover Chat/i }),
    );

    expect(
      await screen.findByRole('heading', { name: /Handover Messages/i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Hi Nisa, I approved your claim/i),
    ).toBeInTheDocument();
  });
});
