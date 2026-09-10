import React, { useEffect, useMemo, useState } from "react";
import {
    UserOutlined,
    ProjectOutlined,
    TeamOutlined,
    CheckSquareOutlined,
    SafetyOutlined,
    ArrowRightOutlined,
    ReloadOutlined,
    WarningOutlined,
    DatabaseOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const storedUser = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    }, []);

    const role = String(storedUser?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const displayName =
        storedUser?.fullName ||
        storedUser?.username ||
        "Administrator";

    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                usersResponse,
                projectsResponse,
                sprintsResponse,
                tasksResponse
            ] = await Promise.all([
                api.get("/users"),
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks")
            ]);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );
        } catch (err) {
            console.error("Dashboard loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load workspace information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    /*
     * ---------------------------------------------------------
     * REAL SYSTEM METRICS
     * ---------------------------------------------------------
     */

    const adminCount = users.filter(
        user =>
            String(user.role || "")
                .replace("ROLE_", "")
                .toUpperCase() === "ADMIN"
    ).length;

    const managerCount = users.filter(
        user =>
            String(user.role || "")
                .replace("ROLE_", "")
                .toUpperCase() === "MANAGER"
    ).length;

    const memberCount = users.filter(
        user =>
            String(user.role || "")
                .replace("ROLE_", "")
                .toUpperCase() === "MEMBER"
    ).length;

    const completedTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "DONE" ||
            status === "COMPLETED"
        );
    }).length;

    const activeTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "IN_PROGRESS" ||
            status === "IN PROGRESS" ||
            status === "REVIEW"
        );
    }).length;

    const pendingTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "TODO" ||
            status === "PENDING" ||
            status === "OPEN"
        );
    }).length;

    const completionRate =
        tasks.length > 0
            ? Math.round((completedTasks / tasks.length) * 100)
            : 0;

    const roleTotal =
        adminCount +
        managerCount +
        memberCount;

    const rolePercentage = (count) =>
        roleTotal > 0
            ? Math.round((count / roleTotal) * 100)
            : 0;

    /*
     * ---------------------------------------------------------
     * PROJECT HEALTH
     * ---------------------------------------------------------
     */

    const projectHealth = projects.map(project => {
        const projectId = project.id;

        const projectTasks = tasks.filter(task => {
            const taskProjectId =
                task.project?.id ??
                task.projectId;

            return String(taskProjectId) === String(projectId);
        });

        const done = projectTasks.filter(task => {
            const status = String(task.status || "").toUpperCase();

            return (
                status === "DONE" ||
                status === "COMPLETED"
            );
        }).length;

        const progress =
            projectTasks.length > 0
                ? Math.round(
                    (done / projectTasks.length) * 100
                )
                : 0;

        return {
            ...project,
            taskCount: projectTasks.length,
            progress
        };
    });

    const healthyProjects = projectHealth.filter(
        project => project.progress >= 70
    ).length;

    const attentionProjects = projectHealth.filter(
        project =>
            project.taskCount > 0 &&
            project.progress < 40
    ).length;

    /*
     * ---------------------------------------------------------
     * RECENT USERS
     * ---------------------------------------------------------
     */

    const recentUsers = [...users]
        .reverse()
        .slice(0, 5);

    /*
     * ---------------------------------------------------------
     * ROLE-BASED REDIRECTION
     *
     * For now Admin receives the new Control Center.
     * Manager and Member will get their own completely
     * different dashboards in the next steps.
     * ---------------------------------------------------------
     */

    if (role !== "ADMIN") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-simple-state">
                    <div className="dashboard-simple-icon">
                        <SafetyOutlined />
                    </div>

                    <h2>
                        Workspace loading
                    </h2>

                    <p>
                        Your role-specific workspace is being prepared.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-page admin-control-page">

            {/* =================================================
                HEADER
            ================================================= */}

            <section className="admin-control-header">

                <div>
                    <div className="admin-eyebrow">
                        <span className="admin-eyebrow-dot" />
                        ADMINISTRATOR ACCESS
                    </div>

                    <h1>
                        Control Center
                    </h1>

                    <p>
                        Welcome back, {displayName}. Here's the
                        current state of your TaskTide workspace.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-button"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    <ReloadOutlined
                        spin={loading}
                    />

                    {loading ? "Refreshing" : "Refresh"}
                </button>

            </section>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
                <div className="admin-error-banner">
                    <WarningOutlined />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={loadDashboard}
                    >
                        Try again
                    </button>
                </div>
            )}


            {/* =================================================
                SYSTEM PULSE
            ================================================= */}

            <section className="admin-pulse-grid">

                <div className="admin-pulse-main">

                    <div className="pulse-heading">
                        <span>
                            <ThunderboltOutlined />
                        </span>

                        <div>
                            <small>
                                WORKSPACE PULSE
                            </small>

                            <h2>
                                System overview
                            </h2>
                        </div>
                    </div>

                    <div className="pulse-metrics">

                        <div className="pulse-metric">
                            <span className="pulse-icon">
                                <UserOutlined />
                            </span>

                            <div>
                                <strong>
                                    {loading ? "—" : users.length}
                                </strong>

                                <small>
                                    Users
                                </small>
                            </div>
                        </div>

                        <div className="pulse-metric">
                            <span className="pulse-icon">
                                <ProjectOutlined />
                            </span>

                            <div>
                                <strong>
                                    {loading ? "—" : projects.length}
                                </strong>

                                <small>
                                    Projects
                                </small>
                            </div>
                        </div>

                        <div className="pulse-metric">
                            <span className="pulse-icon">
                                <CheckSquareOutlined />
                            </span>

                            <div>
                                <strong>
                                    {loading ? "—" : tasks.length}
                                </strong>

                                <small>
                                    Tasks
                                </small>
                            </div>
                        </div>

                        <div className="pulse-metric">
                            <span className="pulse-icon">
                                <TeamOutlined />
                            </span>

                            <div>
                                <strong>
                                    {loading ? "—" : sprints.length}
                                </strong>

                                <small>
                                    Sprints
                                </small>
                            </div>
                        </div>

                    </div>

                </div>


                {/* SYSTEM HEALTH */}

                <div className="admin-health-panel">

                    <div className="health-title">
                        <DatabaseOutlined />

                        <span>
                            SYSTEM HEALTH
                        </span>
                    </div>

                    <div className="health-status">
                        <span className="health-indicator" />

                        <strong>
                            Operational
                        </strong>
                    </div>

                    <p>
                        Workspace services are responding
                        normally.
                    </p>

                    <div className="health-line">
                        <span />
                    </div>

                </div>

            </section>


            {/* =================================================
                MAIN GRID
            ================================================= */}

            <section className="admin-main-grid">

                {/* =================================================
                    ACCESS MATRIX
                ================================================= */}

                <div className="admin-panel access-panel">

                    <div className="admin-panel-heading">

                        <div>
                            <small>
                                ACCESS STRUCTURE
                            </small>

                            <h2>
                                Role distribution
                            </h2>
                        </div>

                        <TeamOutlined />
                    </div>

                    <div className="role-distribution">

                        <div className="role-row">

                            <div className="role-row-label">
                                <span className="role-marker admin-marker" />

                                <span>
                                    Administrators
                                </span>

                                <strong>
                                    {adminCount}
                                </strong>
                            </div>

                            <div className="role-bar">
                                <span
                                    style={{
                                        width: `${rolePercentage(
                                            adminCount
                                        )}%`
                                    }}
                                />
                            </div>

                            <small>
                                {rolePercentage(adminCount)}%
                            </small>

                        </div>


                        <div className="role-row">

                            <div className="role-row-label">
                                <span className="role-marker manager-marker" />

                                <span>
                                    Managers
                                </span>

                                <strong>
                                    {managerCount}
                                </strong>
                            </div>

                            <div className="role-bar">
                                <span
                                    style={{
                                        width: `${rolePercentage(
                                            managerCount
                                        )}%`
                                    }}
                                />
                            </div>

                            <small>
                                {rolePercentage(managerCount)}%
                            </small>

                        </div>


                        <div className="role-row">

                            <div className="role-row-label">
                                <span className="role-marker member-marker" />

                                <span>
                                    Members
                                </span>

                                <strong>
                                    {memberCount}
                                </strong>
                            </div>

                            <div className="role-bar">
                                <span
                                    style={{
                                        width: `${rolePercentage(
                                            memberCount
                                        )}%`
                                    }}
                                />
                            </div>

                            <small>
                                {rolePercentage(memberCount)}%
                            </small>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="panel-link"
                        onClick={() => navigate("/teams")}
                    >
                        Manage access

                        <ArrowRightOutlined />
                    </button>

                </div>


                {/* =================================================
                    DELIVERY HEALTH
                ================================================= */}

                <div className="admin-panel delivery-panel">

                    <div className="admin-panel-heading">

                        <div>
                            <small>
                                DELIVERY OVERVIEW
                            </small>

                            <h2>
                                Workspace health
                            </h2>
                        </div>

                        <ProjectOutlined />

                    </div>


                    <div className="delivery-score">

                        <div className="score-circle">

                            <span>
                                {completionRate}%
                            </span>

                            <small>
                                completion
                            </small>

                        </div>

                        <div className="delivery-copy">

                            <strong>
                                {completedTasks} completed
                            </strong>

                            <p>
                                {activeTasks} active tasks and{" "}
                                {pendingTasks} waiting to begin.
                            </p>

                        </div>

                    </div>


                    <div className="delivery-breakdown">

                        <div>
                            <span>
                                Healthy projects
                            </span>

                            <strong>
                                {healthyProjects}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Need attention
                            </span>

                            <strong>
                                {attentionProjects}
                            </strong>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="panel-link"
                        onClick={() => navigate("/projects")}
                    >
                        View projects

                        <ArrowRightOutlined />
                    </button>

                </div>

            </section>


            {/* =================================================
                PROJECT LANDSCAPE
            ================================================= */}

            <section className="admin-project-section">

                <div className="admin-section-heading">

                    <div>
                        <small>
                            WORKSPACE LANDSCAPE
                        </small>

                        <h2>
                            Project activity
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/projects")}
                    >
                        All projects
                        <ArrowRightOutlined />
                    </button>

                </div>


                {projectHealth.length === 0 ? (

                    <div className="admin-empty-state">
                        <ProjectOutlined />

                        <strong>
                            No projects yet
                        </strong>

                        <p>
                            Create a project to start
                            monitoring workspace delivery.
                        </p>

                    </div>

                ) : (

                    <div className="project-landscape">

                        {projectHealth
                            .slice(0, 4)
                            .map(project => (

                                <button
                                    type="button"
                                    key={project.id}
                                    className="project-landscape-item"
                                    onClick={() =>
                                        navigate(
                                            `/board/${project.id}`
                                        )
                                    }
                                >

                                    <div className="project-item-top">

                                        <div className="project-item-symbol">
                                            <ProjectOutlined />
                                        </div>

                                        <ArrowRightOutlined />

                                    </div>

                                    <h3>
                                        {project.name ||
                                            project.title ||
                                            `Project ${project.id}`}
                                    </h3>

                                    <p>
                                        {project.taskCount} task
                                        {project.taskCount === 1
                                            ? ""
                                            : "s"}
                                    </p>

                                    <div className="project-progress">

                                        <span>
                                            <i
                                                style={{
                                                    width: `${project.progress}%`
                                                }}
                                            />
                                        </span>

                                        <strong>
                                            {project.progress}%
                                        </strong>

                                    </div>

                                </button>

                            ))}

                    </div>

                )}

            </section>


            {/* =================================================
                RECENT ACCESS
            ================================================= */}

            <section className="admin-access-section">

                <div className="admin-section-heading">

                    <div>
                        <small>
                            PEOPLE
                        </small>

                        <h2>
                            Workspace access
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/teams")}
                    >
                        Manage users
                        <ArrowRightOutlined />
                    </button>

                </div>


                <div className="access-list">

                    {recentUsers.length === 0 ? (

                        <div className="admin-empty-state compact">
                            <UserOutlined />

                            <span>
                                No users found.
                            </span>
                        </div>

                    ) : (

                        recentUsers.map(user => {

                            const userRole =
                                String(user.role || "")
                                    .replace("ROLE_", "")
                                    .toUpperCase();

                            return (
                                <div
                                    className="access-user"
                                    key={user.id}
                                >

                                    <div className="access-avatar">
                                        {(
                                            user.fullName ||
                                            user.username ||
                                            "U"
                                        )
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="access-user-info">

                                        <strong>
                                            {user.fullName ||
                                                user.username ||
                                                "Unnamed user"}
                                        </strong>

                                        <span>
                                            {user.email ||
                                                "No email available"}
                                        </span>

                                    </div>

                                    <span
                                        className={`access-role role-${userRole.toLowerCase()}`}
                                    >
                                        {userRole || "MEMBER"}
                                    </span>

                                </div>
                            );
                        })

                    )}

                </div>

            </section>

        </div>
    );
}