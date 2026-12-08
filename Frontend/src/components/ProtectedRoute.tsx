import { useAuth } from "./AuthContext";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedPermissions: string[];
}

const ProtectedRoute = ({ children, allowedPermissions }: ProtectedRouteProps) => {
  const { email, hasPermission } = useAuth();
  if (!email) {
    return <Navigate to="/login" replace />;
  }

  // Check if the user has all the required permissions
  // If allowedPermissions is empty, it means no specific permissions are required,
  // so access is granted. Otherwise, we check if the user lacks any of the specified permissions.
  const userLacksRequiredPermission = allowedPermissions.some(
    (permission) => !hasPermission(permission)
  );


  if (userLacksRequiredPermission) {
    return <Navigate to="/unauthorize" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
