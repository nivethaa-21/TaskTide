import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/Layout.css";

export default function MainLayout() {
    return (
        <div className="tasktide-shell">

            {/* Left workspace rail */}
            <Sidebar />

            {/* Main application area */}
            <div className="tasktide-workspace">

                {/* Top command bar */}
                <Navbar />

                {/* Page content */}
                <main className="tasktide-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}