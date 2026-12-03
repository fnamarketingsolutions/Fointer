import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../../guards/ProtectedRoute';
import { PageLoader } from '../../shared/components/ThemeSpinner';
import { lazyWithRetry } from '../../shared/utils/lazyWithRetry';

const AdminLogin = lazyWithRetry(() =>
  import('../../features/auth/components/AdminLogin')
);
const AdminDashboard = lazyWithRetry(() =>
  import('../../features/admin/pages/AdminDashboard')
);

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <PageLoader minHeight="min-h-screen" size="md" className="bg-fo-auth" />
      }
    >
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}
