import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LinksProvider } from './context/LinksContext';
import { CustomCursor } from './components/CustomCursor';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { ShortenerPage } from './pages/app/ShortenerPage';
import { LinksPage } from './pages/app/LinksPage';
import { QrCodesPage } from './pages/app/QrCodesPage';
import { AnalyticsPage } from './pages/app/AnalyticsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const PublicAuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/app/shortener" replace />;
  }
  return <>{children}</>;
};

export function App() {
  return (
    <AuthProvider>
      <CustomCursor />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/login"
            element={
              <PublicAuthRoute>
                <LoginPage />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicAuthRoute>
                <SignupPage />
              </PublicAuthRoute>
            }
          />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <LinksProvider>
                  <DashboardLayout />
                </LinksProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/shortener" replace />} />
            <Route path="shortener" element={<ShortenerPage />} />
            <Route path="links" element={<LinksPage />} />
            <Route path="qr-codes" element={<QrCodesPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
