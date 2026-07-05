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

        <Sider>

            <div
                style={{
                    color: "#fff",
                    textAlign: "center",
                    padding: "18px",
                    fontSize: "22px",
                    fontWeight: "bold"
                }}
            >
                TaskTide
            </div>

            <Menu
                mode="inline"
                theme="dark"
                selectedKeys={[location.pathname]}
                items={[
                    {
                        key: "/dashboard",
                        icon: <DashboardOutlined />,
                        label: <Link to="/dashboard">Dashboard</Link>
                    },
                    {
                        key: "/projects",
                        icon: <ProjectOutlined />,
                        label: <Link to="/projects">Projects</Link>
                    },
                    {
                        key: "/teams",
                        icon: <TeamOutlined />,
                        label: <Link to="/teams">Teams</Link>
                    },
                    {
                        key: "/reports",
                        icon: <BarChartOutlined />,
                        label: <Link to="/reports">Reports</Link>
                    },
                    {
                        key: "/admin",
                        icon: <SettingOutlined />,
                        label: <Link to="/admin">Admin</Link>
                    }
                ]}
            />

        </Sider>

    );

}