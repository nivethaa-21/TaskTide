import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined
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

    const handleLogin = async (e) => {

        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            alert("Please enter your email and password.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post("/auth/login", {
                email: email.trim(),
                password: password
            });

            const token = response.data?.token;
            const user = response.data?.user;

            if (!token) {
                throw new Error(
                    "Authentication token was not received."
                );
            }

            localStorage.setItem("token", token);

            if (rememberMe) {
                localStorage.setItem(
                    "rememberMe",
                    "true"
                );
            } else {
                localStorage.removeItem(
                    "rememberMe"
                );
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

            {/* BACKGROUND IMAGE ONLY */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />


            {/* =================================================
                REACT LOGIN CONTAINER
               ================================================= */}

            <div className="tasktide-login-panel">

                <div className="tasktide-login-card">

                    {/* HEADER */}

                    <div className="tasktide-login-header">

                        <div className="tasktide-login-mini-logo">
                            T
                        </div>

                        <div>

                            <h1>
                                Welcome back
                            </h1>

                            <p>
                                Sign in to continue to TaskTide
                            </p>

                        </div>

                    </div>


                    {/* FORM */}

                    <form
                        className="tasktide-real-login"
                        onSubmit={handleLogin}
                    >

                        {/* EMAIL */}

                        <div className="tasktide-form-group">

                            <label htmlFor="login-email">
                                Username or Email
                            </label>

                            <div className="tasktide-field">

                                <UserOutlined />

                                <input
                                    id="login-email"
                                    type="text"
                                    aria-label="Username or Email"
                                    placeholder="Enter your username or email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="username"
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div className="tasktide-form-group">

                            <label htmlFor="login-password">
                                Password
                            </label>

                            <div className="tasktide-field">

                                <LockOutlined />

                                <input
                                    id="login-password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    aria-label="Password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="current-password"
                                />

                                <button
                                    type="button"
                                    className="tasktide-eye"
                                    onClick={() =>
                                        setShowPassword(
                                            (value) =>
                                                !value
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

                        </div>


                        {/* OPTIONS */}

                        <div className="tasktide-options">

                            <label>

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) =>
                                        setRememberMe(
                                            e.target.checked
                                        )
                                    }
                                />

                                <span>
                                    Remember me
                                </span>

                            </label>


                            <button
                                type="button"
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


                        {/* REGISTER */}

                        <div className="tasktide-register">

                            <span>
                                Don't have an account?
                            </span>

                            <Link to="/register">
                                Register
                            </Link>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}