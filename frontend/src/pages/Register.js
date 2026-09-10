import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    MailOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined
} from "@ant-design/icons";

import api from "../services/api";

import "../styles/Auth.css";

export default function Register() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {

        e.preventDefault();

        if (
            !username.trim() ||
            !fullName.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            alert("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post("/users", {
                username: username.trim(),
                fullName: fullName.trim(),
                email: email.trim(),
                password: password,
                role: "MEMBER"
            });

            console.log("Registration response:", response.data);

            alert("Account created successfully!");

            navigate("/login");

        } catch (error) {

            console.error("Registration error:", error);

            if (error?.response?.status === 403) {

                alert(
                    "Registration is currently restricted. Please contact the administrator."
                );

            } else if (error?.response?.data?.message) {

                alert(error.response.data.message);

            } else {

                alert(
                    "Registration failed. Please check the details and try again."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="tasktide-auth-page">

            {/* CLEAN BACKGROUND */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />

            {/* REGISTER PANEL */}
            <div className="tasktide-login-panel tasktide-register-panel">

                <form
                    className="tasktide-real-login tasktide-real-register"
                    onSubmit={handleRegister}
                >

                    {/* FULL NAME */}
                    <div className="tasktide-field register-field register-name">

                        <UserOutlined />

                        <input
                            type="text"
                            aria-label="Full Name"
                            placeholder="Full Name"
                            value={fullName}
                            onChange={(e) =>
                                setFullName(e.target.value)
                            }
                            autoComplete="name"
                        />

                    </div>


                    {/* USERNAME */}
                    <div className="tasktide-field register-field register-username">

                        <UserOutlined />

                        <input
                            type="text"
                            aria-label="Username"
                            placeholder="Username"
                            value={username}
                            onChange={(e) =>
                                setUsername(e.target.value)
                            }
                            autoComplete="username"
                        />

                    </div>


                    {/* EMAIL */}
                    <div className="tasktide-field register-field register-email">

                        <MailOutlined />

                        <input
                            type="email"
                            aria-label="Email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            autoComplete="email"
                        />

                    </div>


                    {/* PASSWORD */}
                    <div className="tasktide-field register-field register-password">

                        <LockOutlined />

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            aria-label="Password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            autoComplete="new-password"
                        />

                        <button
                            type="button"
                            className="tasktide-eye"
                            onClick={() =>
                                setShowPassword(
                                    (value) => !value
                                )
                            }
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                        >
                            {showPassword ? (
                                <EyeInvisibleOutlined />
                            ) : (
                                <EyeOutlined />
                            )}
                        </button>

                    </div>


                    {/* REGISTER BUTTON */}
                    <button
                        type="submit"
                        className="tasktide-login-button tasktide-register-button"
                        disabled={loading}
                    >

                        <span>
                            {loading
                                ? "Creating account..."
                                : "Create Account"}
                        </span>

                        {!loading && (
                            <ArrowRightOutlined />
                        )}

                    </button>


                    {/* LOGIN LINK */}
                    <div className="tasktide-register register-login-link">

                        <span>
                            Already have an account?
                        </span>

                        <Link to="/login">
                            Login
                        </Link>

                    </div>

                </form>

            </div>

        </div>
    );
}