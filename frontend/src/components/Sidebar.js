import React from "react";

import {
    AppstoreOutlined,
    ProjectOutlined,
    TeamOutlined,
    BarChartOutlined,
    SafetyOutlined,
    SettingOutlined
} from "@ant-design/icons";

import { useLocation, useNavigate } from "react-router-dom";


export default function Sidebar() {

    const location = useLocation();
    const navigate = useNavigate();


    const navigationItems = [

        {
            key: "/dashboard",
            label: "Dashboard",
            icon: <AppstoreOutlined />
        },

        {
            key: "/projects",
            label: "Projects",
            icon: <ProjectOutlined />
        },

        {
            key: "/teams",
            label: "Teams",
            icon: <TeamOutlined />
        },

        {
            key: "/reports",
            label: "Reports",
            icon: <BarChartOutlined />
        },

        {
            key: "/admin",
            label: "Administration",
            icon: <SafetyOutlined />
        }

    ];


    const isActive = (path) => {

        if (path === "/dashboard") {
            return location.pathname === "/dashboard";
        }

        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        );

    };


    return (

        <aside className="tasktide-rail">


            {/* =================================================
               TOP LOGO
               ================================================= */}

            <div className="tasktide-rail-top">

                <button
                    className="tasktide-rail-logo"
                    onClick={() => navigate("/dashboard")}
                    title="TaskTide"
                >
                    T
                </button>

            </div>


            {/* =================================================
               MAIN NAVIGATION
               ================================================= */}

            <nav className="tasktide-rail-navigation">

                {navigationItems.map((item) => (

                    <button
                        key={item.key}
                        className={
                            `tasktide-rail-item ${
                                isActive(item.key)
                                    ? "active"
                                    : ""
                            }`
                        }
                        onClick={() =>
                            navigate(item.key)
                        }
                        title={item.label}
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
               BOTTOM
               ================================================= */}

            <div className="tasktide-rail-bottom">

                <button
                    className="tasktide-rail-item"
                    title="Workspace settings"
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