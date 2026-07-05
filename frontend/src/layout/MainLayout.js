import React from "react";
import { Layout } from "antd";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const { Content } = Layout;

export default function MainLayout() {

    return (

        <Layout
            style={{
                minHeight: "100vh"
            }}
        >

            <Sidebar />

            <Layout>

                <Navbar />

                <Content
                    style={{
                        margin: "20px",
                        padding: "20px",
                        background: "#ffffff",
                        borderRadius: "8px"
                    }}
                >

                    <Outlet />

                </Content>

            </Layout>

        </Layout>

    );

}