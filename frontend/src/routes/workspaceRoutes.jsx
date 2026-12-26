import React, { useEffect } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardPage } from '../pages/workspace/DashboardPage';
import { ShortenLinkPage } from '../pages/workspace/ShortenLinkPage';
import { MyLinksPage } from '../pages/workspace/MyLinksPage';
import { LinkDetailsPage } from '../pages/workspace/LinkDetailsPage';
import { QrStudioPage } from '../pages/workspace/QrStudioPage';
import { ExpiredPage } from '../pages/workspace/ExpiredPage';
import { NotFoundPage } from '../pages/workspace/NotFoundPage';
import { ensureMockSession, useSession } from '../store/sessionStore';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

/**
 * Protects workspace routes. When VITE_USE_MOCK=true, seeds a demo session
 * automatically so the workspace can be tested without a backend.
 */
function WorkspaceGuard({ children }) {
  const { isAuthenticated } = useSession();

  useEffect(() => {
    if (!isAuthenticated && USE_MOCK) {
      ensureMockSession();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    if (USE_MOCK) {
      return null;
    }
    return <Navigate to="/login" replace />;
  }

  return children;
}

/**
 * Exported workspace route definitions for easy merging into any parent <Routes>.
 */
export function getWorkspaceRoutes() {
  return (
    <>
      <Route path="/expired" element={<ExpiredPage />} />

      <Route
        element={
          <WorkspaceGuard>
            <DashboardLayout />
          </WorkspaceGuard>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/links/new" element={<ShortenLinkPage />} />
        <Route path="/links" element={<MyLinksPage />} />
        <Route path="/links/:id" element={<LinkDetailsPage />} />
        <Route path="/qr" element={<QrStudioPage />} />
      </Route>

      {/* Legacy /app redirect */}
      <Route path="/app/*" element={<Navigate to="/dashboard" replace />} />
    </>
  );
}

/**
 * Fallback 404 route to place last inside <Routes>.
 */
export const notFoundRoute = <Route path="*" element={<NotFoundPage />} />;
