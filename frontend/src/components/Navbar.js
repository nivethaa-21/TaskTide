import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/authSlice";

export default function Navbar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const reduxUser = useSelector((state) => state.auth.user);

    let storedUser = null;

    try {
        const data = localStorage.getItem("user");
        if (data) {
            storedUser = JSON.parse(data);
        }
    } catch (error) {
        console.error("Unable to read user:", error);
    }

    const user = reduxUser || storedUser || {};

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    /*
     * Display name priority:
     * 1. fullName from database
     * 2. Admin for administrator
     * 3. username
     * 4. User
     */
    const getDisplayName = () => {
        if (user?.fullName?.trim()) {
            return user.fullName.trim();
        }

        if (role === "ADMIN") {
            return "Admin";
        }

        if (user?.username?.trim()) {
            return user.username.trim();
        }

        return "User";
    };

    const displayName = getDisplayName();

    const handleLogout = () => {
        dispatch(logout());

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/");
    };

    return (
        <header className="tasktide-navbar">

            <div className="tasktide-brand">

                <div className="tasktide-brand-mark">
                    T
                </div>

                <div className="tasktide-brand-copy">
                    <strong>TASKTIDE</strong>
                    <span>AGILE WORKSPACE</span>
                </div>

            </div>

            <div className="tasktide-location">
                <span>Workspace</span>
                <span>/</span>
                <strong>Dashboard</strong>
            </div>

            <div className="tasktide-navbar-right">

                <div className="tasktide-user">

                    <div className="tasktide-user-avatar">
                        {displayName.charAt(0).toUpperCase()}
                    </div>

                    <div className="tasktide-user-copy">
                        <strong>{displayName}</strong>
                        <span>
                            {role === "ADMIN"
                                ? "Administrator"
                                : role === "MANAGER"
                                ? "Manager"
                                : "Member"}
                        </span>
                    </div>

                </div>

                <button
                    type="button"
                    className="tasktide-logout"
                    onClick={handleLogout}
                    title="Logout"
                >
                    ↪
                </button>

            </div>

        </header>
    );
}