import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import {
  AdminLayout,
  PortalLayout,
  PublicLayout,
} from '@/components/layout';

describe('PublicLayout', () => {
  it('renders brand, navigation links, and guest privacy notice', () => {
    render(
      <MemoryRouter>
        <PublicLayout>
          <p>Public body</p>
        </PublicLayout>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /UIU Lost & Found Portal/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse Found Items' })).toBeInTheDocument();
    expect(screen.getByText(/non-sensitive found item info only/i)).toBeInTheDocument();
    expect(screen.getByText('Public body')).toBeInTheDocument();
  });
});

describe('PortalLayout', () => {
  it('shows unread messages badge and hides Admin Console link for non-admins', () => {
    render(
      <MemoryRouter>
        <PortalLayout
          user={{ fullName: 'Nisa Rahman', roleLabel: 'Student', isAdmin: false }}
          unreadMessagesCount={3}
        >
          <p>Portal content</p>
        </PortalLayout>
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('3 unread messages')).toHaveTextContent('3');
    expect(screen.queryByRole('link', { name: 'Admin Console' })).not.toBeInTheDocument();
  });

  it('shows Admin Console link for admins and opens mobile drawer', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PortalLayout user={{ fullName: 'Admin User', isAdmin: true }}>
          <p>Portal content</p>
        </PortalLayout>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Admin Console' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open portal menu' }));
    expect(screen.getByRole('dialog', { name: 'Portal Menu' })).toBeInTheDocument();
  });
});

describe('AdminLayout', () => {
  it('displays pending moderation and open disputes badge counts', () => {
    render(
      <MemoryRouter>
        <AdminLayout
          user={{ fullName: 'Admin User' }}
          pendingModerationCount={5}
          openDisputesCount={2}
        >
          <p>Admin content</p>
        </AdminLayout>
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText('5 pending moderation items'),
    ).toHaveTextContent('5');
    expect(screen.getByLabelText('2 open disputes')).toHaveTextContent('2');
    expect(screen.getByRole('link', { name: 'Back to Portal' })).toBeInTheDocument();
  });
});
