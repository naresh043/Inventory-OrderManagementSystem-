import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { FullPageLoader } from "../common/GlobalLoader";

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoader message="Verifying session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/access-denied" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default PrivateRoute;
