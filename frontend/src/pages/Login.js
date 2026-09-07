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

            /*
             * Backend LoginRequest contains "username".
             * Backend uses this value to find the user by email.
             */
            const response = await api.post("/auth/login", {
                username: email,
                password: password
            });

            dispatch(
                login.fulfilled({
                    user: response.data.user,
                    token: response.data.token
                })
            );

            localStorage.setItem("token", response.data.token);

            navigate("/dashboard");

        } catch (err) {

            console.error("Login error:", err);

            alert("Invalid Email or Password");
        }
    };

    return (

        <div className="auth-page">

            <div className="auth-container">

                {/* ================= LEFT SIDE ================= */}

                <div className="auth-form-section">

                    <div className="auth-logo">
                        TaskTide
                    </div>

                    <h1 className="auth-title">
                        Welcome back!
                    </h1>

                    <p className="auth-subtitle">
                        Sign in to manage your projects, tasks and teams.
                    </p>

                    <form
                        className="auth-form"
                        onSubmit={onSubmit}
                    >

                        {/* ================= EMAIL ================= */}

                        <div className="auth-input-group">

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

                        {/* ================= PASSWORD ================= */}

                        <div className="auth-input-group password-input-group">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                className="auth-input password-input"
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

                        {/* ================= LOGIN BUTTON ================= */}

                        <button
                            type="submit"
                            className="auth-button"
                        >
                            Login
                        </button>

                    </form>

                    {/* ================= REGISTER LINK ================= */}

                    <p className="auth-footer">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="auth-link"
                        >
                            Register
                        </Link>

                    </p>

                </div>

                {/* ================= RIGHT SIDE ================= */}

                <div className="auth-visual-section">

                    <div className="visual-content">

                        <div className="visual-icon">
                            ✓
                        </div>

                        <div className="visual-title">
                            Work smarter.
                        </div>

                        <div className="visual-text">
                            Organize your projects, collaborate
                            with your team and keep every task
                            on track with TaskTide.
                        </div>

                        <div className="visual-card">

                            <div className="visual-card-title">
                                Project Management
                            </div>

                            <div className="visual-card-text">
                                Plan • Track • Collaborate • Complete
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}