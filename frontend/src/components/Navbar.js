import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/");
    };

    return (
        <div
            style={{
                height: "60px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 20px",
                background: "#1976d2",
                color: "white"
            }}
        >
            <h2>TaskTide Project Management</h2>

            <button onClick={handleLogout}>
                Logout
            </button>
        </div>
    );
}