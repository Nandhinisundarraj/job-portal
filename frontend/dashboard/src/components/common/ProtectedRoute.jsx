
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function ProtectedRoute() {
  const { user, token, loading } = useAuth();

  // Wait until authentication is verified
  if (loading) {
    return <p>Checking login...</p>;
  }

  // Redirect if user or token is missing
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // Check JWT expiration
  try {
    const payload = JSON.parse(
      atob(
        token.split(".")[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    );

    if (!payload.exp || payload.exp * 1000 <= Date.now()) {
      return <Navigate to="/login" replace />;
    }
  } catch {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated users
  return <Outlet />;
}

export default ProtectedRoute;
