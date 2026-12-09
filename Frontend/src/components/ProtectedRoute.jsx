import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { canAccess } from "../config/access";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (!user) return <Navigate to="/login" replace />;

  // Temporary password: only allow Settings until it is changed
  if (user.mustChangePassword && pathname !== "/settings") {
    return <Navigate to="/settings" replace />;
  }

  // Role check on the first part of the path, e.g. /patients/123 -> /patients
  const base = "/" + pathname.split("/")[1];
  if (!canAccess(user.role, base)) return <Navigate to="/dashboard" replace />;

  return children || <Outlet />;
}