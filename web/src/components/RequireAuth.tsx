import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/authContext';
import { CompleteSignup } from '../pages/CompleteSignup';

/**
 * Compulsory account gate (mobile app only — the website stays open).
 * - No Google session → /sign-in.
 * - Session without a profile for its Google `sub` → onboarding, always at `/`.
 * - Otherwise → the app.
 */
export function RequireAuth() {
  const { session, profile } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/sign-in" replace />;
  }
  if (!profile) {
    // Onboarding lives at "/" only — a deep-linked route never keeps never-onboarded
    // users at e.g. /profile; completing signup lands on Home.
    if (location.pathname !== '/') {
      return <Navigate to="/" replace />;
    }
    return <CompleteSignup />;
  }
  return <Outlet />;
}
