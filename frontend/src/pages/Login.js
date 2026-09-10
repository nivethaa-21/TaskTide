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
                throw new Error("Authentication token was not received.");
            }

            if (!user) {
                throw new Error("User details were not received.");
            }

            /*
             * Store authentication token
             */
            localStorage.setItem("token", token);

            /*
             * Store complete logged-in user details.
             *
             * This allows Navbar and Dashboard to access:
             * - id
             * - username
             * - fullName
             * - email
             * - role
             */
            localStorage.setItem("user", JSON.stringify(user));

            /*
             * Remember Me
             */
            if (rememberMe) {
                localStorage.setItem("rememberMe", "true");
            } else {
                localStorage.removeItem("rememberMe");
            }

            /*
             * Update Redux authentication state.
             *
             * Keeping this structure preserves the existing
             * frontend authentication/test behaviour.
             */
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

            {/* LOGIN BACKGROUND */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />

            {/* LOGIN PANEL */}
            <div className="tasktide-login-panel">

                <div className="tasktide-login-card">

                    {/* CARD BRAND */}

                    <div className="tasktide-card-brand">

                        <div className="tasktide-card-logo">
                            T
                        </div>

                        <div>
                            <div className="tasktide-card-title">
                                Task<span>Tide</span>
                            </div>

                            <div className="tasktide-card-subtitle">
                                Agile Workflow Orchestrator
                            </div>
                        </div>

                    </div>


                    {/* HEADING */}

                    <h1 className="tasktide-card-heading">
                        Welcome Back
                    </h1>

                    <p className="tasktide-card-description">
                        Sign in to continue to your workspace
                    </p>


                    {/* LOGIN FORM */}

                    <form onSubmit={handleLogin}>

                        {/* EMAIL */}

                        <div className="tasktide-form-group">

                            <label>
                                Username or Email
                            </label>

                            <div className="tasktide-field">

                                <UserOutlined />

                                <input
                                    type="text"
                                    aria-label="Username or Email"
                                    placeholder="Username or Email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    autoComplete="username"
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div className="tasktide-form-group">

                            <label>
                                Password
                            </label>

                            <div className="tasktide-field">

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
                                    autoComplete="current-password"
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