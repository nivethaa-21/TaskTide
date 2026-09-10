import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import api from "../services/api";
import { login } from "../store/authSlice";

import "../styles/Auth.css";

export default function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!email.trim() || !password.trim()) {
            alert("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: email.trim(),
                password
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
            console.error("Login error:", error);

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

            {/* Generated visual background */}
            <div
                className="tasktide-login-background"
                style={{
                    backgroundImage:
                        `url("${process.env.PUBLIC_URL}/tasktide-login-bg.png")`
                }}
            />

            {/* Functional layer */}
            <div className="tasktide-login-overlay">

                <form
                    className="tasktide-real-login"
                    onSubmit={handleLogin}
                >

                    {/* EMAIL */}
                    <input
                        className="tasktide-real-email"
                        type="text"
                        aria-label="Username or Email"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        autoComplete="username"
                    />

                    {/* PASSWORD */}
                    <input
                        className="tasktide-real-password"
                        type="password"
                        aria-label="Password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.target.value)
                        }
                        autoComplete="current-password"
                    />

                    {/* REMEMBER ME */}
                    <input
                        className="tasktide-real-remember"
                        type="checkbox"
                        aria-label="Remember me"
                        checked={rememberMe}
                        onChange={(event) =>
                            setRememberMe(event.target.checked)
                        }
                    />

                    {/* FORGOT PASSWORD */}
                    <button
                        type="button"
                        className="tasktide-real-forgot"
                        onClick={() =>
                            alert(
                                "Password reset is not available yet."
                            )
                        }
                        aria-label="Forgot password"
                    >
                        Forgot password?
                    </button>

                    {/* LOGIN BUTTON
                        The actual visible button is already
                        part of the generated background. */}
                    <button
                        type="submit"
                        className="tasktide-real-submit"
                        disabled={loading}
                        aria-label="Login"
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>

                    {/* REGISTER LINK
                        Small transparent clickable area over
                        the Register text in the image. */}
                    <Link
                        to="/register"
                        className="tasktide-real-register"
                        aria-label="Register"
                    >
                        Register
                    </Link>

                </form>

            </div>

        </div>
    );
}