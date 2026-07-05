import React from "react";
import { Layout, Menu } from "antd";
import {
  DashboardOutlined,
  ProjectOutlined,
  FundProjectionScreenOutlined,
  TeamOutlined,
  FileTextOutlined,
  SettingOutlined
} from "@ant-design/icons";
import { Link, Outlet, useLocation } from "react-router-dom";

const { Header, Sider, Content } = Layout;

export default function MainLayout() {

  const location = useLocation();

  return (
    <Layout style={{ minHeight: "100vh" }}>

      <Sider>

        <div
          style={{
            color: "white",
            textAlign: "center",
            padding: "20px",
            fontSize: "22px",
            fontWeight: "bold"
          }}
        >
          TaskTide
        </div>

        <Menu
          theme="dark"
          mode="inline"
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
              key: "/reports",
              icon: <FundProjectionScreenOutlined />,
              label: <Link to="/reports">Reports</Link>
            },
            {
              key: "/teams",
              icon: <TeamOutlined />,
              label: <Link to="/teams">Teams</Link>
            },
            {
              key: "/admin",
              icon: <SettingOutlined />,
              label: <Link to="/admin">Admin</Link>
            }
          ]}
        />

      </Sider>

      <Layout>

        <Header
          style={{
            background: "#fff",
            fontSize: "20px",
            fontWeight: "bold"
          }}
        >
          TaskTide Project Management System
        </Header>

        <Content
          style={{
            margin: "20px"
          }}
        >
          <Outlet />
        </Content>

      </Layout>

    </Layout>
  );
}