import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/Layout.css";

export default function MainLayout() {
    return (
        <div className="tasktide-layout">
            <Sidebar />

            <div className="tasktide-main">
                <Navbar />

                <main className="tasktide-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}