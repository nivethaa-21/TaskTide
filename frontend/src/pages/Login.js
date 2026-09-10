import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined,
    UserAddOutlined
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

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            alert("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email: email.trim(),
                password
            });

            const { token, user } = response.data;

            if (token) {
                localStorage.setItem("token", token);
            }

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
                    {}
                )
            );

            alert("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                "Invalid Email or Password";

            alert(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tasktide-auth-page">

            {/* =====================================================
                TARGET IMAGE
                ===================================================== */}

            <div className="tasktide-login-background" />


            {/* =====================================================
                REAL REACT LOGIN AREA
                Positioned over the login panel in the image
                ===================================================== */}

            <div className="tasktide-login-overlay">

                <form
                    className="tasktide-real-login"
                    onSubmit={handleLogin}
                >

                    {/* Username / Email */}

                    <div className="tasktide-input-wrap tasktide-email-wrap">

                        <UserOutlined className="tasktide-input-icon" />

                        <input
                            type="text"
                            aria-label="Username or Email"
                            placeholder="Username or Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                        />

                    </div>


                    {/* Password */}

                    <div className="tasktide-input-wrap tasktide-password-wrap">

                        <LockOutlined className="tasktide-input-icon" />

                        <input
                            type={showPassword ? "text" : "password"}
                            aria-label="Password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                        />

                        <button
                            type="button"
                            className="tasktide-eye-button"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword((previous) => !previous)
                            }
                        >
                            {showPassword ? (
                                <EyeInvisibleOutlined />
                            ) : (
                                <EyeOutlined />
                            )}
                        </button>

                    </div>


                    {/* Options */}

                    <div className="tasktide-login-options">

                        <label className="tasktide-remember">

                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) =>
                                    setRememberMe(e.target.checked)
                                }
                            />

                            <span>Remember me</span>

                        </label>


                        <button
                            type="button"
                            className="tasktide-forgot"
                            onClick={() =>
                                alert(
                                    "Password reset is not available yet."
                                )
                            }
                        >
                            Forgot password?
                        </button>

                    </div>


                    {/* Login */}

                    <button
                        type="submit"
                        className="tasktide-login-button"
                        disabled={loading}
                    >

                        <span>
                            {loading ? "Signing in..." : "Login"}
                        </span>

                        {!loading && <ArrowRightOutlined />}

                    </button>


                    {/* Divider */}

                    <div className="tasktide-divider">

                        <span />

                        <b>OR</b>

                        <span />

                    </div>


                    {/* Create account */}

                    <Link
                        to="/register"
                        className="tasktide-create-account"
                    >

                        <UserAddOutlined />

                        <span>Create an account</span>

                    </Link>


                    {/* Register */}

                    <p className="tasktide-register-text">

                        Don't have an account?

                        <Link to="/register">
                            Register
                        </Link>

                    </p>

                </form>

            </div>

        </div>
    );
}