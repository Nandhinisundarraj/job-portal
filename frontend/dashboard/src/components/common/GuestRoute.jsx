
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function GuestRoute() {
  const { user, token, loading } = useAuth();

  // Wait until authentication verification finishes
  if (loading) {
    return <p>Checking authentication...</p>;
  }

  // If already logged in, redirect to the correct dashboard
  if (user && token) {
    if (user.role === "CANDIDATE") {
      return (
        <Navigate to="/candidate" replace />
      );
    }

    if (user.role === "EMPLOYER") {
      return (
        <Navigate to="/employer" replace />
      );
    }
  }

  // Allow unauthenticated users to access guest pages
  return <Outlet />;
}

export default GuestRoute;
