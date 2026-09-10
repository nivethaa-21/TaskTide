import React, { useMemo } from "react";

import AdminDashboardView from "./AdminDashboardView";
import ManagerDashboardView from "./ManagerDashboardView";
import MemberDashboardView from "./MemberDashboardView";

export default function Dashboard() {

    const user = useMemo(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch (error) {
            console.error(
                "Unable to read logged-in user:",
                error
            );

            return null;
        }
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .trim()
        .toUpperCase();

    /*
     * ROLE-BASED DASHBOARD
     */

    if (role === "ADMIN") {
        return <AdminDashboardView />;
    }

    if (role === "MANAGER") {
        return <ManagerDashboardView />;
    }

    if (role === "MEMBER") {
        return <MemberDashboardView />;
    }

    /*
     * Fallback
     *
     * If the role is missing or invalid,
     * show a simple message instead of
     * rendering the wrong dashboard.
     */

    return (
        <div
            style={{
                minHeight: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px",
                background: "#f7f1f2",
                color: "#351d2d",
            }}
        >
            <div
                style={{
                    textAlign: "center",
                    background: "#fffaf8",
                    border: "1px solid #ead6dc",
                    borderRadius: "16px",
                    padding: "30px 40px",
                    maxWidth: "500px",
                }}
            >
                <h2>
                    Unable to determine your role
                </h2>

                <p>
                    Please log out and log in again.
                </p>
            </div>
        </div>
    );
}