import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectList from "./pages/ProjectList";
import SprintBoard from "./pages/SprintBoard";
import TaskDetails from "./pages/TaskDetails";
import Reports from "./pages/Reports";
import TeamManagement from "./pages/TeamManagement";
import AdminDashboard from "./pages/AdminDashboard";

import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

export default function AppRoutes() {

    return (

        <Routes>

            {/* ================= PUBLIC ROUTES ================= */}

            {/* Default page */}
            <Route
                path="/"
                element={<Login />}
            />

            {/* Login page */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* Registration page */}
            <Route
                path="/register"
                element={<Register />}
            />


            {/* ================= PROTECTED ROUTES ================= */}

            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >

                {/* Dashboard */}
                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                {/* Projects */}
                <Route
                    path="/projects"
                    element={<ProjectList />}
                />

                {/* Sprint Board */}
                <Route
                    path="/board/:id"
                    element={<SprintBoard />}
                />

                {/* Task Details */}
                <Route
                    path="/task/:id"
                    element={<TaskDetails />}
                />

                {/* Reports */}
                <Route
                    path="/reports"
                    element={<Reports />}
                />

                {/* Team Management */}
                <Route
                    path="/teams"
                    element={<TeamManagement />}
                />

                {/* Admin Dashboard */}
                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

            </Route>

        </Routes>
    );
}