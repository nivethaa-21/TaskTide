import React from "react";
import { Layout, Menu } from "antd";
import {
    DashboardOutlined,
    ProjectOutlined,
    TeamOutlined,
    BarChartOutlined,
    SettingOutlined
} from "@ant-design/icons";
import { Link, useLocation } from "react-router-dom";

const { Sider } = Layout;

export default function Sidebar() {

    const location = useLocation();

    return (
        <Sider
            className="tasktide-sidebar"
            width={220}
            theme="light"
        >
            <div className="sidebar-brand">

                <div className="sidebar-logo">
                    T
                </div>

                <div className="sidebar-brand-text">
                    <strong>TaskTide</strong>
                    <span>WORKSPACE</span>
                </div>

            </div>

            <div className="sidebar-section-title">
                WORKSPACE
            </div>

            <Menu
                mode="inline"
                selectedKeys={[location.pathname]}
                className="tasktide-menu"
                items={[
                    {
                        key: "/dashboard",
                        icon: <DashboardOutlined />,
                        label: (
                            <Link to="/dashboard">
                                Dashboard
                            </Link>
                        )
                    },
                    {
                        key: "/projects",
                        icon: <ProjectOutlined />,
                        label: (
                            <Link to="/projects">
                                Projects
                            </Link>
                        )
                    },
                    {
                        key: "/teams",
                        icon: <TeamOutlined />,
                        label: (
                            <Link to="/teams">
                                Teams
                            </Link>
                        )
                    },
                    {
                        key: "/reports",
                        icon: <BarChartOutlined />,
                        label: (
                            <Link to="/reports">
                                Reports
                            </Link>
                        )
                    },
                    {
                        key: "/admin",
                        icon: <SettingOutlined />,
                        label: (
                            <Link to="/admin">
                                Admin
                            </Link>
                        )
                    }
                ]}
            />

            <div className="sidebar-bottom">
                <span>TEAM WORKSPACE</span>
                <strong>Stay focused.</strong>
                <p>Plan, build and deliver together.</p>
            </div>

        </Sider>
    );
}