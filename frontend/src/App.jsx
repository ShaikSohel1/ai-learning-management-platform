import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
import Layout from "./components/layout/Layout";
import useAuth from "./hooks/useAuth";

// Dedicated public multi-page routes (wrapped in shared Layout)
const HomePage = lazy(() => import("./pages/HomePage"));
const PlatformPage = lazy(() => import("./pages/PlatformPage"));
const TutorPage = lazy(() => import("./pages/TutorPage"));
const CoursesPage = lazy(() => import("./pages/CoursesPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const About = lazy(() => import("./pages/About"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// Auth routes (minimal full-screen AuthLayout)
const LoginPage = lazy(() => import("./pages/LoginPage"));
const GetStartedPage = lazy(() => import("./pages/GetStartedPage"));
const VerifyEmailPage = lazy(() => import("./pages/VerifyEmailPage"));
const ForgotPassword = lazy(() =>
  import("./pages/ForgotPassword").then((m) => ({ default: m.ForgotPassword || m.default }))
);
const ResetPassword = lazy(() =>
  import("./pages/ResetPassword").then((m) => ({ default: m.ResetPassword || m.default }))
);

// Authenticated workspace routes (wrapped in AppShell)
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Courses = lazy(() => import("./pages/Courses"));
const AIAssistant = lazy(() => import("./pages/AIAssistant"));
const MyLearning = lazy(() => import("./pages/MyLearning"));
const KnowledgeBase = lazy(() => import("./pages/KnowledgeBase"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-canvas font-mono text-sm text-ink-secondary"
    >
      Loading...
    </div>
  );
}

function PublicAuthRoute({ children }) {
  const { token, loading } = useAuth();
  if (!loading && token) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Persistent multi-page public Layout (Navbar + Footer + reverse waterfall transition) */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/platform" element={<PlatformPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Clean full-screen auth & onboarding routes */}
          <Route
            path="/login"
            element={
              <PublicAuthRoute>
                <LoginPage />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/get-started"
            element={
              <PublicAuthRoute>
                <GetStartedPage />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicAuthRoute>
                <GetStartedPage />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicAuthRoute>
                <GetStartedPage />
              </PublicAuthRoute>
            }
          />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Single unified AppShell for all authenticated workspace routes */}
          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/workspace/courses" element={<Courses />} />
            <Route path="/ai" element={<AIAssistant />} />
            <Route path="/my-learning" element={<MyLearning />} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
