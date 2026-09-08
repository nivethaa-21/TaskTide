import React, { useEffect, useMemo, useState } from "react";
import {
    ProjectOutlined,
    CheckCircleOutlined,
    TeamOutlined,
    FileDoneOutlined,
    ArrowRightOutlined,
    ClockCircleOutlined,
    CalendarOutlined,
    ReloadOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                projectsResponse,
                tasksResponse,
                usersResponse,
                sprintsResponse
            ] = await Promise.all([
                api.get("/projects"),
                api.get("/tasks"),
                api.get("/users"),
                api.get("/sprints")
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

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );
        } catch (err) {
            console.error("Dashboard loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    /* =====================================================
       TASK COUNTS
       ===================================================== */

    const taskCounts = useMemo(() => {
        const counts = {
            todo: 0,
            inProgress: 0,
            review: 0,
            done: 0
        };

        tasks.forEach((task) => {
            const status = String(task.status || "").toUpperCase();

            if (status === "TODO") {
                counts.todo++;
            } else if (
                status === "IN_PROGRESS" ||
                status === "IN PROGRESS"
            ) {
                counts.inProgress++;
            } else if (status === "REVIEW") {
                counts.review++;
            } else if (status === "DONE") {
                counts.done++;
            }
        });

        return counts;
    }, [tasks]);

    const openTasks = useMemo(
        () => tasks.filter(
            (task) => String(task.status || "").toUpperCase() !== "DONE"
        ).length,
        [tasks]
    );

    const totalTasks = tasks.length;

    const completionRate =
        totalTasks > 0
            ? Math.round((taskCounts.done / totalTasks) * 100)
            : 0;

    /* =====================================================
       CURRENT SPRINT
       ===================================================== */

    const currentSprint = useMemo(() => {
        if (sprints.length === 0) {
            return null;
        }

        const today = new Date();

        const activeSprint = sprints.find((sprint) => {
            if (!sprint.startDate || !sprint.endDate) {
                return false;
            }

            const start = new Date(sprint.startDate);
            const end = new Date(sprint.endDate);

            return today >= start && today <= end;
        });

        if (activeSprint) {
            return activeSprint;
        }

        return [...sprints].sort((a, b) => {
            return (
                new Date(b.startDate || 0) -
                new Date(a.startDate || 0)
            );
        })[0];
    }, [sprints]);

    /* =====================================================
       CURRENT SPRINT TASKS
       ===================================================== */

    const currentSprintTasks = useMemo(() => {
        if (!currentSprint) {
            return [];
        }

        return tasks.filter(
            (task) =>
                String(task.sprint?.id) === String(currentSprint.id)
        );
    }, [tasks, currentSprint]);

    const sprintDoneCount = currentSprintTasks.filter(
        (task) =>
            String(task.status || "").toUpperCase() === "DONE"
    ).length;

    const sprintProgress =
        currentSprintTasks.length > 0
            ? Math.round(
                (sprintDoneCount / currentSprintTasks.length) * 100
            )
            : 0;

    const sprintTaskCounts = useMemo(() => {
        const counts = {
            todo: 0,
            inProgress: 0,
            review: 0,
            done: 0
        };

        currentSprintTasks.forEach((task) => {
            const status = String(task.status || "").toUpperCase();

            if (status === "TODO") {
                counts.todo++;
            } else if (
                status === "IN_PROGRESS" ||
                status === "IN PROGRESS"
            ) {
                counts.inProgress++;
            } else if (status === "REVIEW") {
                counts.review++;
            } else if (status === "DONE") {
                counts.done++;
            }
        });

        return counts;
    }, [currentSprintTasks]);

    /* =====================================================
       RECENT TASKS
       ===================================================== */

    const recentTasks = useMemo(() => {
        return [...tasks]
            .sort((a, b) => {
                const dateA =
                    new Date(a.dueDate || 0).getTime();

                const dateB =
                    new Date(b.dueDate || 0).getTime();

                return dateB - dateA;
            })
            .slice(0, 3);
    }, [tasks]);

    const getProjectName = (task) => {
        return (
            task.sprint?.project?.name ||
            "Project"
        );
    };

    const getStatusIcon = (status) => {
        const value = String(status || "").toUpperCase();

        if (value === "DONE") {
            return <CheckCircleOutlined />;
        }

        if (value === "REVIEW") {
            return <CalendarOutlined />;
        }

        return <FileDoneOutlined />;
    };

    const getStatusText = (status) => {
        const value = String(status || "").toUpperCase();

        if (value === "DONE") {
            return "Task completed";
        }

        if (value === "IN_PROGRESS") {
            return "Task in progress";
        }

        if (value === "REVIEW") {
            return "Task under review";
        }

        return "Task planned";
    };

    /* =====================================================
       METRICS
       ===================================================== */

    const metrics = [
        {
            label: "Projects",
            value: projects.length,
            note: `${projects.length === 1 ? "1 project" : `${projects.length} projects`} in workspace`,
            icon: <ProjectOutlined />
        },
        {
            label: "Open tasks",
            value: openTasks,
            note: `${totalTasks} total tasks`,
            icon: <FileDoneOutlined />
        },
        {
            label: "Completed",
            value: taskCounts.done,
            note: `${completionRate}% completion`,
            icon: <CheckCircleOutlined />
        },
        {
            label: "Members",
            value: users.length,
            note: "Workspace members",
            icon: <TeamOutlined />
        }
    ];

    /* =====================================================
       OPEN SPRINT
       ===================================================== */

    const openSprint = () => {
        if (!currentSprint?.project?.id) {
            return;
        }

        navigate(`/board/${currentSprint.project.id}`);
    };

    /* =====================================================
       RENDER
       ===================================================== */

    return (
        <div className="dashboard-page">

            {/* HEADER */}

            <section className="dashboard-header">

                <div>
                    <span className="dashboard-eyebrow">
                        WORKSPACE
                    </span>

                    <h1>
                        Good morning.
                    </h1>

                    <p>
                        Here's a quick look at what is happening
                        across your workspace.
                    </p>
                </div>

                <button
                    className="dashboard-refresh"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    <ReloadOutlined spin={loading} />
                    Refresh
                </button>

            </section>


            {/* ERROR */}

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* METRICS */}

            <section className="dashboard-metrics">

                {metrics.map((item) => (

                    <div
                        className="metric-card"
                        key={item.label}
                    >

                        <div className="metric-icon">
                            {item.icon}
                        </div>

                        <div className="metric-content">

                            <span>
                                {item.label}
                            </span>

                            <strong>
                                {loading ? "—" : item.value}
                            </strong>

                            <small>
                                {item.note}
                            </small>

                        </div>

                    </div>

                ))}

            </section>


            {/* MAIN GRID */}

            <section className="dashboard-main-grid">

                {/* CURRENT SPRINT */}

                <div className="sprint-card">

                    <div className="panel-heading">

                        <div>
                            <span>
                                CURRENT SPRINT
                            </span>

                            <h2>
                                {currentSprint
                                    ? currentSprint.name
                                    : "No active sprint"}
                            </h2>
                        </div>

                        {currentSprint && (
                            <div className="sprint-status">
                                {sprintProgress >= 70
                                    ? "ON TRACK"
                                    : "IN PROGRESS"}
                            </div>
                        )}

                    </div>


                    <p className="sprint-description">

                        {currentSprint
                            ? `${currentSprintTasks.length} task${currentSprintTasks.length === 1 ? "" : "s"} currently belong to this sprint.`
                            : "Create a sprint for one of your projects to start tracking sprint progress."}

                    </p>


                    <div className="sprint-progress">

                        <div className="progress-heading">

                            <span>
                                Overall progress
                            </span>

                            <strong>
                                {sprintProgress}%
                            </strong>

                        </div>

                        <div className="progress-bar">

                            <div
                                className="progress-value"
                                style={{
                                    width: `${sprintProgress}%`
                                }}
                            />

                        </div>

                    </div>


                    <div className="sprint-breakdown">

                        <div>
                            <strong>
                                {sprintTaskCounts.todo}
                            </strong>
                            <span>
                                Planned
                            </span>
                        </div>

                        <div>
                            <strong>
                                {sprintTaskCounts.inProgress}
                            </strong>
                            <span>
                                In progress
                            </span>
                        </div>

                        <div>
                            <strong>
                                {sprintTaskCounts.review}
                            </strong>
                            <span>
                                Review
                            </span>
                        </div>

                        <div>
                            <strong>
                                {sprintTaskCounts.done}
                            </strong>
                            <span>
                                Done
                            </span>
                        </div>

                    </div>


                    <button
                        className="sprint-button"
                        onClick={openSprint}
                        disabled={!currentSprint?.project?.id}
                    >
                        Open sprint
                        <ArrowRightOutlined />
                    </button>

                </div>


                {/* RECENT ACTIVITY */}

                <div className="activity-card">

                    <div className="panel-heading">

                        <div>
                            <span>
                                RECENT
                            </span>

                            <h2>
                                Activity
                            </h2>
                        </div>

                        <ClockCircleOutlined />

                    </div>


                    <div className="activity-list">

                        {recentTasks.length === 0 ? (

                            <div className="dashboard-empty">
                                No tasks available yet.
                            </div>

                        ) : (

                            recentTasks.map((task) => (

                                <div
                                    className="activity-row"
                                    key={task.id}
                                >

                                    <div className="activity-icon">
                                        {getStatusIcon(task.status)}
                                    </div>

                                    <div className="activity-text">

                                        <strong>
                                            {getStatusText(task.status)}
                                        </strong>

                                        <span>
                                            {task.title} · {getProjectName(task)}
                                        </span>

                                    </div>

                                    <time>
                                        {task.dueDate || "—"}
                                    </time>

                                </div>

                            ))

                        )}

                    </div>

                </div>

            </section>


            {/* WORKFLOW */}

            <section className="workflow-card">

                <div className="workflow-heading">

                    <div>
                        <span>
                            WORKFLOW
                        </span>

                        <h2>
                            Task progress
                        </h2>
                    </div>

                    <span className="workflow-total">
                        {totalTasks} {totalTasks === 1 ? "task" : "tasks"}
                    </span>

                </div>


                {totalTasks === 0 ? (

                    <div className="dashboard-empty">
                        No tasks available.
                    </div>

                ) : (

                    <div className="workflow-track">

                        {taskCounts.todo > 0 && (
                            <div
                                className="workflow-segment planned"
                                style={{
                                    flex: taskCounts.todo
                                }}
                            >
                                <strong>
                                    {taskCounts.todo}
                                </strong>

                                <span>
                                    Planned
                                </span>
                            </div>
                        )}

                        {taskCounts.inProgress > 0 && (
                            <div
                                className="workflow-segment progress"
                                style={{
                                    flex: taskCounts.inProgress
                                }}
                            >
                                <strong>
                                    {taskCounts.inProgress}
                                </strong>

                                <span>
                                    In progress
                                </span>
                            </div>
                        )}

                        {taskCounts.review > 0 && (
                            <div
                                className="workflow-segment review"
                                style={{
                                    flex: taskCounts.review
                                }}
                            >
                                <strong>
                                    {taskCounts.review}
                                </strong>

                                <span>
                                    Review
                                </span>
                            </div>
                        )}

                        {taskCounts.done > 0 && (
                            <div
                                className="workflow-segment done"
                                style={{
                                    flex: taskCounts.done
                                }}
                            >
                                <strong>
                                    {taskCounts.done}
                                </strong>

                                <span>
                                    Done
                                </span>
                            </div>
                        )}

                    </div>

                )}

            </section>

        </div>
    );
}