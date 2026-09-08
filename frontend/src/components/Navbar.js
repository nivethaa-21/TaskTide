import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";
import { LogoutOutlined } from "@ant-design/icons";

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/");
    };

    return (
        <header className="tasktide-navbar">
            <div className="navbar-brand">
                <span className="navbar-brand-mark">T</span>

                <div>
                    <strong>TaskTide</strong>
                    <span>Project Management</span>
                </div>
            </div>

            <button
                className="navbar-logout"
                onClick={handleLogout}
            >
                <LogoutOutlined />
                <span>Logout</span>
            </button>
        </header>
    );
}