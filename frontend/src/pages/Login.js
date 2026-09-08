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

            <div className="auth-shell">

                {/* ================= BRAND PANEL ================= */}

                <section className="auth-brand-panel">

                    <div className="brand-header">

                        <div className="brand-symbol">
                            T
                        </div>

                        <span className="brand-name">
                            TaskTide
                        </span>

                    </div>

                    <div className="brand-copy">

                        <span className="brand-kicker">
                            WORK / ORGANISE / DELIVER
                        </span>

                        <h1>
                            Work gets
                            <br />
                            <em>clearer</em> here.
                        </h1>

                        <p>
                            A focused workspace for teams who want
                            less noise, better planning and visible
                            progress.
                        </p>

                    </div>

                    <div className="brand-note">

                        <span className="note-line"></span>

                        <div>
                            <strong>
                                Built for momentum.
                            </strong>

                            <small>
                                Projects, sprints and people —
                                together.
                            </small>
                        </div>

                    </div>

                    <div className="brand-number">
                        01
                    </div>

                </section>


                {/* ================= FORM PANEL ================= */}

                <section className="auth-form-panel">

                    <div className="form-panel-top">

                        <span>
                            TASKTIDE / ACCESS
                        </span>

                        <span>
                            01 — 02
                        </span>

                    </div>

                    <div className="login-content">

                        <div className="login-heading">

                            <span className="form-kicker">
                                WELCOME BACK
                            </span>

                            <h2>
                                Sign in to
                                <br />
                                your workspace.
                            </h2>

                            <p>
                                Pick up where you left off.
                            </p>

                        </div>


                        <form
                            className="auth-form"
                            onSubmit={onSubmit}
                        >

                            {/* EMAIL */}

                            <div className="field-wrapper">

                                <label htmlFor="login-email">
                                    Email address
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        01
                                    </span>

                                    <input
                                        id="login-email"
                                        type="email"
                                        placeholder="you@example.com"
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

                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        02
                                    </span>

                                    <input
                                        id="login-password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Enter your password"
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
                                            setShowPassword(
                                                !showPassword
                                            )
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
                                        {showPassword
                                            ? "Hide"
                                            : "Show"}
                                    </button>

                                </div>

                            </div>


                            {/* SUBMIT */}

                            <button
                                type="submit"
                                className="auth-button"
                            >

                                <span>
                                    Enter workspace
                                </span>

                                <span className="button-icon">
                                    ↗
                                </span>

                            </button>

                        </form>


                        <div className="auth-divider">
                            <span></span>
                            <small>OR</small>
                            <span></span>
                        </div>


                        <p className="auth-footer">

                            New to TaskTide?

                            {" "}

                            <Link
                                to="/register"
                                className="auth-link"
                            >
                                Create an account
                            </Link>

                        </p>


                        <div className="secure-note">

                            <span className="secure-icon">
                                ✓
                            </span>

                            <span>
                                Your workspace connection is secure
                            </span>

                        </div>

                    </div>

                    <div className="form-panel-footer">

                        <span>
                            © 2026 TaskTide
                        </span>

                        <span>
                            WORKSPACE MANAGEMENT
                        </span>

                    </div>

                </section>

            </div>

        </div>
    );
}