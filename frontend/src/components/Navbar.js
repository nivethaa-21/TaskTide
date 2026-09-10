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
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            storedUser = JSON.parse(savedUser);
        }
    } catch (error) {
        console.error("Unable to read user:", error);
    }

    const user = reduxUser || storedUser || {};

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    /*
     * Administrator must always appear as "Admin".
     * We intentionally do NOT display admin_role.
     */
    let displayName = "User";

    if (role === "ADMIN") {
        displayName = "Admin";
    } else if (user?.fullName?.trim()) {
        displayName = user.fullName.trim();
    } else if (user?.username?.trim()) {
        displayName = user.username.trim();
    }

    const roleLabel =
        role === "ADMIN"
            ? "Administrator"
            : role === "MANAGER"
            ? "Manager"
            : "Member";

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
                        A
                    </div>

                    <div className="tasktide-user-copy">
                        <strong>{displayName}</strong>
                        <span>{roleLabel}</span>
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