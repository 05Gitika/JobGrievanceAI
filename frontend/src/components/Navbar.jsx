import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">JobGrievanceAI</Link>

            <div className="navbar-links">
                {!user && (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}

                {user?.role === "employee" && (
                    <>
                        <Link to="/submit">Submit Grievance</Link>
                        <Link to="/grievances">My Grievances</Link>
                    </>
                )}

                {user?.role === "hr" && (
                    <Link to="/grievances">All Grievances</Link>
                )}

                {user && (
                    <>
                        <span className="navbar-user">
                            {user.name}
                            <span className={`role-badge role-${user.role}`}>
                                {user.role === "hr" ? "HR" : "Employee"}
                            </span>
                        </span>
                        <button className="navbar-logout" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
}