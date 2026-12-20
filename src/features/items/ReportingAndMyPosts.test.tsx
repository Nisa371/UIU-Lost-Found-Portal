import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

describe('Reporting & My Posts (Milestone 6)', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
    switchMockRole('STUDENT_STAFF');
  });

  it('validates ReportLostPage including future date rejection, then submits to My Posts', async () => {
    const user = userEvent.setup();
    renderAtRoute('/portal/report/lost');

    expect(
      await screen.findByRole('heading', { name: /Report a Lost Item/i }),
    ).toBeInTheDocument();

    // Submit empty form to trigger validation
    await user.click(
      screen.getByRole('button', { name: /Submit Lost Item Report/i }),
    );
    expect(
      await screen.findByText(/Item title is required/i),
    ).toBeInTheDocument();

    // Future date rejection
    const dateInput = screen.getByLabelText(/Date Lost/i);
    fireEvent.change(dateInput, { target: { value: '2099-01-01' } });
    await user.click(
      screen.getByRole('button', { name: /Submit Lost Item Report/i }),
    );
    expect(
      await screen.findByText(/Date cannot be in the future/i),
    ).toBeInTheDocument();

    // Wait for categories to load then submit valid lost item
    await screen.findByRole('option', { name: 'Electronics' });
    await user.type(screen.getByLabelText(/Item Title/i), 'Red Mechanical Keyboard');
    await user.selectOptions(screen.getByLabelText(/Category/i), 'cat_elec');
    fireEvent.change(dateInput, { target: { value: '2026-12-15' } });
    await user.type(
      screen.getByLabelText(/Last Seen Location/i),
      'Main Building - Lab 412',
    );
    await user.type(
      screen.getByLabelText(/Description/i),
      'Compact red 65 percent mechanical keyboard left near the back desk.',
    );

    await user.click(
      screen.getByRole('button', { name: /Submit Lost Item Report/i }),
    );

    expect(
      await screen.findByRole('heading', { name: 'My Posts' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Red Mechanical Keyboard'),
    ).toBeInTheDocument();
  });

  it('requires at least 1 photo on ReportFoundPage, then submits with verification prompt', async () => {
    const user = userEvent.setup();
    const { container } = renderAtRoute('/portal/report/found');

    expect(
      await screen.findByRole('heading', { name: /Report a Found Item/i }),
    ).toBeInTheDocument();

    await screen.findByRole('option', { name: 'Accessories' });
    await user.type(screen.getByLabelText(/Item Title/i), 'Steel Wristwatch');
    await user.selectOptions(screen.getByLabelText(/Category/i), 'cat_acc');
    fireEvent.change(screen.getByLabelText(/Date Found/i), {
      target: { value: '2026-12-16' },
    });
    await user.type(
      screen.getByLabelText(/Location Found/i),
      'UIU Auditorium Lobby',
    );
    await user.type(
      screen.getByLabelText(/Description/i),
      'Silver analog wristwatch discovered on a lobby bench after the seminar.',
    );
    await user.type(
      screen.getByLabelText(/Ownership Verification Question/i),
      'What brand name and engraving appear on the back case?',
    );

    // Submit without photo -> blocked
    await user.click(
      screen.getByRole('button', { name: /Submit Found Item Report/i }),
    );
    expect(
      await screen.findByText(/Please upload at least 1 photo/i),
    ).toBeInTheDocument();

    // Attach valid PNG image and submit
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const validFile = new File([new Uint8Array(256)], 'watch.png', {
      type: 'image/png',
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    await user.click(
      screen.getByRole('button', { name: /Submit Found Item Report/i }),
    );

    expect(
      await screen.findByRole('heading', { name: 'My Posts' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Steel Wristwatch')).toBeInTheDocument();
  });

  it('shows Admin rejection reason and supports withdrawing a post on MyPostsPage', async () => {
    const user = userEvent.setup();
    renderAtRoute('/portal/my-posts');

    expect(
      await screen.findByText('Generic Water Bottle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Description and location are too vague/i),
    ).toBeInTheDocument();

    // Filter Rejected tab
    await user.click(screen.getByRole('tab', { name: /Rejected/i }));
    await waitFor(() => {
      expect(
        screen.queryByText('Silver USB-C Laptop Charger (65W)'),
      ).not.toBeInTheDocument();
    });
    expect(screen.getByText('Generic Water Bottle')).toBeInTheDocument();

    // Withdraw the rejected post via ConfirmDialog
    await user.click(screen.getByRole('button', { name: /Withdraw/i }));
    expect(
      await screen.findByRole('dialog', { name: /Withdraw posting\?/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Withdraw Posting' }));
    await waitFor(() => {
      expect(
        screen.queryByText('Generic Water Bottle'),
      ).not.toBeInTheDocument();
    });
  });
});
