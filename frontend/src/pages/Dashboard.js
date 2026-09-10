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
        } catch {
            return null;
        }
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    if (role === "ADMIN") {
        return <AdminDashboardView />;
    }

    if (role === "MANAGER") {
        return <ManagerDashboardView />;
    }

    if (role === "MEMBER") {
        return <MemberDashboardView />;
    }

    return (
        <div style={{ padding: "40px" }}>
            Unable to determine workspace role.
        </div>
    );
}