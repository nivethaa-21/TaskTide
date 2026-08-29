import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();

        if (!username || !fullName || !email || !password) {
            alert("Please fill all fields");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post("/api/users", {
                username: username,
                fullName: fullName,
                email: email,
                password: password
            });

            console.log("Registration successful:", response.data);

            alert("Registration successful! Please login.");

            navigate("/login");

        } catch (err) {

            console.error("Registration error:", err);

            if (err.response && err.response.data) {

                const message =
                    err.response.data.message ||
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

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: "10px",
                        padding: "10px"
                    }}
                />

                <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: "10px",
                        padding: "10px"
                    }}
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: "10px",
                        padding: "10px"
                    }}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                        width: "100%",
                        marginBottom: "10px",
                        padding: "10px"
                    }}
                />

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "10px"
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