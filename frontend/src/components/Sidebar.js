import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    DashboardOutlined,
    ProjectOutlined,
    TeamOutlined,
    BarChartOutlined,
    SafetyOutlined,
    SettingOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";

import "../styles/Layout.css";

export default function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    /* =====================================================
       GET LOGGED-IN USER
       ===================================================== */

    const storedUser = localStorage.getItem("user");

    let currentUser = null;

    try {
        currentUser = storedUser
            ? JSON.parse(storedUser)
            : null;
    } catch (error) {
        currentUser = null;
    }

    const role = String(
        currentUser?.role || "MEMBER"
    )
        .replace("ROLE_", "")
        .toUpperCase();


    /* =====================================================
       ROLE BASED MENU
       ===================================================== */

    const menuItems = [

        {
            label: "Dashboard",
            path: "/dashboard",
            icon: <DashboardOutlined />,
            roles: ["ADMIN", "MANAGER", "MEMBER"]
        },

        {
            label: "Projects",
            path: "/projects",
            icon: <ProjectOutlined />,
            roles: ["ADMIN", "MANAGER", "MEMBER"]
        },

        {
            label: "Sprint Board",
            path: "/board",
            icon: <ThunderboltOutlined />,
            roles: ["MANAGER", "MEMBER"]
        },

        {
            label: "Teams",
            path: "/teams",
            icon: <TeamOutlined />,
            roles: ["ADMIN", "MANAGER"]
        },

        {
            label: "Reports",
            path: "/reports",
            icon: <BarChartOutlined />,
            roles: ["ADMIN", "MANAGER"]
        },

        {
            label: "Administration",
            path: "/admin",
            icon: <SafetyOutlined />,
            roles: ["ADMIN"]
        }

    ];


    const visibleItems = menuItems.filter(
        item => item.roles.includes(role)
    );


    /* =====================================================
       ACTIVE MENU
       ===================================================== */

    const isActive = (path) => {

        if (path === "/dashboard") {
            return location.pathname === "/dashboard";
        }

        if (path === "/board") {
            return location.pathname.startsWith("/board");
        }

        return location.pathname.startsWith(path);
    };


    /* =====================================================
       NAVIGATION
       ===================================================== */

    const handleNavigation = (path) => {

        /*
         * /board needs a project id.
         * Therefore the sidebar only navigates to the
         * project page from here. The actual board is opened
         * from a selected project.
         */

        if (path === "/board") {
            navigate("/projects");
            return;
        }

        navigate(path);
    };


    /* =====================================================
       RENDER
       ===================================================== */

    return (

        <aside className="workspace-sidebar">

            <div className="sidebar-menu">

                {visibleItems.map(item => (

                    <button
                        key={item.label}
                        type="button"
                        className={
                            `sidebar-item ${
                                isActive(item.path)
                                    ? "active"
                                    : ""
                            }`
                        }
                        onClick={() =>
                            handleNavigation(item.path)
                        }
                        title={item.label}
                    >

                        <span className="sidebar-icon">
                            {item.icon}
                        </span>

                        <span className="sidebar-label">
                            {item.label}
                        </span>

                    </button>

                ))}

            </div>


            {/* =================================================
               ROLE INDICATOR
               ================================================= */}

            <div className="sidebar-bottom">

                <div
                    className="sidebar-settings"
                    title={`${role} workspace`}
                >

                    {role === "ADMIN" ? (
                        <SafetyOutlined />
                    ) : role === "MANAGER" ? (
                        <TeamOutlined />
                    ) : (
                        <SettingOutlined />
                    )}

                </div>

            </div>

        </aside>
    );
}