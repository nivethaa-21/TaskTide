import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectList from "./pages/ProjectList";
import SprintBoard from "./pages/SprintBoard";
import TaskDetails from "./pages/TaskDetails";
import TeamManagement from "./pages/TeamManagement";
import Reports from "./pages/Reports";
import AdminDashboard from "./pages/AdminDashboard";

import MainLayout from "./layout/MainLayout";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/board/:id" element={<SprintBoard />} />
        <Route path="/task/:id" element={<TaskDetails />} />
        <Route path="/teams" element={<TeamManagement />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}