import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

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

        // Username validation
        if (!username.trim()) {
            newErrors.username = "Username is required";
        } else if (!/^[A-Za-z]+$/.test(username)) {
            newErrors.username =
                "Username should contain only alphabets";
        }

        // Full name validation
        if (!fullName.trim()) {
            newErrors.fullName = "Full name is required";
        } else if (!/^[A-Za-z ]+$/.test(fullName)) {
            newErrors.fullName =
                "Full name should contain only alphabets and spaces";
        }

        // Email validation
        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (
            !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
        ) {
            newErrors.email = "Enter a valid email address";
        }

        // Password validation
        if (!password) {
            newErrors.password = "Password is required";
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

        // Stop submission if validation fails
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

            console.log("Registration successful:", response.data);

            alert("Registration successful! Please login.");

            navigate("/login");

        } catch (err) {

            console.error("Registration error:", err);

            if (err.response) {

                const message =
                    err.response.data?.message ||
                    "Registration failed";

                alert(message);

            } else {

                alert("Unable to connect to the server");
            }

        } finally {

            setLoading(false);
        }
    };

    return (
        <div
            style={{
                width: "400px",
                margin: "80px auto"
            }}
        >

            <h2>Register</h2>

            <form onSubmit={onSubmit}>

                {/* Username */}
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: 5,
                        padding: 10,
                        boxSizing: "border-box"
                    }}
                />

                {errors.username && (
                    <p style={{ color: "red", marginTop: 0 }}>
                        {errors.username}
                    </p>
                )}

                {/* Full Name */}
                <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: 5,
                        padding: 10,
                        boxSizing: "border-box"
                    }}
                />

                {errors.fullName && (
                    <p style={{ color: "red", marginTop: 0 }}>
                        {errors.fullName}
                    </p>
                )}

                {/* Email */}
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: 5,
                        padding: 10,
                        boxSizing: "border-box"
                    }}
                />

                {errors.email && (
                    <p style={{ color: "red", marginTop: 0 }}>
                        {errors.email}
                    </p>
                )}

                {/* Password */}
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: 5,
                        padding: 10,
                        boxSizing: "border-box"
                    }}
                />

                {errors.password && (
                    <p style={{ color: "red", marginTop: 0 }}>
                        {errors.password}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: 10,
                        marginTop: 10
                    }}
                >
                    {loading ? "Registering..." : "Register"}
                </button>

            </form>

            <p>
                Already have an account?{" "}
                <Link to="/login">Login</Link>
            </p>

        </div>
    );
}