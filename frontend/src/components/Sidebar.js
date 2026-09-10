import React from "react";
import {
    DashboardOutlined,
    ProjectOutlined,
    TeamOutlined,
    BarChartOutlined,
    SafetyOutlined,
    SettingOutlined
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

export default function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    /* =====================================================
       CURRENT USER
       ===================================================== */

    let currentUser = null;

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            currentUser = JSON.parse(storedUser);
        }
    } catch (error) {
        currentUser = null;
    }

    const role = String(currentUser?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();


    /* =====================================================
       ROLE-BASED NAVIGATION
       ===================================================== */

    const adminItems = [
        {
            label: "Dashboard",
            icon: <DashboardOutlined />,
            path: "/dashboard"
        },
        {
            label: "Projects",
            icon: <ProjectOutlined />,
            path: "/projects"
        },
        {
            label: "Teams",
            icon: <TeamOutlined />,
            path: "/teams"
        },
        {
            label: "Reports",
            icon: <BarChartOutlined />,
            path: "/reports"
        },
        {
            label: "Administration",
            icon: <SafetyOutlined />,
            path: "/admin"
        }
    ];

    const managerItems = [
        {
            label: "Dashboard",
            icon: <DashboardOutlined />,
            path: "/dashboard"
        },
        {
            label: "Projects",
            icon: <ProjectOutlined />,
            path: "/projects"
        },
        {
            label: "Reports",
            icon: <BarChartOutlined />,
            path: "/reports"
        }
    ];

    const memberItems = [
        {
            label: "Dashboard",
            icon: <DashboardOutlined />,
            path: "/dashboard"
        },
        {
            label: "Projects",
            icon: <ProjectOutlined />,
            path: "/projects"
        }
    ];


    let navigationItems = memberItems;

    if (role === "ADMIN") {
        navigationItems = adminItems;
    } else if (role === "MANAGER") {
        navigationItems = managerItems;
    }


    /* =====================================================
       ACTIVE STATE
       ===================================================== */

    const isActive = (path) => {

        if (path === "/dashboard") {
            return location.pathname === "/dashboard";
        }

        return location.pathname.startsWith(path);
    };


    /* =====================================================
       NAVIGATION
       ===================================================== */

    const handleNavigation = (path) => {
        navigate(path);
    };


    /* =====================================================
       RENDER
       ===================================================== */

    return (

        <aside className="tasktide-rail">

            {/* =================================================
               LOGO
               ================================================= */}

            <div className="tasktide-rail-top">

                <button
                    className="tasktide-rail-logo"
                    onClick={() => navigate("/dashboard")}
                    title="TaskTide"
                    aria-label="TaskTide home"
                >
                    T
                </button>

            </div>


            {/* =================================================
               NAVIGATION
               ================================================= */}

            <nav className="tasktide-rail-navigation">

                {navigationItems.map((item) => (

                    <button
                        key={item.path}
                        className={`tasktide-rail-item ${
                            isActive(item.path) ? "active" : ""
                        }`}
                        onClick={() =>
                            handleNavigation(item.path)
                        }
                        title={item.label}
                        aria-label={item.label}
                    >

                        <span className="tasktide-rail-icon">
                            {item.icon}
                        </span>

                        <span className="tasktide-rail-tooltip">
                            {item.label}
                        </span>

                    </button>

                ))}

            </nav>


            {/* =================================================
               BOTTOM SETTINGS
               ================================================= */}

            <div className="tasktide-rail-bottom">

                <button
                    className={`tasktide-rail-item ${
                        location.pathname === "/settings"
                            ? "active"
                            : ""
                    }`}
                    onClick={() => {
                        // Settings page is not part of the
                        // current route structure.
                    }}
                    title="Workspace settings"
                    aria-label="Workspace settings"
                >

                    <span className="tasktide-rail-icon">
                        <SettingOutlined />
                    </span>

                    <span className="tasktide-rail-tooltip">
                        Workspace settings
                    </span>

                </button>

            </div>

        </aside>
    );
}