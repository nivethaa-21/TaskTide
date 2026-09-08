import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LogoutOutlined } from "@ant-design/icons";

import { logout } from "../store/authSlice";

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate("/");
    };

    return (
        <header className="tasktide-navbar">

            <div className="navbar-title">
                <div className="navbar-mark">
                    T
                </div>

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
                Logout
            </button>

        </header>
    );
}