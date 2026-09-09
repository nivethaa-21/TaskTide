import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
    MailOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined,
    UserAddOutlined,
    FolderOutlined,
    CheckSquareOutlined,
    TeamOutlined,
    BarChartOutlined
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

            const message =
                err.response?.data?.message ||
                "Invalid email or password.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page login-page">

            {/* =================================================
                LEFT EXPERIENCE PANEL
            ================================================= */}

            <section className="login-showcase">

                <div className="showcase-glow glow-one" />
                <div className="showcase-glow glow-two" />

                <div className="showcase-content">

                    {/* BRAND */}

                    <div className="auth-brand">

                        <div className="auth-logo">
                            <span />
                            <span />
                            <span />
                        </div>

                        <div>
                            <h2>Task<span>Tide</span></h2>
                            <p>Agile Workflow Orchestrator</p>
                        </div>

                    </div>


                    {/* MESSAGE */}

                    <div className="showcase-copy">

                        <div className="showcase-kicker">
                            PLAN · TRACK · COLLABORATE · DELIVER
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


                    {/* WORKFLOW VISUAL */}

                    <div className="workflow-visual">

                        <div className="workflow-line line-one" />
                        <div className="workflow-line line-two" />
                        <div className="workflow-line line-three" />
                        <div className="workflow-line line-four" />

                        <div className="workflow-card-item item-one">
                            <div className="workflow-card-icon">
                                <FolderOutlined />
                            </div>

                            <div>
                                <strong>Projects</strong>
                                <span>Organize & plan</span>
                            </div>

                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-card-item item-two">
                            <div className="workflow-card-icon">
                                <CheckSquareOutlined />
                            </div>

                            <div>
                                <strong>Sprints</strong>
                                <span>Track progress</span>
                            </div>

                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-card-item item-three">
                            <div className="workflow-card-icon">
                                <TeamOutlined />
                            </div>

                            <div>
                                <strong>Teams</strong>
                                <span>Work together</span>
                            </div>

                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-card-item item-four">
                            <div className="workflow-card-icon">
                                <BarChartOutlined />
                            </div>

                            <div>
                                <strong>Reports</strong>
                                <span>Gain insights</span>
                            </div>

                            <ArrowRightOutlined />
                        </div>

                    </div>


                    <div className="showcase-footer">
                        <span>PLAN</span>
                        <i>•</i>
                        <span>TRACK</span>
                        <i>•</i>
                        <span>COLLABORATE</span>
                        <i>•</i>
                        <span>DELIVER</span>
                    </div>

                </div>

            </section>


            {/* =================================================
                RIGHT LOGIN PANEL
            ================================================= */}

            <section className="login-area">

                <div className="login-card">

                    {/* MOBILE BRAND */}

                    <div className="mobile-auth-brand">

                        <div className="auth-logo">
                            <span />
                            <span />
                            <span />
                        </div>

                        <div>
                            <strong>
                                Task<span>Tide</span>
                            </strong>

                            <small>
                                Agile Workflow Orchestrator
                            </small>
                        </div>

                    </div>


                    {/* LOGIN HEADER */}

                    <div className="login-heading">

                        <div className="login-welcome">
                            Welcome Back
                        </div>

                        <p>
                            Sign in to continue your journey
                            <br className="desktop-break" />
                            towards greater productivity.
                        </p>

                    </div>


                    {/* FORM */}

                    <form
                        className="login-form"
                        onSubmit={handleLogin}
                    >

                        {/* EMAIL */}

                        <div className="login-field">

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

                        <div className="login-field">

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

                                <span>
                                    Remember me
                                </span>

                            </label>

                            <button
                                type="button"
                                className="forgot-password"
                                onClick={() =>
                                    alert(
                                        "Password recovery will be available soon."
                                    )
                                }
                            >
                                Forgot password?
                            </button>

                        </div>


                        {/* LOGIN BUTTON */}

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


                        {/* REGISTER BUTTON */}

                        <Link
                            to="/register"
                            className="create-account"
                        >

                            <UserAddOutlined />

                            <span>
                                Create an account
                            </span>

                        </Link>


                        {/* REGISTER TEXT */}

                        <div className="register-prompt">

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