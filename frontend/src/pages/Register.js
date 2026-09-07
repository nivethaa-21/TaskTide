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

            newErrors.username = "Username is required";

        } else if (!/^[A-Za-z]+$/.test(username)) {

            newErrors.username =
                "Username should contain only alphabets";
        }

        // Full Name
        if (!fullName.trim()) {

            newErrors.fullName = "Full name is required";

        } else if (!/^[A-Za-z ]+$/.test(fullName)) {

            newErrors.fullName =
                "Full name should contain only alphabets and spaces";
        }

        // Email
        if (!email.trim()) {

            newErrors.email = "Email is required";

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

            <div className="auth-container">

                {/* ================= LEFT SIDE ================= */}

                <div className="auth-form-section">

                    <div className="auth-logo">
                        TaskTide
                    </div>

                    <h1 className="auth-title">
                        Create account
                    </h1>

                    <p className="auth-subtitle">
                        Join TaskTide and start managing your work.
                    </p>

                    <form
                        className="auth-form"
                        onSubmit={onSubmit}
                    >

                        {/* Username */}

                        <div className="auth-input-group">

                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                className="auth-input"
                            />

                        </div>

                        {errors.username && (

                            <p className="auth-error">
                                {errors.username}
                            </p>

                        )}

                        {/* Full Name */}

                        <div className="auth-input-group">

                            <input
                                type="text"
                                placeholder="Full Name"
                                value={fullName}
                                onChange={(e) =>
                                    setFullName(e.target.value)
                                }
                                className="auth-input"
                            />

                        </div>

                        {errors.fullName && (

                            <p className="auth-error">
                                {errors.fullName}
                            </p>

                        )}

                        {/* Email */}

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

                        {errors.email && (

                            <p className="auth-error">
                                {errors.email}
                            </p>

                        )}

                        {/* Password */}

                        <div className="auth-input-group">

                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                className="auth-input"
                            />

                        </div>

                        {errors.password && (

                            <p className="auth-error">
                                {errors.password}
                            </p>

                        )}

                        {/* Register */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="auth-button"
                        >

                            {loading
                                ? "Registering..."
                                : "Create Account"}

                        </button>

                    </form>

                    <p className="auth-footer">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="auth-link"
                        >
                            Login
                        </Link>

                    </p>

                </div>

                {/* ================= RIGHT SIDE ================= */}

                <div className="auth-visual-section">

                    <div className="visual-content">

                        <div className="visual-icon">
                            +
                        </div>

                        <div className="visual-title">
                            Build something great.
                        </div>

                        <div className="visual-text">
                            Create projects, organize tasks,
                            manage teams and collaborate
                            efficiently from one place.
                        </div>

                        <div className="visual-card">

                            <div className="visual-card-title">
                                Everything in one place
                            </div>

                            <div className="visual-card-text">
                                Projects • Teams • Sprints • Tasks
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}