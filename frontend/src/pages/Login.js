import React, { useState } from "react";
import { Card, Form, Input, Button, Typography, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import api from "../services/api";
import { login } from "../store/authSlice";

const { Title } = Typography;

export default function Login() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        try {
            setLoading(true);

            const response = await api.post("/auth/login", values);

            dispatch(
                login.fulfilled({
                    user: response.data.user,
                    token: response.data.token,
                })
            );

            localStorage.setItem("token", response.data.token);

            message.success("Login Successful");

            navigate("/dashboard");
        } catch (error) {
            message.error("Invalid Username or Password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "100vh",
                background: "#f5f5f5",
            }}
        >
            <Card style={{ width: 400 }}>
                <Title level={2} style={{ textAlign: "center" }}>
                    Login
                </Title>

                <Form layout="vertical" onFinish={onFinish}>
                    <Form.Item
                        label="Email"
                        name="username"
                        rules={[
                            {
                                required: true,
                                message: "Please enter email",
                            },
                        ]}
                    >
                        <Input placeholder="Email" />
                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: "Please enter password",
                            },
                        ]}
                    >
                        <Input.Password placeholder="Password" />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        block
                        loading={loading}
                    >
                        Login
                    </Button>
                </Form>

                <div
                    style={{
                        marginTop: 20,
                        textAlign: "center",
                    }}
                >
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </div>
            </Card>
        </div>
    );
}