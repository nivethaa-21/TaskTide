import React, { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";

import "../styles/Auth.css";

export default function Register() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");

    const [fullName, setFullName] = useState("");

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState({});

    const [loading, setLoading] = useState(false);

    const validateForm = () => {

        const newErrors = {};

        // Username

        if (!username.trim()) {

            newErrors.username =
                "Username is required";

        } else if (!/^[A-Za-z]+$/.test(username)) {

            newErrors.username =
                "Username should contain only alphabets";

        }

        // Full Name

        if (!fullName.trim()) {

            newErrors.fullName =
                "Full name is required";

        } else if (!/^[A-Za-z ]+$/.test(fullName)) {

            newErrors.fullName =
                "Full name should contain only alphabets and spaces";

        }

        // Email

        if (!email.trim()) {

            newErrors.email =
                "Email is required";

        } else if (
            !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
        ) {

            newErrors.email =
                "Enter a valid email address";

        }

        // Password

        if (!password) {

            newErrors.password =
                "Password is required";

        } else if (password.length < 6) {

            newErrors.password =
                "Password must contain at least 6 characters";

        } else if (!/[A-Z]/.test(password)) {

            newErrors.password =
                "Password must contain at least one uppercase letter";

        } else if (!/[a-z]/.test(password)) {

            newErrors.password =
                "Password must contain at least one lowercase letter";

        } else if (!/[0-9]/.test(password)) {

            newErrors.password =
                "Password must contain at least one number";

        } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {

            newErrors.password =
                "Password must contain at least one special character";

        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };


    const onSubmit = async (e) => {

        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {

            setLoading(true);

            const response = await api.post("/users", {

                username: username,

                fullName: fullName,

                email: email,

                password: password,

                role: "ROLE_MEMBER"

            });

            console.log(
                "Registration successful:",
                response.data
            );

            alert(
                "Registration successful! Please login."
            );

            navigate("/login");

        } catch (err) {

            console.error(
                "Registration error:",
                err
            );

            if (err.response) {

                const message =
                    err.response.data?.message ||
                    "Registration failed";

                alert(message);

            } else {

                alert(
                    "Unable to connect to the server"
                );

            }

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="auth-page">

            <div className="auth-shell register-shell">

                {/* ================= FORM PANEL ================= */}

                <section className="auth-form-panel register-form-panel">

                    <div className="form-panel-top">

                        <span>
                            TASKTIDE / ONBOARDING
                        </span>

                        <span>
                            02 — 02
                        </span>

                    </div>


                    <div className="register-content">

                        <div className="register-heading">

                            <span className="form-kicker">
                                START SOMETHING GOOD
                            </span>

                            <h2>
                                Create your
                                <br />
                                workspace.
                            </h2>

                            <p>
                                Set up your profile and get your
                                team moving.
                            </p>

                        </div>


                        <form
                            className="auth-form register-form"
                            onSubmit={onSubmit}
                        >

                            {/* USERNAME */}

                            <div className="field-wrapper">

                                <label htmlFor="register-username">
                                    Username
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        01
                                    </span>

                                    <input
                                        id="register-username"
                                        type="text"
                                        placeholder="Choose a username"
                                        value={username}
                                        onChange={(e) =>
                                            setUsername(
                                                e.target.value
                                            )
                                        }
                                        className="auth-input"
                                    />

                                </div>

                                {errors.username && (
                                    <p className="auth-error">
                                        {errors.username}
                                    </p>
                                )}

                            </div>


                            {/* FULL NAME */}

                            <div className="field-wrapper">

                                <label htmlFor="register-fullname">
                                    Full name
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        02
                                    </span>

                                    <input
                                        id="register-fullname"
                                        type="text"
                                        placeholder="Your full name"
                                        value={fullName}
                                        onChange={(e) =>
                                            setFullName(
                                                e.target.value
                                            )
                                        }
                                        className="auth-input"
                                    />

                                </div>

                                {errors.fullName && (
                                    <p className="auth-error">
                                        {errors.fullName}
                                    </p>
                                )}

                            </div>


                            {/* EMAIL */}

                            <div className="field-wrapper">

                                <label htmlFor="register-email">
                                    Email address
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        03
                                    </span>

                                    <input
                                        id="register-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(
                                                e.target.value
                                            )
                                        }
                                        className="auth-input"
                                    />

                                </div>

                                {errors.email && (
                                    <p className="auth-error">
                                        {errors.email}
                                    </p>
                                )}

                            </div>


                            {/* PASSWORD */}

                            <div className="field-wrapper">

                                <label htmlFor="register-password">
                                    Password
                                </label>

                                <div className="editorial-input">

                                    <span className="field-number">
                                        04
                                    </span>

                                    <input
                                        id="register-password"
                                        type="password"
                                        placeholder="Create a strong password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(
                                                e.target.value
                                            )
                                        }
                                        className="auth-input"
                                    />

                                </div>

                                {errors.password && (
                                    <p className="auth-error">
                                        {errors.password}
                                    </p>
                                )}

                            </div>


                            {/* REGISTER BUTTON */}

                            <button
                                type="submit"
                                disabled={loading}
                                className="auth-button"
                            >

                                <span>
                                    {loading
                                        ? "Creating workspace..."
                                        : "Create account"}
                                </span>

                                <span className="button-icon">
                                    ↗
                                </span>

                            </button>

                        </form>


                        <div className="auth-divider">
                            <span></span>
                            <small>ALREADY A MEMBER?</small>
                            <span></span>
                        </div>


                        <p className="auth-footer">

                            Have an account?

                            {" "}

                            <Link
                                to="/login"
                                className="auth-link"
                            >
                                Sign in
                            </Link>

                        </p>

                    </div>


                    <div className="form-panel-footer">

                        <span>
                            © 2026 TaskTide
                        </span>

                        <span>
                            MAKE WORK VISIBLE
                        </span>

                    </div>

                </section>


                {/* ================= BRAND PANEL ================= */}

                <section className="auth-brand-panel register-brand-panel">

                    <div className="brand-header">

                        <div className="brand-symbol">
                            T
                        </div>

                        <span className="brand-name">
                            TaskTide
                        </span>

                    </div>


                    <div className="register-visual">

                        <span className="brand-kicker">
                            YOUR WORKFLOW
                        </span>

                        <h1>
                            From idea
                            <br />
                            to <em>done.</em>
                        </h1>

                        <p>
                            Bring projects, people and priorities
                            into one calm, focused workspace.
                        </p>


                        <div className="workflow">

                            <div className="workflow-item">

                                <span className="workflow-number">
                                    01
                                </span>

                                <div>
                                    <strong>
                                        Plan
                                    </strong>

                                    <small>
                                        Define the work
                                    </small>
                                </div>

                            </div>


                            <div className="workflow-line"></div>


                            <div className="workflow-item">

                                <span className="workflow-number">
                                    02
                                </span>

                                <div>
                                    <strong>
                                        Organise
                                    </strong>

                                    <small>
                                        Shape the sprint
                                    </small>
                                </div>

                            </div>


                            <div className="workflow-line"></div>


                            <div className="workflow-item">

                                <span className="workflow-number">
                                    03
                                </span>

                                <div>
                                    <strong>
                                        Deliver
                                    </strong>

                                    <small>
                                        Move work forward
                                    </small>
                                </div>

                            </div>

                        </div>

                    </div>


                    <div className="brand-number">
                        02
                    </div>

                </section>

            </div>

        </div>
    );
}