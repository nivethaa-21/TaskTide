import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import api from "../services/api";
import { login } from "../store/authSlice";

import "../styles/Auth.css";

export default function Login() {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const onSubmit = async (e) => {

        e.preventDefault();

        try {

            const response = await api.post("/auth/login", {
                email: email,
                password: password
            });

            const token = response.data.token;
            const user = response.data.user;

            localStorage.setItem("token", token);

            dispatch(
                login.fulfilled({
                    user: user,
                    token: token
                })
            );

            alert("Login successful!");

            navigate("/dashboard");

        } catch (err) {

            console.error("LOGIN ERROR:", err);

            if (err.response) {

                alert(
                    err.response.data?.message ||
                    "Invalid Email or Password"
                );

            } else {

                alert("Unable to connect to backend");

            }
        }
    };

    return (

        <div className="auth-page">

            {/* Decorative background */}

            <div className="aurora aurora-one"></div>
            <div className="aurora aurora-two"></div>
            <div className="aurora aurora-three"></div>

            <div className="auth-container">

                {/* ================= LEFT ================= */}

                <div className="auth-form-section">

                    <div className="brand">

                        <div className="brand-mark">
                            T
                        </div>

                        <span>
                            TaskTide
                        </span>

                    </div>

                    <div className="welcome-content">

                        <div className="small-label">
                            WELCOME BACK
                        </div>

                        <h1 className="auth-title">
                            Turn plans into
                            <span> progress.</span>
                        </h1>

                        <p className="auth-subtitle">
                            Sign in to your workspace and keep
                            your projects moving forward.
                        </p>

                    </div>

                    <form
                        className="auth-form"
                        onSubmit={onSubmit}
                    >

                        {/* EMAIL */}

                        <div className="field-wrapper">

                            <label>
                                Email
                            </label>

                            <div className="input-box">

                                <span className="input-icon">
                                    @
                                </span>

                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    className="auth-input"
                                />

                            </div>

                        </div>

                        {/* PASSWORD */}

                        <div className="field-wrapper">

                            <label>
                                Password
                            </label>

                            <div className="input-box">

                                <span className="input-icon">
                                    •••
                                </span>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    className="auth-input"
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
                                    title={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? "🙈" : "👁"}
                                </button>

                            </div>

                        </div>

                        {/* LOGIN BUTTON */}

                        <button
                            type="submit"
                            className="auth-button"
                        >
                            <span>
                                Login
                            </span>

                            <span className="button-arrow">
                                →
                            </span>

                        </button>

                    </form>

                    <p className="auth-footer">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="auth-link"
                        >
                            Register
                        </Link>

                    </p>

                    <div className="secure-note">

                        <span>✦</span>

                        Your workspace is protected

                    </div>

                </div>


                {/* ================= RIGHT ================= */}

                <div className="auth-visual-section">

                    <div className="visual-grid"></div>

                    <div className="visual-content">

                        <div className="floating-badge">
                            <span className="status-dot"></span>
                            WORKSPACE ONLINE
                        </div>

                        <h2>
                            Everything your
                            <br />
                            <span>team needs.</span>
                        </h2>

                        <p className="visual-description">
                            Plan sprints, manage tasks, collaborate
                            with your team and watch your projects
                            move from idea to completion.
                        </p>


                        {/* Dashboard visual */}

                        <div className="mini-dashboard">

                            <div className="dashboard-top">

                                <div>
                                    <span className="mini-label">
                                        PROJECT
                                    </span>

                                    <strong>
                                        TaskTide
                                    </strong>
                                </div>

                                <div className="progress-circle">
                                    78%
                                </div>

                            </div>

                            <div className="progress-line">

                                <div className="progress-value"></div>

                            </div>

                            <div className="task-stats">

                                <div>
                                    <strong>24</strong>
                                    <span>Tasks</span>
                                </div>

                                <div>
                                    <strong>08</strong>
                                    <span>Members</span>
                                </div>

                                <div>
                                    <strong>06</strong>
                                    <span>Days left</span>
                                </div>

                            </div>

                        </div>


                        {/* Floating cards */}

                        <div className="floating-card floating-card-one">

                            <span className="check">
                                ✓
                            </span>

                            <div>
                                <strong>
                                    Sprint completed
                                </strong>

                                <small>
                                    Just now
                                </small>
                            </div>

                        </div>

                        <div className="floating-card floating-card-two">

                            <span className="avatar">
                                N
                            </span>

                            <div>
                                <strong>
                                    Team collaboration
                                </strong>

                                <small>
                                    4 members active
                                </small>
                            </div>

                        </div>

                    </div>

                    <div className="visual-footer">
                        TASK MANAGEMENT • SPRINTS • TEAMS • REPORTS
                    </div>

                </div>

            </div>

        </div>
    );
}