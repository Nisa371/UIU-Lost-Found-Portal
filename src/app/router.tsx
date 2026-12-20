import { Route, Routes } from 'react-router-dom';
import { AdminShell, PortalShell, PublicShell } from '@/app/shells';
import { ProtectedRoute, RoleGuard } from '@/components/guards';
import { AdminOverviewPage } from '@/features/admin/AdminOverviewPage';
import { CategoryManagementPage } from '@/features/admin/CategoryManagementPage';
import { DisputeResolutionPage } from '@/features/admin/DisputeResolutionPage';
import { ModerationQueuePage } from '@/features/admin/ModerationQueuePage';
import { StatisticsReportsPage } from '@/features/admin/StatisticsReportsPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { MessagesPage } from '@/features/chat/MessagesPage';
import { ClaimDetailPage } from '@/features/claims/ClaimDetailPage';
import { MyClaimsPage } from '@/features/claims/MyClaimsPage';
import { HomePage } from '@/features/guest/HomePage';
import { PublicFoundDetailPage } from '@/features/guest/PublicFoundDetailPage';
import { PublicFoundListPage } from '@/features/guest/PublicFoundListPage';
import { ItemDetailPage } from '@/features/items/ItemDetailPage';
import { ItemsBrowsePage } from '@/features/items/ItemsBrowsePage';
import { MyPostsPage } from '@/features/items/MyPostsPage';
import { PortalDashboardPage } from '@/features/items/PortalDashboardPage';
import { ReportFoundPage } from '@/features/items/ReportFoundPage';
import { ReportLostPage } from '@/features/items/ReportLostPage';
import { NotFoundPage } from '@/features/system/NotFoundPage';
import { UnauthorizedPage } from '@/features/system/UnauthorizedPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public / Guest routes */}
      <Route element={<PublicShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/found" element={<PublicFoundListPage />} />
        <Route path="/found/:id" element={<PublicFoundDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Authenticated Student/Staff & Admin Portal routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={['STUDENT_STAFF', 'ADMIN']} />}>
          <Route element={<PortalShell />}>
            <Route path="/portal" element={<PortalDashboardPage />} />
            <Route path="/portal/items" element={<ItemsBrowsePage />} />
            <Route path="/portal/items/:id" element={<ItemDetailPage />} />
            <Route path="/portal/claims/:id" element={<ClaimDetailPage />} />
            <Route path="/portal/messages" element={<MessagesPage />} />
            <Route path="/portal/messages/:threadId" element={<MessagesPage />} />

            {/* Student/Staff-only reporting and personal post/claim management */}
            <Route element={<RoleGuard allowedRoles={['STUDENT_STAFF']} />}>
              <Route path="/portal/report/lost" element={<ReportLostPage />} />
              <Route path="/portal/report/found" element={<ReportFoundPage />} />
              <Route path="/portal/my-posts" element={<MyPostsPage />} />
              <Route path="/portal/my-claims" element={<MyClaimsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Admin Console routes */}
        <Route element={<RoleGuard allowedRoles={['ADMIN']} />}>
          <Route element={<AdminShell />}>
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/moderation" element={<ModerationQueuePage />} />
            <Route path="/admin/categories" element={<CategoryManagementPage />} />
            <Route path="/admin/disputes" element={<DisputeResolutionPage />} />
            <Route path="/admin/reports" element={<StatisticsReportsPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
