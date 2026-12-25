import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { AboutPage } from '../pages/AboutPage';
import { ContactPage } from '../pages/ContactPage';
import { CopyrightPage } from '../pages/CopyrightPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PrivacyPolicyPage } from '../pages/PrivacyPolicyPage';
import { ProjectDetailPage } from '../pages/ProjectDetailPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { ServicesPage } from '../pages/ServicesPage';
import { TermsOfServicePage } from '../pages/TermsOfServicePage';

const AdminLoginPage = lazy(() =>
  import('../admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('../admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminAnalyticsPage = lazy(() =>
  import('../admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })),
);
const AdminProjectsPage = lazy(() =>
  import('../admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
);
const AdminTestimonialsPage = lazy(() =>
  import('../admin/AdminTestimonialsPage').then((m) => ({ default: m.AdminTestimonialsPage })),
);
const AdminMessagesPage = lazy(() =>
  import('../admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })),
);
const AdminChatsPage = lazy(() =>
  import('../admin/AdminChatsPage').then((m) => ({ default: m.AdminChatsPage })),
);
const AdminCvPage = lazy(() =>
  import('../admin/AdminCvPage').then((m) => ({ default: m.AdminCvPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
      <LoadingSpinner className="h-8 w-8" />
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/copyright" element={<CopyrightPage />} />

        <Route path="/access-login2727" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute>
              <AdminAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/projects"
          element={
            <ProtectedRoute>
              <AdminProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/testimonials"
          element={
            <ProtectedRoute>
              <AdminTestimonialsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/messages"
          element={
            <ProtectedRoute>
              <AdminMessagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/chats"
          element={
            <ProtectedRoute>
              <AdminChatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cv"
          element={
            <ProtectedRoute>
              <AdminCvPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
