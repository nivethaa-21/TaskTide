import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectList from "./pages/ProjectList";
import SprintBoard from "./pages/SprintBoard";
import TaskDetails from "./pages/TaskDetails";
import Reports from "./pages/Reports";
import TeamManagement from "./pages/TeamManagement";
import AdminDashboardView from "./pages/AdminDashboardView";

import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

export default function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Application */}
            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                {/* Main Dashboard */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER",
                            ]}
                        >
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Projects */}
                <Route
                    path="/projects"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER",
                            ]}
                        >
                            <ProjectList />
                        </ProtectedRoute>
                    }
                />

                {/* Sprint Board */}
                <Route
                    path="/board/:id"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER",
                            ]}
                        >
                            <SprintBoard />
                        </ProtectedRoute>
                    }
                />

                {/* Task Details */}
                <Route
                    path="/task/:id"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER",
                            ]}
                        >
                            <TaskDetails />
                        </ProtectedRoute>
                    }
                />

                {/* Reports */}
                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                            ]}
                        >
                            <Reports />
                        </ProtectedRoute>
                    }
                />

                {/* Teams */}
                <Route
                    path="/teams"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <TeamManagement />
                        </ProtectedRoute>
                    }
                />

                {/* Direct Admin Control Center */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["ADMIN"]}>
                            <AdminDashboardView />
                        </ProtectedRoute>
                    }
                />
            </Route>
        </Routes>
    );
}