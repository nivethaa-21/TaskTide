import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ProtectedRoute({ children, allowedRoles }) {

    const location = useLocation();

    const { isAuthenticated } = useSelector(
        (state) => state.auth
    );

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/"
                replace
                state={{ from: location }}
            />
        );
    }

    // Read the currently logged-in user
    let user = null;

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            user = JSON.parse(storedUser);
        }
    } catch (error) {
        console.error("Unable to read logged-in user:", error);
    }

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    // If this route has role restrictions,
    // check whether the current user is allowed.
    if (
        Array.isArray(allowedRoles) &&
        allowedRoles.length > 0 &&
        !allowedRoles.includes(role)
    ) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}