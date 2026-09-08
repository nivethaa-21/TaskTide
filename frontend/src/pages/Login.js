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

            <div className="auth-card">

                {/* LEFT BRAND AREA */}

                <div className="auth-showcase">

                    <div className="auth-brand">
                        <div className="brand-logo">T</div>
                        <span>TaskTide</span>
                    </div>

                    <div className="showcase-content">

                        <span className="showcase-label">
                            WORK, SIMPLIFIED
                        </span>

                        <h1>
                            Make progress
                            <br />
                            <span>visible.</span>
                        </h1>

                        <p>
                            Plan projects, organise sprints and
                            keep your team moving — all in one place.
                        </p>

                    </div>

                    <div className="showcase-decoration">

                        <div className="decoration-line"></div>

                        <div className="decoration-circle">
                            <span></span>
                        </div>

                    </div>

                </div>


                {/* RIGHT LOGIN AREA */}

                <div className="auth-content">

                    <div className="auth-content-inner">

                        <div className="auth-heading">

                            <h2>
                                Welcome back
                            </h2>

                            <p>
                                Sign in to continue to your workspace.
                            </p>

                        </div>


                        <form
                            className="auth-form"
                            onSubmit={onSubmit}
                        >

                            <div className="field-wrapper">

                                <label htmlFor="login-email">
                                    Email
                                </label>

                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    className="auth-input"
                                />

                            </div>


                            <div className="field-wrapper">

                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <div className="password-field">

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
                                    >
                                        {showPassword
                                            ? "Hide"
                                            : "Show"}
                                    </button>

                                </div>

                            </div>


                            <button
                                type="submit"
                                className="auth-button"
                            >
                                Sign in
                                <span>→</span>
                            </button>

                        </form>


                        <p className="auth-footer">

                            Don't have an account?

                            {" "}

                            <Link
                                to="/register"
                                className="auth-link"
                            >
                                Create one
                            </Link>

                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
}