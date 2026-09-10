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
     * ADMIN DISPLAY
     *
     * If the logged-in user is ADMIN,
     * always display "Admin".
     *
     * This prevents "admin_role" from
     * appearing in the interface.
     */
    let displayName = "User";

    if (role === "ADMIN") {
        displayName = "Admin";
    } else if (user?.fullName?.trim()) {
        displayName = user.fullName.trim();
    } else if (user?.username?.trim()) {
        displayName = user.username.trim();
    }

    const roleName =
        role === "ADMIN"
            ? "Administrator"
            : role === "MANAGER"
            ? "Manager"
            : "Member";

    const avatarLetter =
        role === "ADMIN"
            ? "A"
            : displayName.charAt(0).toUpperCase();

    const handleLogout = () => {
        dispatch(logout());

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/");
    };

    return (
        <header className="tasktide-navbar">

            {/* BRAND */}

            <div className="tasktide-brand">

                <div className="tasktide-brand-mark">
                    T
                </div>

                <div className="tasktide-brand-copy">

                    <strong>
                        TASKTIDE
                    </strong>

                    <span>
                        AGILE WORKSPACE
                    </span>

                </div>

            </div>


            {/* BREADCRUMB */}

            <div className="tasktide-location">

                <span>
                    Workspace
                </span>

                <span>
                    /
                </span>

                <strong>
                    Dashboard
                </strong>

            </div>


            {/* USER AREA */}

            <div className="tasktide-navbar-right">

                <div className="tasktide-user">

                    <div className="tasktide-user-avatar">
                        {avatarLetter}
                    </div>

                    <div className="tasktide-user-copy">

                        <strong>
                            {displayName}
                        </strong>

                        <span>
                            {roleName}
                        </span>

                    </div>

                </div>


                {/* LOGOUT */}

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