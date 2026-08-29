import React, { useState } from "react";
import { Card, Typography, Form, Input, Button, Select, message } from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title } = Typography;

export default function Register() {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const handleRegister = async (values) => {

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:8081/api/users",
                {
                    username: values.username,
                    password: values.password,
                    fullName: values.fullName,
                    email: values.email,
                    role: values.role
                }
            );

            console.log("Registration successful:", response.data);

            message.success("Registration successful!");

            navigate("/login");

        } catch (error) {

            console.error(error);

            if (error.response) {
                message.error(
                    error.response.data?.message ||
                    "Registration failed"
                );
            } else {
                message.error("Unable to connect to backend");
            }

        } finally {
            setLoading(false);
        }
    };

    return (

        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
            }}
        >

            <Card
                style={{
                    width: 420
                }}
            >

                <Title level={3}>
                    Register
                </Title>

                <Form
                    layout="vertical"
                    onFinish={handleRegister}
                >

                    <Form.Item
                        label="Username"
                        name="username"
                        rules={[
                            {
                                required: true,
                                message: "Please enter username"
                            }
                        ]}
                    >
                        <Input placeholder="Enter username" />
                    </Form.Item>


                    <Form.Item
                        label="Full Name"
                        name="fullName"
                        rules={[
                            {
                                required: true,
                                message: "Please enter full name"
                            }
                        ]}
                    >
                        <Input placeholder="Enter full name" />
                    </Form.Item>


                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            {
                                required: true,
                                message: "Please enter email"
                            },
                            {
                                type: "email",
                                message: "Enter a valid email"
                            }
                        ]}
                    >
                        <Input placeholder="Enter email" />
                    </Form.Item>


                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: "Please enter password"
                            }
                        ]}
                    >
                        <Input.Password placeholder="Enter password" />
                    </Form.Item>


                    <Form.Item
                        label="Role"
                        name="role"
                        initialValue="MEMBER"
                        rules={[
                            {
                                required: true,
                                message: "Please select role"
                            }
                        ]}
                    >
                        <Select>
                            <Select.Option value="MEMBER">
                                Member
                            </Select.Option>

                            <Select.Option value="MANAGER">
                                Manager
                            </Select.Option>

                            <Select.Option value="ADMIN">
                                Admin
                            </Select.Option>
                        </Select>
                    </Form.Item>


                    <Form.Item>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            block
                        >
                            Register
                        </Button>

                    </Form.Item>


                    <Button
                        type="link"
                        block
                        onClick={() => navigate("/login")}
                    >
                        Already have an account? Login
                    </Button>

                </Form>

            </Card>

        </div>
    );
}