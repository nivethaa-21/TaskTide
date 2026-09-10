import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import {
    UserOutlined,
    LockOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ArrowRightOutlined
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

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: email.trim(),
                password: password
            });

            const token = response.data?.token;
            const user = response.data?.user;

            if (!token) {
                throw new Error("Authentication token was not received.");
            }

            localStorage.setItem("token", token);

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
                    {
                        email,
                        password
                    }
                )
            );

            alert("Login successful!");
            navigate("/dashboard");

        } catch (error) {
            console.error(error);

            alert(
                error?.response?.data?.message ||
                "Invalid Email or Password"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tasktide-auth-page">

            {/* BACKGROUND DESIGN */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />

            {/* REAL LOGIN PANEL */}
            <div className="tasktide-login-panel">

                {/* Hide Create Account artwork from PNG */}
                <div className="tasktide-create-cover"></div>

                <form
                    className="tasktide-real-login"
                    onSubmit={handleLogin}
                >

                    {/* EMAIL */}
                    <div className="tasktide-field tasktide-email">

                        <UserOutlined />

                        <input
                            type="text"
                            aria-label="Username or Email"
                            placeholder="Username or Email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            autoComplete="username"
                        />

                    </div>


                    {/* PASSWORD */}
                    <div className="tasktide-field tasktide-password">

                        <LockOutlined />

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            aria-label="Password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            autoComplete="current-password"
                        />

                        <button
                            type="button"
                            className="tasktide-eye"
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
                            {showPassword ? (
                                <EyeInvisibleOutlined />
                            ) : (
                                <EyeOutlined />
                            )}
                        </button>

                    </div>


                    {/* REMEMBER + FORGOT */}
                    <div className="tasktide-options">

                        <label>

                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) =>
                                    setRememberMe(
                                        e.target.checked
                                    )
                                }
                            />

                            <span>Remember me</span>

                        </label>


                        <button
                            type="button"
                            onClick={() =>
                                alert(
                                    "Password reset is not available yet."
                                )
                            }
                        >
                            Forgot password?
                        </button>

                    </div>


                    {/* LOGIN */}
                    <button
                        type="submit"
                        className="tasktide-login-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Signing in..."
                            : "Login"}

                        {!loading && (
                            <ArrowRightOutlined />
                        )}

                    </button>


                    {/* REGISTER ONLY */}
                    <div className="tasktide-register">

                        <span>
                            Don't have an account?
                        </span>

                        <Link to="/register">
                            Register
                        </Link>

                    </div>

                </form>

            </div>

        </div>
    );
}