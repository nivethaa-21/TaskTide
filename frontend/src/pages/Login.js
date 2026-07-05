import React, { useState } from "react";
import { Card, Form, Input, Button, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../store/authSlice";

const { Title } = Typography;

export default function Login() {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {

        try {

            setLoading(true);

            const response = await api.post("/auth/login", values);

            dispatch(loginSuccess(response.data));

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
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#f5f5f5"
            }}
        >

            <Card
                title={<Title level={3}>TaskTide Login</Title>}
                style={{
                    width: 420
                }}
            >

                <Form
                    layout="vertical"
                    onFinish={onFinish}
                >

                    <Form.Item
                        label="Username"
                        name="username"
                        rules={[
                            {
                                required: true,
                                message: "Enter Username"
                            }
                        ]}
                    >

                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Username"
                        />

                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: "Enter Password"
                            }
                        ]}
                    >

                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Password"
                        />

                    </Form.Item>

                    <Button
                        htmlType="submit"
                        type="primary"
                        block
                        loading={loading}
                    >
                        Login
                    </Button>

                </Form>

                <br />

                <Link to="/register">
                    Don't have an account? Register
                </Link>

            </Card>

        </div>

    );

}