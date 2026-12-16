
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function RoleRoute({ allowedRole }) {
  const { user, token, loading } = useAuth();

  // Wait until authentication is verified
  if (loading) {
    return <p>Checking permissions...</p>;
  }

  // Redirect if user or token is missing
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (user.role !== allowedRole) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}

export default RoleRoute;
