import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Usage:
//   <ProtectedRoute>...</ProtectedRoute>                    any logged-in user
//   <ProtectedRoute roles={["hr"]}>...</ProtectedRoute>     only HR
export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <p className="center-text">Loading...</p>;
    }

    // Not logged in -> go to login, remember where they wanted to go
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // Logged in but wrong role
    if (roles && !roles.includes(user.role)) {
        return (
            <div className="center-text">
                <h2>Access denied</h2>
                <p>Your account ({user.role}) does not have permission to view this page.</p>
            </div>
        );
    }

    return children;
}