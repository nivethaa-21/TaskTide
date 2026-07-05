import React from "react";
import { Layout, Button, Space } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";

const { Header } = Layout;

export default function Navbar() {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {

        dispatch(logout());

        navigate("/");

    };

    return (

        <Header
            style={{
                background: "#ffffff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 20px"
            }}
        >

            <h2 style={{ margin: 0 }}>
                TaskTide Project Management
            </h2>

            <Space>

                <Button
                    danger
                    icon={<LogoutOutlined />}
                    onClick={handleLogout}
                >
                    Logout
                </Button>

            </Space>

        </Header>

    );

}