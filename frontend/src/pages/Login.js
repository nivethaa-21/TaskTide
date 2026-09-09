import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import {
    MailOutlined,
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

        <div className="tasktide-login-page">

            {/* =================================================
                LEFT CINEMATIC SIDE
            ================================================= */}

            <section className="login-visual">

                <div className="visual-overlay" />

                <div className="visual-content">

                    {/* BRAND */}

                    <div className="visual-brand">

                        <div className="wave-logo">
                            <span />
                            <span />
                            <span />
                        </div>

                        <div>

                            <div className="brand-name">
                                Task<span>Tide</span>
                            </div>

                            <div className="brand-subtitle">
                                Agile Workflow Orchestrator
                            </div>

                        </div>

                    </div>


                    {/* HERO TEXT */}

                    <div className="visual-hero">

                        <div className="hero-kicker">
                            PLAN&nbsp;&nbsp;·&nbsp;&nbsp;TRACK&nbsp;&nbsp;·&nbsp;&nbsp;
                            COLLABORATE&nbsp;&nbsp;·&nbsp;&nbsp;DELIVER
                        </div>

                        <h1>
                            Your ideas deserve
                            <br />
                            a <span>better workflow.</span>
                        </h1>

                        <p>
                            TaskTide brings your projects, sprints,
                            tasks, teams and insights — all in one place.
                        </p>

                    </div>


                    {/* DECORATIVE FLOW */}

                    <div className="workflow-points">

                        <div className="flow-card flow-project">

                            <div className="flow-icon">
                                ◈
                            </div>

                            <div>
                                <strong>Projects</strong>
                                <small>Organize &amp; plan</small>
                            </div>

                            <ArrowRightOutlined />

                        </div>


                        <div className="flow-card flow-sprint">

                            <div className="flow-icon">
                                ✓
                            </div>

                            <div>
                                <strong>Sprints</strong>
                                <small>Track progress</small>
                            </div>

                            <ArrowRightOutlined />

                        </div>


                        <div className="flow-card flow-team">

                            <div className="flow-icon">
                                ●●
                            </div>

                            <div>
                                <strong>Teams</strong>
                                <small>Work together</small>
                            </div>

                            <ArrowRightOutlined />

                        </div>


                        <div className="flow-card flow-report">

                            <div className="flow-icon">
                                ▮▮▮
                            </div>

                            <div>
                                <strong>Reports</strong>
                                <small>Gain insights</small>
                            </div>

                            <ArrowRightOutlined />

                        </div>

                    </div>


                    {/* BOTTOM */}

                    <div className="visual-bottom">

                        <span>Plan</span>
                        <i>•</i>
                        <span>Track</span>
                        <i>•</i>
                        <span>Collaborate</span>
                        <i>•</i>
                        <span>Deliver</span>

                    </div>

                </div>

            </section>


            {/* =================================================
                RIGHT LOGIN SIDE
            ================================================= */}

            <section className="login-form-area">

                <div className="login-card">

                    {/* CARD BRAND */}

                    <div className="card-brand">

                        <div className="wave-logo small">

                            <span />
                            <span />
                            <span />

                        </div>

                        <div>

                            <div className="brand-name">
                                Task<span>Tide</span>
                            </div>

                            <div className="brand-subtitle">
                                Agile Workflow Orchestrator
                            </div>

                        </div>

                    </div>


                    {/* HEADING */}

                    <div className="login-heading">

                        <h2>
                            Welcome Back
                        </h2>

                        <p>
                            Sign in to continue your journey
                            <br />
                            towards greater productivity.
                        </p>

                    </div>


                    {/* FORM */}

                    <form
                        className="tasktide-login-form"
                        onSubmit={handleLogin}
                    >

                        {/* EMAIL */}

                        <div className="login-input">

                            <MailOutlined />

                            <input
                                type="email"
                                placeholder="Username or Email"
                                value={email}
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
                                placeholder="Password"
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setError("");
                                }}
                                autoComplete="current-password"
                            />

                            <button
                                type="button"
                                className="eye-button"
                                onClick={() =>
                                    setShowPassword(
                                        !showPassword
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


                        {/* ERROR */}

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}


                        {/* OPTIONS */}

                        <div className="login-options">

                            <label>

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(event) =>
                                        setRememberMe(
                                            event.target.checked
                                        )
                                    }
                                />

                                <span>
                                    Remember me
                                </span>

                            </label>


                            <button
                                type="button"
                                className="forgot-link"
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
                            className="login-button"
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


                        {/* REGISTER */}

                        <Link
                            to="/register"
                            className="create-account"
                        >

                            <UserAddOutlined />

                            <span>
                                Create an account
                            </span>

                        </Link>


                        <div className="register-text">

                            Don't have an account?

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