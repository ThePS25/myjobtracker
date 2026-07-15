import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  GuestRoute,
  ProtectedRoute,
} from "@/components/auth/ProtectedRoute";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { ApplicationsPage } from "@/features/applications/ApplicationsPage";
import { ApplicationFormPage } from "@/features/applications/ApplicationFormPage";
import { ApplicationDetailPage } from "@/features/applications/ApplicationDetailPage";
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage";
import { AuthPage } from "@/features/auth/AuthPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function AppProviders() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/applications" element={<ApplicationsPage />} />
                <Route
                  path="/applications/new"
                  element={<ApplicationFormPage />}
                />
                <Route
                  path="/applications/:id"
                  element={<ApplicationDetailPage />}
                />
                <Route
                  path="/applications/:id/edit"
                  element={<ApplicationFormPage />}
                />
                <Route path="/analytics" element={<AnalyticsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
