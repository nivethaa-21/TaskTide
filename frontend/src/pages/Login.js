import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined,
    UserAddOutlined
} from "@ant-design/icons";

import api from "../services/api";
import { login } from "../store/authSlice";

import "../styles/Auth.css";

export default function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!email.trim() || !password.trim()) {
            alert("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: email.trim(),
                password
            });

            const token = response.data?.token;
            const user = response.data?.user;

            if (!token) {
                throw new Error("Authentication token was not received.");
            }

            localStorage.setItem("token", token);

            if (rememberMe) {
                localStorage.setItem("rememberMe", "true");
            } else {
                localStorage.removeItem("rememberMe");
            }

            dispatch(
                login.fulfilled(
                    {
                        user,
                        token
                    },
                    "",
                    {
                        email,
                        password
                    }
                )
            );

            alert("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            console.error("Login error:", error);

            alert(
                error?.response?.data?.message ||
                "Invalid Email or Password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tasktide-auth-page">

            {/* =================================================
                BACKGROUND IMAGE
                Image must be inside /public
            ================================================= */}

            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />

            {/* =================================================
                REAL LOGIN FORM
            ================================================= */}

            <div className="tasktide-login-overlay">

                <form
                    className="tasktide-real-login"
                    onSubmit={handleLogin}
                >

                    {/* EMAIL */}

                    <div className="tasktide-input-wrap">

                        <UserOutlined className="tasktide-input-icon" />

                        <input
                            type="text"
                            aria-label="Username or Email"
                            placeholder="Username or Email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            autoComplete="username"
                        />

                    </div>


                    {/* PASSWORD */}

                    <div className="tasktide-input-wrap">

                        <LockOutlined className="tasktide-input-icon" />

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            aria-label="Password"
                            placeholder="Password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            autoComplete="current-password"
                        />

                        <button
                            type="button"
                            className="tasktide-eye-button"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(
                                    (previous) => !previous
                                )
                            }
                        >
                            {showPassword ? (
                                <EyeInvisibleOutlined />
                            ) : (
                                <EyeOutlined />
                            )}
                        </button>

                    </div>


                    {/* OPTIONS */}

                    <div className="tasktide-login-options">

                        <label className="tasktide-remember">

                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(event) =>
                                    setRememberMe(
                                        event.target.checked
                                    )
                                }
                            />

                            <span>Remember me</span>

                        </label>

                        <button
                            type="button"
                            className="tasktide-forgot"
                            onClick={() =>
                                alert(
                                    "Password reset is not available yet."
                                )
                            }
                        >
                            Forgot password?
                        </button>

                    </div>


                    {/* LOGIN BUTTON */}

                    <button
                        type="submit"
                        className="tasktide-login-button"
                        disabled={loading}
                    >

                        <span>
                            {loading
                                ? "Signing in..."
                                : "Login"}
                        </span>

                        {!loading && (
                            <ArrowRightOutlined />
                        )}

                    </button>


                    {/* DIVIDER */}

                    <div className="tasktide-divider">

                        <span />

                        <b>OR</b>

                        <span />

                    </div>


                    {/* CREATE ACCOUNT */}

                    <Link
                        to="/register"
                        className="tasktide-create-account"
                    >
                        <UserAddOutlined />
                        <span>Create an account</span>
                    </Link>


                    {/* REGISTER */}

                    <p className="tasktide-register-text">

                        Don't have an account?

                        <Link to="/register">
                            Register
                        </Link>

                    </p>

                </form>

            </div>

        </div>
    );
}