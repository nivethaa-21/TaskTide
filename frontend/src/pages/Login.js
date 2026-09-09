// src/pages/Login.js

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import {
    UserOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined,
    UserAddOutlined,
    FolderOutlined,
    CalendarOutlined,
    CheckSquareOutlined,
    BarChartOutlined,
    TeamOutlined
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
    const [error, setError] = useState("");

    const handleLogin = async (event) => {
        event.preventDefault();

        setError("");

        if (!email.trim() || !password.trim()) {
            setError("Please enter your email and password.");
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
        } catch (err) {
            console.error("Login error:", err);

            setError(
                err.response?.data?.message ||
                "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tasktide-auth-page">

            {/* ==================================================
                LEFT CREATIVE WORKFLOW AREA
            ================================================== */}

            <section className="tasktide-visual">

                <div className="visual-glow visual-glow-one" />
                <div className="visual-glow visual-glow-two" />

                {/* BRAND */}

                <div className="visual-brand">

                    <div className="brand-wave">
                        <span />
                        <span />
                        <span />
                    </div>

                    <div>
                        <div className="brand-name">
                            Task<span>Tide</span>
                        </div>

                        <div className="brand-tagline">
                            Agile Workflow Orchestrator
                        </div>
                    </div>

                </div>


                {/* HERO MESSAGE */}

                <div className="visual-message">

                    <span className="visual-kicker">
                        SMARTER WORKFLOW
                    </span>

                    <h2>
                        Your workflow
                        <br />
                        deserves a
                        <br />
                        <span>better tomorrow.</span>
                    </h2>

                    <div className="visual-line" />

                    <p>
                        Plan with clarity.
                        <br />
                        Execute with confidence.
                    </p>

                </div>


                {/* ==================================================
                    ABSTRACT JOURNEY
                ================================================== */}

                <div className="journey-scene">

                    <div className="sun" />

                    <div className="mountain mountain-back" />
                    <div className="mountain mountain-front" />

                    <div className="journey-ring" />

                    <div className="journey-road road-one" />
                    <div className="journey-road road-two" />

                    <div className="journey-person">
                        <div className="person-head" />
                        <div className="person-body" />
                        <div className="person-leg left" />
                        <div className="person-leg right" />
                    </div>

                </div>


                {/* ==================================================
                    FLOATING WORKFLOW CARDS
                ================================================== */}

                <div className="workflow-card workflow-projects">
                    <div className="workflow-icon">
                        <FolderOutlined />
                    </div>

                    <div>
                        <strong>Projects</strong>
                        <span>Plan & Organize</span>
                    </div>

                    <ArrowRightOutlined className="workflow-arrow" />
                </div>


                <div className="workflow-card workflow-sprints">
                    <div className="workflow-icon">
                        <CalendarOutlined />
                    </div>

                    <div>
                        <strong>Sprints</strong>
                        <span>Iterate & Improve</span>
                    </div>

                    <ArrowRightOutlined className="workflow-arrow" />
                </div>


                <div className="workflow-card workflow-tasks">
                    <div className="workflow-icon">
                        <CheckSquareOutlined />
                    </div>

                    <div>
                        <strong>Tasks</strong>
                        <span>Assign & Track</span>
                    </div>

                    <ArrowRightOutlined className="workflow-arrow" />
                </div>


                <div className="workflow-card workflow-reports">
                    <div className="workflow-icon">
                        <BarChartOutlined />
                    </div>

                    <div>
                        <strong>Reports</strong>
                        <span>Gain Insights</span>
                    </div>

                    <ArrowRightOutlined className="workflow-arrow" />
                </div>


                <div className="workflow-card workflow-teams">
                    <div className="workflow-icon">
                        <TeamOutlined />
                    </div>

                    <div>
                        <strong>Teams</strong>
                        <span>Build Together</span>
                    </div>

                    <ArrowRightOutlined className="workflow-arrow" />
                </div>


                {/* ==================================================
                    BOTTOM MOTTO
                ================================================== */}

                <div className="visual-motto">
                    <span>PLAN</span>
                    <i />
                    <span>EXECUTE</span>
                    <i />
                    <span>SUCCEED</span>
                </div>

            </section>


            {/* ==================================================
                RIGHT LOGIN AREA
            ================================================== */}

            <section className="tasktide-login-area">

                <div className="login-card">

                    {/* LOGIN LOGO */}

                    <div className="login-logo">

                        <div className="login-wave">
                            <span />
                            <span />
                            <span />
                        </div>

                        <div>
                            <div className="login-brand-name">
                                Task<span>Tide</span>
                            </div>

                            <div className="login-brand-subtitle">
                                Agile Workflow Orchestrator
                            </div>
                        </div>

                    </div>


                    {/* HEADING */}

                    <div className="login-heading">

                        <h1>Welcome Back</h1>

                        <p>
                            Sign in to your account and continue
                            <br />
                            your project journey.
                        </p>

                    </div>


                    {/* FORM */}

                    <form
                        className="login-form"
                        onSubmit={handleLogin}
                    >

                        {/* EMAIL */}

                        <div className="login-input">

                            <UserOutlined />

                            <input
                                type="email"
                                value={email}
                                placeholder="Username or Email"
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    setError("");
                                }}
                                autoComplete="username"
                            />

                        </div>


                        {/* PASSWORD */}

                        <div className="login-input">

                            <LockOutlined />

                            <input
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                value={password}
                                placeholder="Password"
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setError("");
                                }}
                                autoComplete="current-password"
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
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


                        {/* ERROR */}

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}


                        {/* OPTIONS */}

                        <div className="login-options">

                            <label className="remember-option">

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
                                className="forgot-button"
                                onClick={() =>
                                    alert(
                                        "Password recovery will be available soon."
                                    )
                                }
                            >
                                Forgot password?
                            </button>

                        </div>


                        {/* LOGIN */}

                        <button
                            type="submit"
                            className="login-submit"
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

                        <div className="login-divider">

                            <span />

                            <em>OR</em>

                            <span />

                        </div>


                        {/* CREATE ACCOUNT */}

                        <Link
                            to="/register"
                            className="create-account"
                        >

                            <UserAddOutlined />

                            <span>
                                Create an account
                            </span>

                        </Link>


                        {/* REGISTER */}

                        <div className="register-prompt">

                            <span>
                                Don't have an account?
                            </span>

                            <Link to="/register">
                                Register
                            </Link>

                        </div>

                    </form>

                </div>

            </section>

        </div>
    );
}