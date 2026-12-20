import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  StatusBadge,
  ToastContainer,
} from '@/components/feedback';
import { ToastProvider } from '@/context/ToastContext';
import { useToast } from '@/hooks/useToast';
import { CLAIM_STATUSES, ITEM_STATUSES } from '@/types/status';
import { CLAIM_STATUS_META, ITEM_STATUS_META } from '@/utils/statusMaps';

function ToastDemoTrigger() {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        showToast({
          title: 'Saved',
          message: 'Your post was submitted.',
          variant: 'success',
          durationMs: 0,
        })
      }
    >
      Trigger toast
    </button>
  );
}

describe('StatusBadge', () => {
  it('renders the expected label for every ItemStatus', () => {
    render(
      <div>
        {ITEM_STATUSES.map((status) => (
          <StatusBadge key={status} kind="item" status={status} />
        ))}
      </div>,
    );

    for (const status of ITEM_STATUSES) {
      expect(screen.getByText(ITEM_STATUS_META[status].label)).toBeInTheDocument();
    }
  });

  it('renders the expected label for every ClaimStatus', () => {
    render(
      <div>
        {CLAIM_STATUSES.map((status) => (
          <StatusBadge key={status} kind="claim" status={status} />
        ))}
      </div>,
    );

    for (const status of CLAIM_STATUSES) {
      expect(screen.getByText(CLAIM_STATUS_META[status].label)).toBeInTheDocument();
    }
  });
});

describe('EmptyState and ErrorState', () => {
  it('invokes EmptyState action callback', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <EmptyState
        title="No items found"
        description="Try adjusting your search filters."
        actionLabel="Clear filters"
        onAction={onAction}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('invokes ErrorState retry callback', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ErrorState message="Network unavailable" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmDialog', () => {
  it('invokes confirm and cancel callbacks', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Withdraw post?"
        description="This action cannot be undone."
        confirmLabel="Withdraw"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Withdraw' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('ToastProvider and ToastContainer', () => {
  it('shows and dismisses a toast notification', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastDemoTrigger />
        <ToastContainer />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger toast' }));
    expect(screen.getByText('Your post was submitted.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Your post was submitted.')).not.toBeInTheDocument();
  });
});
