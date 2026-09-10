import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ProjectOutlined,
    RocketOutlined,
    TeamOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/AdminOverview.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const displayName =
        user?.fullName ||
        user?.username ||
        "Administrator";

    const loadData = async () => {
        try {
            setLoading(true);

            const [
                projectsResponse,
                tasksResponse,
                sprintsResponse,
                usersResponse
            ] = await Promise.all([
                api.get("/projects"),
                api.get("/tasks"),
                api.get("/sprints"),
                api.get("/users")
            ]);

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );
        } catch (error) {
            console.error("Admin dashboard error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    /*
     * ---------------------------------------------------------
     * TASK STATUS
     * ---------------------------------------------------------
     */

    const completedTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "DONE" ||
            status === "COMPLETED"
        );
    });

    const activeTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "IN_PROGRESS" ||
            status === "IN PROGRESS" ||
            status === "REVIEW"
        );
    });

    const pendingTasks = tasks.filter(task => {
        const status = String(task.status || "").toUpperCase();

        return (
            status === "TODO" ||
            status === "PENDING" ||
            status === "OPEN"
        );
    });

    const completionRate =
        tasks.length > 0
            ? Math.round(
                (completedTasks.length / tasks.length) * 100
            )
            : 0;

    /*
     * ---------------------------------------------------------
     * PROJECT PROGRESS
     * ---------------------------------------------------------
     */

    const projectProgress = projects.map(project => {
        const projectTasks = tasks.filter(task => {
            const taskProjectId =
                task.project?.id ??
                task.projectId;

            return String(taskProjectId) === String(project.id);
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

    const sortedProjects = [...projectProgress]
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 4);

    /*
     * ---------------------------------------------------------
     * ROLE COUNTS
     * ---------------------------------------------------------
     */

    const managerCount = users.filter(user =>
        String(user.role || "")
            .replace("ROLE_", "")
            .toUpperCase() === "MANAGER"
    ).length;

    const memberCount = users.filter(user =>
        String(user.role || "")
            .replace("ROLE_", "")
            .toUpperCase() === "MEMBER"
    ).length;

    /*
     * ---------------------------------------------------------
     * NON ADMIN
     * ---------------------------------------------------------
     */

    if (role !== "ADMIN") {
        return (
            <div className="overview-page">
                <div className="overview-simple">
                    <h2>Workspace</h2>
                    <p>Your role-specific dashboard is available.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="overview-page">

            {/* =================================================
                INTRO
            ================================================= */}

            <section className="overview-intro">

                <div>
                    <span className="overview-kicker">
                        TASKTIDE / WORKSPACE
                    </span>

                    <h1>
                        Good morning, {displayName}.
                    </h1>

                    <p>
                        Here's what is happening across your
                        workspace right now.
                    </p>
                </div>

                <button
                    type="button"
                    className="overview-admin-link"
                    onClick={() => navigate("/admin")}
                >
                    Administration
                    <ArrowRightOutlined />
                </button>

            </section>


            {/* =================================================
                COMMAND STRIP
            ================================================= */}

            <section className="overview-command">

                <div className="command-item">

                    <span className="command-icon">
                        <ProjectOutlined />
                    </span>

                    <div>
                        <small>PROJECTS</small>
                        <strong>
                            {loading ? "—" : projects.length}
                        </strong>
                    </div>

                </div>

                <div className="command-item">

                    <span className="command-icon">
                        <CheckCircleOutlined />
                    </span>

                    <div>
                        <small>COMPLETED</small>
                        <strong>
                            {loading
                                ? "—"
                                : completedTasks.length}
                        </strong>
                    </div>

                </div>

                <div className="command-item">

                    <span className="command-icon">
                        <ClockCircleOutlined />
                    </span>

                    <div>
                        <small>IN PROGRESS</small>
                        <strong>
                            {loading
                                ? "—"
                                : activeTasks.length}
                        </strong>
                    </div>

                </div>

                <div className="command-item">

                    <span className="command-icon">
                        <TeamOutlined />
                    </span>

                    <div>
                        <small>TEAM</small>
                        <strong>
                            {loading
                                ? "—"
                                : users.length}
                        </strong>
                    </div>

                </div>

            </section>


            {/* =================================================
                MAIN CONTENT
            ================================================= */}

            <section className="overview-grid">

                {/* PROJECTS */}

                <div className="overview-projects">

                    <div className="overview-section-head">

                        <div>
                            <span>WORKSPACE FLOW</span>
                            <h2>Projects in motion</h2>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/projects")}
                        >
                            Explore
                            <ArrowRightOutlined />
                        </button>

                    </div>

                    {sortedProjects.length === 0 ? (

                        <div className="overview-empty">
                            <ProjectOutlined />
                            <p>No projects available.</p>
                        </div>

                    ) : (

                        <div className="overview-project-list">

                            {sortedProjects.map(project => (

                                <button
                                    type="button"
                                    className="overview-project"
                                    key={project.id}
                                    onClick={() =>
                                        navigate(
                                            `/board/${project.id}`
                                        )
                                    }
                                >

                                    <div className="project-number">
                                        {String(project.id).padStart(
                                            2,
                                            "0"
                                        )}
                                    </div>

                                    <div className="project-info">

                                        <strong>
                                            {project.name ||
                                                project.title ||
                                                `Project ${project.id}`}
                                        </strong>

                                        <span>
                                            {project.taskCount} tasks
                                        </span>

                                    </div>

                                    <div className="project-progress-wrap">

                                        <div className="project-progress-bar">
                                            <span
                                                style={{
                                                    width: `${project.progress}%`
                                                }}
                                            />
                                        </div>

                                        <strong>
                                            {project.progress}%
                                        </strong>

                                    </div>

                                    <ArrowRightOutlined />

                                </button>

                            ))}

                        </div>

                    )}

                </div>


                {/* DELIVERY */}

                <div className="overview-delivery">

                    <div className="overview-section-head">

                        <div>
                            <span>DELIVERY SIGNAL</span>
                            <h2>Workspace rhythm</h2>
                        </div>

                        <ThunderboltOutlined />

                    </div>

                    <div className="rhythm-circle">

                        <div>
                            <strong>
                                {completionRate}%
                            </strong>

                            <span>
                                delivered
                            </span>
                        </div>

                    </div>

                    <div className="rhythm-summary">

                        <div>
                            <span>Completed</span>
                            <strong>
                                {completedTasks.length}
                            </strong>
                        </div>

                        <div>
                            <span>Active</span>
                            <strong>
                                {activeTasks.length}
                            </strong>
                        </div>

                        <div>
                            <span>Waiting</span>
                            <strong>
                                {pendingTasks.length}
                            </strong>
                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                LOWER AREA
            ================================================= */}

            <section className="overview-lower">

                {/* SPRINT SIGNAL */}

                <div className="signal-card">

                    <div className="signal-icon">
                        <RocketOutlined />
                    </div>

                    <div className="signal-content">

                        <span>CURRENT DELIVERY CYCLE</span>

                        <h2>
                            {sprints.length > 0
                                ? `${sprints.length} sprint${sprints.length === 1 ? "" : "s"} active in workspace`
                                : "No sprints created yet"}
                        </h2>

                        <p>
                            Keep projects moving by monitoring
                            sprint progress and task completion.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/projects")}
                    >
                        Open projects
                        <ArrowRightOutlined />
                    </button>

                </div>


                {/* TEAM SNAPSHOT */}

                <div className="team-snapshot">

                    <span>TEAM SNAPSHOT</span>

                    <div className="team-counts">

                        <div>
                            <strong>
                                {managerCount}
                            </strong>
                            <small>
                                Managers
                            </small>
                        </div>

                        <div>
                            <strong>
                                {memberCount}
                            </strong>
                            <small>
                                Members
                            </small>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/admin")}
                    >
                        Manage workspace
                        <ArrowRightOutlined />
                    </button>

                </div>

            </section>

        </div>
    );
}