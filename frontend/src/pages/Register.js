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


        if (!username.trim()) {

            newErrors.username =
                "Username is required";

        } else if (!/^[A-Za-z]+$/.test(username)) {

            newErrors.username =
                "Username should contain only alphabets";

        }


        if (!fullName.trim()) {

            newErrors.fullName =
                "Full name is required";

        } else if (!/^[A-Za-z ]+$/.test(fullName)) {

            newErrors.fullName =
                "Full name should contain only alphabets and spaces";

        }


        if (!email.trim()) {

            newErrors.email =
                "Email is required";

        } else if (
            !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
        ) {

            newErrors.email =
                "Enter a valid email address";

        }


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

            <div className="auth-card register-card">


                {/* LEFT REGISTER FORM */}

                <div className="auth-content">

                    <div className="auth-content-inner register-inner">

                        <div className="mobile-brand">

                            <div className="brand-logo">
                                T
                            </div>

                            <span>
                                TaskTide
                            </span>

                        </div>


                        <div className="auth-heading">

                            <span className="heading-label">
                                GET STARTED
                            </span>

                            <h2>
                                Create your account
                            </h2>

                            <p>
                                Set up your profile and start
                                managing your work.
                            </p>

                        </div>


                        <form
                            className="auth-form"
                            onSubmit={onSubmit}
                        >


                            {/* USERNAME */}

                            <div className="field-wrapper">

                                <label htmlFor="register-username">
                                    Username
                                </label>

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

                                <input
                                    id="register-fullname"
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    onChange={(e) =>
                                        setFullName(
                                            e.target.value
                                        )
                                    }
                                    className="auth-input"
                                />

                                {errors.fullName && (
                                    <p className="auth-error">
                                        {errors.fullName}
                                    </p>
                                )}

                            </div>


                            {/* EMAIL */}

                            <div className="field-wrapper">

                                <label htmlFor="register-email">
                                    Email
                                </label>

                                <input
                                    id="register-email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(
                                            e.target.value
                                        )
                                    }
                                    className="auth-input"
                                />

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

                                {errors.password && (
                                    <p className="auth-error">
                                        {errors.password}
                                    </p>
                                )}

                            </div>


                            <button
                                type="submit"
                                disabled={loading}
                                className="auth-button"
                            >

                                {loading
                                    ? "Creating account..."
                                    : "Create account"}

                                <span>→</span>

                            </button>

                        </form>


                        <p className="auth-footer">

                            Already have an account?

                            {" "}

                            <Link
                                to="/login"
                                className="auth-link"
                            >
                                Sign in
                            </Link>

                        </p>

                    </div>

                </div>


                {/* RIGHT BRAND AREA */}

                <div className="auth-showcase register-showcase">

                    <div className="auth-brand">

                        <div className="brand-logo">
                            T
                        </div>

                        <span>
                            TaskTide
                        </span>

                    </div>


                    <div className="showcase-content">

                        <span className="showcase-label">
                            ONE PLACE FOR YOUR TEAM
                        </span>

                        <h1>
                            Plan less.
                            <br />
                            <span>Do more.</span>
                        </h1>

                        <p>
                            Keep projects organised, give every
                            task a clear owner and know exactly
                            what needs to happen next.
                        </p>


                        <div className="feature-list">

                            <div className="feature-item">
                                <span>01</span>
                                <strong>
                                    Projects
                                </strong>
                            </div>

                            <div className="feature-item">
                                <span>02</span>
                                <strong>
                                    Sprints
                                </strong>
                            </div>

                            <div className="feature-item">
                                <span>03</span>
                                <strong>
                                    Teams
                                </strong>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}