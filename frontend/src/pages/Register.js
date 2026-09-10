import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    MailOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined
} from "@ant-design/icons";

import api from "../services/api";

import "../styles/Auth.css";

export default function Register() {

    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {

        e.preventDefault();

        if (
            !fullName.trim() ||
            !username.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            alert("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post("/users", {
                fullName: fullName.trim(),
                username: username.trim(),
                email: email.trim(),
                password: password,
                role: "MEMBER"
            });

            console.log(
                "Registration successful:",
                response.data
            );

            alert("Account created successfully!");

            navigate("/login");

        } catch (error) {

            console.error(
                "Registration error:",
                error
            );

            if (error?.response?.status === 403) {

                alert(
                    "Registration is restricted. Please contact the administrator."
                );

            } else if (error?.response?.data?.message) {

                alert(
                    error.response.data.message
                );

            } else {

                alert(
                    "Registration failed. Please try again."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    return (
        <div className="tasktide-auth-page">

            {/* SAME CLEAN BACKGROUND */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />


            {/* REGISTER CONTAINER */}

            <div className="tasktide-login-panel tasktide-register-panel">

                <div className="tasktide-login-card">


                    {/* BRAND */}

                    <div className="tasktide-card-brand">

                        <div className="tasktide-card-logo">
                            T
                        </div>

                        <div>

                            <div className="tasktide-card-title">
                                Task<span>Tide</span>
                            </div>

                            <div className="tasktide-card-subtitle">
                                Agile Workflow Orchestrator
                            </div>

                        </div>

                    </div>


                    {/* HEADING */}

                    <h1 className="tasktide-card-heading">
                        Create Account
                    </h1>

                    <p className="tasktide-card-description">
                        Join your team and start managing workflows
                    </p>


                    {/* FORM */}

                    <form onSubmit={handleRegister}>


                        {/* FULL NAME */}

                        <div className="tasktide-form-group">

                            <label>
                                Full Name
                            </label>

                            <div className="tasktide-field">

                                <UserOutlined />

                                <input
                                    type="text"
                                    aria-label="Full Name"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    onChange={(e) =>
                                        setFullName(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="name"
                                />

                            </div>

                        </div>


                        {/* USERNAME */}

                        <div className="tasktide-form-group">

                            <label>
                                Username
                            </label>

                            <div className="tasktide-field">

                                <UserOutlined />

                                <input
                                    type="text"
                                    aria-label="Username"
                                    placeholder="Choose a username"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="username"
                                />

                            </div>

                        </div>


                        {/* EMAIL */}

                        <div className="tasktide-form-group">

                            <label>
                                Email Address
                            </label>

                            <div className="tasktide-field">

                                <MailOutlined />

                                <input
                                    type="email"
                                    aria-label="Email Address"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="email"
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div className="tasktide-form-group">

                            <label>
                                Password
                            </label>

                            <div className="tasktide-field">

                                <LockOutlined />

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    aria-label="Password"
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(
                                            e.target.value
                                        )
                                    }
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    className="tasktide-eye"
                                    onClick={() =>
                                        setShowPassword(
                                            (value) =>
                                                !value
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

                        </div>


                        {/* REGISTER BUTTON */}

                        <button
                            type="submit"
                            className="tasktide-login-button tasktide-create-button"
                            disabled={loading}
                        >

                            <span>
                                {loading
                                    ? "Creating Account..."
                                    : "Create Account"}
                            </span>

                            {!loading && (
                                <ArrowRightOutlined />
                            )}

                        </button>


                        {/* LOGIN LINK */}

                        <div className="tasktide-register">

                            <span>
                                Already have an account?
                            </span>

                            <Link to="/login">
                                Login
                            </Link>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}