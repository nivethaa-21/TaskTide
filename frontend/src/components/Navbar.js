import React from "react";
import {
    SearchOutlined,
    LogoutOutlined,
    UserOutlined
} from "@ant-design/icons";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { logout } from "../store/authSlice";


export default function Navbar() {

    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();


    /* =====================================================
       PAGE NAME
       ===================================================== */

    const getPageName = () => {

        const path = location.pathname;

        if (path === "/dashboard") {
            return "Dashboard";
        }

        if (path === "/projects") {
            return "Projects";
        }

        if (path.startsWith("/board/")) {
            return "Sprint Board";
        }

        if (path.startsWith("/task/")) {
            return "Task Details";
        }

        if (path === "/reports") {
            return "Reports";
        }

        if (path === "/teams") {
            return "Teams";
        }

        if (path === "/admin") {
            return "Administration";
        }

        return "Workspace";

    };


    /* =====================================================
       LOGOUT
       ===================================================== */

    const handleLogout = () => {

        dispatch(logout());

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");

    };


    /* =====================================================
       USER
       ===================================================== */

    const storedUser =
        localStorage.getItem("user");

    let currentUser = null;

    try {

        currentUser = storedUser
            ? JSON.parse(storedUser)
            : null;

    } catch (error) {

        currentUser = null;

    }


    const displayName =
        currentUser?.fullName ||
        currentUser?.username ||
        "User";


    const initials = displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase();


    return (

        <header className="tasktide-navbar">


            {/* =================================================
               BRAND
               ================================================= */}

            <div
                className="tasktide-brand"
                onClick={() => navigate("/dashboard")}
            >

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


            {/* =================================================
               LOCATION / BREADCRUMB
               ================================================= */}

            <div className="tasktide-location">

                <span>
                    Workspace
                </span>

                <b>
                    /
                </b>

                <strong>
                    {getPageName()}
                </strong>

            </div>


            {/* =================================================
               RIGHT CONTROLS
               ================================================= */}

            <div className="tasktide-navbar-right">


                {/* Search */}

                <button
                    className="tasktide-search-button"
                    onClick={() => navigate("/projects")}
                    title="Search workspace"
                >

                    <SearchOutlined />

                    <span>
                        Search workspace
                    </span>

                    <kbd>
                        /
                    </kbd>

                </button>


                {/* User */}

                <div className="tasktide-user">

                    <div className="tasktide-user-avatar">
                        {initials || <UserOutlined />}
                    </div>

                    <div className="tasktide-user-copy">

                        <strong>
                            {displayName}
                        </strong>

                        <span>
                            {currentUser?.role
                                ? String(currentUser.role)
                                    .replace("ROLE_", "")
                                    .toLowerCase()
                                : "workspace user"}
                        </span>

                    </div>

                </div>


                {/* Logout */}

                <button
                    className="tasktide-logout"
                    onClick={handleLogout}
                    title="Logout"
                >

                    <LogoutOutlined />

                </button>

            </div>

        </header>

    );
}