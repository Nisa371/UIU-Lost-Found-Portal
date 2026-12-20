import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

describe('Claims & Verification Workflow (Milestone 7)', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('validates and submits a claim from ItemDetailPage into ClaimDetailPage', async () => {
    const user = userEvent.setup();
    switchMockRole('STUDENT_STAFF');
    renderAtRoute('/portal/items/itm_101');

    await user.click(
      await screen.findByRole('button', { name: /Claim This Item/i }),
    );
    expect(
      await screen.findByRole('dialog', { name: /Submit Ownership Claim/i }),
    ).toBeInTheDocument();

    // Validation on empty submit
    await user.click(
      screen.getByRole('button', { name: /Submit Claim for Verification/i }),
    );
    expect(
      await screen.findByText(/Verification answer is required/i),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Verification Answer/i),
      'It is a Soundcore case with initials N.R. inside the lid.',
    );
    await user.type(
      screen.getByLabelText(/Additional Identifying Details/i),
      'Small scratch near the hinge and USB-C charging port on the bottom.',
    );

    await user.click(
      screen.getByRole('button', { name: /Submit Claim for Verification/i }),
    );

    expect(
      await screen.findByRole('heading', {
        name: /Claim for Black Wireless Earbuds Case/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Soundcore case with initials N\.R\./i),
    ).toBeInTheDocument();
    expect(screen.getByText('Submitted')).toBeInTheDocument();
  });

  it('approves an incoming claim and completes dual handover confirmation', async () => {
    const user = userEvent.setup();

    // Step 1: Reporter (Tanvir) reviews and approves clm_204
    setMockCurrentUser('usr_staff_1');
    renderAtRoute('/portal/my-claims');

    await user.click(
      await screen.findByRole('tab', { name: /Incoming Claims to Review/i }),
    );
    expect(
      await screen.findByText('Blue Foldable Umbrella'),
    ).toBeInTheDocument();

    // Open review page directly for clm_204
    cleanup();
    renderAtRoute('/portal/claims/clm_204');

    expect(
      await screen.findByRole('heading', {
        name: /Claim for Blue Foldable Umbrella/i,
      }),
    ).toBeInTheDocument();

    await user.type(
      await screen.findByLabelText(/Review Note/i),
      'Handle description matches accurately. Ready for handover.',
    );
    await user.click(screen.getByRole('button', { name: /Approve Claim/i }));

    expect(
      await screen.findByText(/Physical Handover Confirmation/i),
    ).toBeInTheDocument();

    // Reporter confirms handover
    await user.click(
      screen.getByRole('button', { name: /Confirm Physical Handover/i }),
    );
    expect(
      await screen.findByText(/You have confirmed handover/i),
    ).toBeInTheDocument();

    // Step 2: Claimant (Farhana) confirms handover -> COMPLETED
    cleanup();
    setMockCurrentUser('usr_student_2');
    renderAtRoute('/portal/claims/clm_204');

    await user.click(
      await screen.findByRole('button', { name: /Confirm Physical Handover/i }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Handover Completed' }),
    ).toBeInTheDocument();
  });

  it('rejects a claim and allows claimant to escalate it to Admin Dispute', async () => {
    const user = userEvent.setup();

    // Reporter rejects clm_204
    setMockCurrentUser('usr_staff_1');
    renderAtRoute('/portal/claims/clm_204');

    await screen.findByRole('heading', {
      name: /Claim for Blue Foldable Umbrella/i,
    });
    await user.type(
      await screen.findByLabelText(/Review Note/i),
      'Does not match the inner brand tag.',
    );
    await user.click(screen.getByRole('button', { name: /Reject Claim/i }));

    await waitFor(() => {
      expect(screen.getByText('Rejected')).toBeInTheDocument();
    });

    // Claimant escalates rejected claim to Admin Dispute
    cleanup();
    setMockCurrentUser('usr_student_2');
    renderAtRoute('/portal/claims/clm_204');

    await user.click(
      await screen.findByRole('button', { name: /Escalate to Admin Dispute/i }),
    );
    expect(
      await screen.findByRole('dialog', { name: /Escalate to Admin Dispute/i }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Reason for Dispute/i),
      'I have a photo showing the exact bent rib near the umbrella tip.',
    );
    await user.click(screen.getByRole('button', { name: /Escalate Dispute/i }));

    expect(
      await screen.findByText(/Claim Disputed — Admin Review Active/i),
    ).toBeInTheDocument();
  });

  it('auto-opens an Admin dispute when a second user claims the same FOUND item', async () => {
    const user = userEvent.setup();

    // itm_105 already has Farhana's SUBMITTED claim (clm_204)
    setMockCurrentUser('usr_student_1');
    renderAtRoute('/portal/items/itm_105');

    await user.click(
      await screen.findByRole('button', { name: /Claim This Item/i }),
    );
    expect(
      await screen.findByRole('dialog', { name: /Submit Ownership Claim/i }),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Verification Answer/i),
      'It has a dark curved wooden handle with a brass clasp.',
    );
    await user.type(
      screen.getByLabelText(/Additional Identifying Details/i),
      'The inside label says Classic Rain with slight wear near the handle.',
    );
    await user.click(
      screen.getByRole('button', { name: /Submit Claim for Verification/i }),
    );

    expect(
      await screen.findByText(/Claim Disputed — Admin Review Active/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Claim submitted — Admin dispute opened/i),
    ).toBeInTheDocument();

    // Verify Admin sees Blue Foldable Umbrella in /admin/disputes with 2 competing claims
    cleanup();
    switchMockRole('ADMIN');
    renderAtRoute('/admin/disputes');

    expect(
      await screen.findByText('Blue Foldable Umbrella'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('2 competing claims').length).toBeGreaterThanOrEqual(
      2,
    );
  });
});
