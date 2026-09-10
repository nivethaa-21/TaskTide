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

            {/* =========================
                PUBLIC ROUTES
            ========================== */}

            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />


            {/* =========================
                PROTECTED APPLICATION
            ========================== */}

            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >

                {/* =========================
                    DASHBOARD
                    All roles
                ========================== */}

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER"
                            ]}
                        >
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    PROJECTS
                    All roles
                ========================== */}

                <Route
                    path="/projects"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER"
                            ]}
                        >
                            <ProjectList />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    SPRINT BOARD
                    Manager + Member
                    Admin can also access
                ========================== */}

                <Route
                    path="/board/:id"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER"
                            ]}
                        >
                            <SprintBoard />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    TASK DETAILS
                    All roles
                ========================== */}

                <Route
                    path="/task/:id"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER",
                                "MEMBER"
                            ]}
                        >
                            <TaskDetails />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    REPORTS
                    Admin + Manager
                ========================== */}

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "ADMIN",
                                "MANAGER"
                            ]}
                        >
                            <Reports />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    TEAM MANAGEMENT
                    Admin only
                ========================== */}

                <Route
                    path="/teams"
                    element={
                        <ProtectedRoute
                            allowedRoles={["ADMIN"]}
                        >
                            <TeamManagement />
                        </ProtectedRoute>
                    }
                />


                {/* =========================
                    ADMINISTRATION
                    Admin only
                ========================== */}

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute
                            allowedRoles={["ADMIN"]}
                        >
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

            </Route>

        </Routes>
    );
}