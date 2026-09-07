import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";

import { login } from "../store/authSlice";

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
             * Direct login request.
             * Backend expects "username", but the value is the email.
             */
            const response = await axios.post(
                "http://localhost:8081/api/auth/login",
                {
                    username: email.trim(),
                    password: password
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log("LOGIN SUCCESS:", response.data);

            const token = response.data.token;
            const user = response.data.user;

            // Save token
            localStorage.setItem("token", token);

            // Update Redux
            dispatch(
                login.fulfilled({
                    user: user,
                    token: token
                })
            );

            // Go to dashboard
            navigate("/dashboard");

        } catch (err) {

            console.error("LOGIN ERROR:", err);

            if (err.response) {

                console.error("STATUS:", err.response.status);
                console.error("DATA:", err.response.data);

                alert(
                    err.response.data?.message ||
                    "Login failed"
                );

            } else {

                console.error("NETWORK ERROR:", err);

                alert(
                    "Unable to connect to backend. " +
                    "Make sure Spring Boot is running."
                );
            }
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

                        {/* EMAIL */}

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

                        {/* PASSWORD */}

                        <div
                            className="auth-input-group"
                            style={{
                                position: "relative"
                            }}
                        >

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
                                style={{
                                    paddingRight: "50px"
                                }}
                            />

                            <button
                                type="button"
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
                                style={{
                                    position: "absolute",
                                    right: "12px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    border: "none",
                                    background: "transparent",
                                    cursor: "pointer",
                                    fontSize: "18px",
                                    padding: "5px",
                                    lineHeight: "1"
                                }}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>

                        </div>

                        {/* LOGIN BUTTON */}

                        <button
                            type="submit"
                            className="auth-button"
                        >
                            Login
                        </button>

                    </form>

                    {/* REGISTER */}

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