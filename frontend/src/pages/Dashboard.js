import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/AdminOverview.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [sprints, setSprints] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /* =====================================================
       USER
       ===================================================== */

    const user = useMemo(() => {
        try {
            const stored = localStorage.getItem("user");
            return stored ? JSON.parse(stored) : {};
        } catch {
            return {};
        }
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const displayName =
        role === "ADMIN"
            ? "Admin"
            : user?.fullName ||
              user?.username ||
              "User";

    /* =====================================================
       DATA
       ===================================================== */

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    projectResponse,
                    taskResponse,
                    sprintResponse
                ] = await Promise.all([
                    api.get("/projects"),
                    api.get("/tasks"),
                    api.get("/sprints")
                ]);

                if (!active) return;

                setProjects(
                    Array.isArray(projectResponse.data)
                        ? projectResponse.data
                        : []
                );

                setTasks(
                    Array.isArray(taskResponse.data)
                        ? taskResponse.data
                        : []
                );

                setSprints(
                    Array.isArray(sprintResponse.data)
                        ? sprintResponse.data
                        : []
                );
            } catch (err) {
                console.error(err);

                if (active) {
                    setError(
                        err?.response?.data?.message ||
                        "Unable to load workspace data."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, []);

    /* =====================================================
       STATUS
       ===================================================== */

    const normalizeStatus = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

    const isDone = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "COMPLETE"
        );
    };

    const isProgress = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "PROGRESS"
        );
    };

    const isTodo = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "TODO" ||
            status === "TO_DO" ||
            status === "PENDING" ||
            status === "OPEN" ||
            status === "BACKLOG"
        );
    };

    const readableStatus = (task) => {
        const status = normalizeStatus(task?.status);

        if (isDone(task)) return "Done";
        if (isProgress(task)) return "In progress";
        if (isTodo(task)) return "To do";

        return (
            String(task?.status || "Pending")
                .replaceAll("_", " ")
                .toLowerCase()
                .replace(/\b\w/g, (char) =>
                    char.toUpperCase()
                )
        );
    };

    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {
        const now = new Date();

        return (
            sprints.find((sprint) => {
                if (
                    !sprint?.startDate ||
                    !sprint?.endDate
                ) {
                    return false;
                }

                const start = new Date(
                    `${sprint.startDate}T00:00:00`
                );

                const end = new Date(
                    `${sprint.endDate}T23:59:59`
                );

                return now >= start && now <= end;
            }) || null
        );
    }, [sprints]);

    /* =====================================================
       SPRINT TASKS
       ===================================================== */

    const sprintTasks = useMemo(() => {
        if (!activeSprint?.id) return [];

        return tasks.filter((task) => {
            const sprintId =
                task?.sprint?.id ??
                task?.sprintId;

            return (
                String(sprintId) ===
                String(activeSprint.id)
            );
        });
    }, [tasks, activeSprint]);

    const sprintCompleted =
        sprintTasks.filter(isDone).length;

    const sprintProgress =
        sprintTasks.length
            ? Math.round(
                  (sprintCompleted /
                      sprintTasks.length) *
                      100
              )
            : 0;

    const sprintActive =
        sprintTasks.filter(isProgress).length;

    const sprintWaiting =
        sprintTasks.filter(isTodo).length;

    /* =====================================================
       PROJECT TASKS
       ===================================================== */

    const projectTasks = (projectId) =>
        tasks.filter((task) => {
            const taskProjectId =
                task?.project?.id ??
                task?.projectId ??
                task?.sprint?.project?.id ??
                task?.sprint?.projectId;

            return (
                String(taskProjectId) ===
                String(projectId)
            );
        });

    const projectProgress = (projectId) => {
        const items = projectTasks(projectId);

        if (!items.length) return 0;

        return Math.round(
            (items.filter(isDone).length /
                items.length) *
                100
        );
    };

    /* =====================================================
       FOCUS TASKS
       ===================================================== */

    const focusTasks = useMemo(() => {
        const unfinished = tasks.filter(
            (task) => !isDone(task)
        );

        return unfinished.slice(0, 5);
    }, [tasks]);

    /* =====================================================
       DATE
       ===================================================== */

    const todayLabel = new Intl.DateTimeFormat(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    ).format(new Date());

    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {
        return (
            <div className="overview-page">
                <div className="professional-loading">
                    <span></span>
                    Loading workspace
                </div>
            </div>
        );
    }

    /* =====================================================
       PAGE
       ===================================================== */

    return (
        <div className="overview-page">

            {/* =================================================
               PAGE HEADER
               ================================================= */}

            <header className="dashboard-header">

                <div>
                    <div className="dashboard-breadcrumb">
                        WORKSPACE / OVERVIEW
                    </div>

                    <h1>
                        Good morning, {displayName}
                    </h1>

                    <p>
                        Here's the current state of your
                        workspace.
                    </p>
                </div>

                <div className="dashboard-header-right">

                    <span className="dashboard-date">
                        {todayLabel}
                    </span>

                    <button
                        type="button"
                        className="new-project-button"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        <span>+</span>
                        New project
                    </button>

                </div>

            </header>


            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* =================================================
               DELIVERY
               ================================================= */}

            <section className="delivery-overview">

                <div className="delivery-heading">

                    <div>
                        <span className="section-label">
                            DELIVERY
                        </span>

                        <h2>
                            {activeSprint?.name ||
                                activeSprint?.sprintName ||
                                "No active sprint"}
                        </h2>
                    </div>

                    <strong>
                        {sprintProgress}%
                    </strong>

                </div>


                <div className="delivery-bar">
                    <span
                        style={{
                            width: `${sprintProgress}%`
                        }}
                    />
                </div>


                <div className="delivery-meta">

                    <span>
                        <b>
                            {sprintCompleted}
                        </b>
                        completed
                    </span>

                    <span>
                        <b>
                            {sprintActive}
                        </b>
                        active
                    </span>

                    <span>
                        <b>
                            {sprintWaiting}
                        </b>
                        waiting
                    </span>

                    <button
                        type="button"
                        onClick={() => {
                            const projectId =
                                activeSprint?.project?.id ??
                                activeSprint?.projectId ??
                                projects[0]?.id;

                            if (projectId) {
                                navigate(
                                    `/board/${projectId}`
                                );
                            }
                        }}
                    >
                        Open sprint →
                    </button>

                </div>

            </section>


            {/* =================================================
               MAIN CONTENT
               ================================================= */}

            <section className="dashboard-main">

                {/* =================================================
                   MY WORK
                   ================================================= */}

                <div className="my-work">

                    <div className="content-heading">

                        <div>
                            <span className="section-label">
                                MY WORK
                            </span>

                            <h2>
                                Focus
                            </h2>
                        </div>

                        <span className="content-count">
                            {focusTasks.length} open
                        </span>

                    </div>


                    <div className="task-list">

                        {focusTasks.length === 0 ? (

                            <div className="empty-work">
                                <span>✓</span>

                                <div>
                                    <strong>
                                        Everything is clear
                                    </strong>

                                    <p>
                                        No unfinished tasks
                                        right now.
                                    </p>
                                </div>
                            </div>

                        ) : (

                            focusTasks.map(
                                (task, index) => {

                                    const status =
                                        readableStatus(task);

                                    const project =
                                        task?.project?.name ||
                                        task?.project?.projectName ||
                                        task?.projectName ||
                                        "Workspace";

                                    return (
                                        <button
                                            type="button"
                                            className="task-row"
                                            key={
                                                task?.id ??
                                                index
                                            }
                                            onClick={() => {
                                                if (
                                                    task?.id
                                                ) {
                                                    navigate(
                                                        `/task/${task.id}`
                                                    );
                                                }
                                            }}
                                        >

                                            <span
                                                className={`task-status ${status
                                                    .toLowerCase()
                                                    .replace(
                                                        /\s+/g,
                                                        "-"
                                                    )}`}
                                            >
                                                {isDone(task)
                                                    ? "✓"
                                                    : ""}
                                            </span>


                                            <span className="task-information">

                                                <strong>
                                                    {task?.title ||
                                                        task?.name ||
                                                        "Untitled task"}
                                                </strong>

                                                <small>
                                                    {project}
                                                </small>

                                            </span>


                                            <span className="task-state">
                                                {status}
                                            </span>

                                            <span className="task-arrow">
                                                →
                                            </span>

                                        </button>
                                    );
                                }
                            )

                        )}

                    </div>

                </div>


                {/* =================================================
                   WORKSPACE
                   ================================================= */}

                <aside className="workspace-overview">

                    <div className="content-heading">

                        <div>
                            <span className="section-label">
                                WORKSPACE
                            </span>

                            <h2>
                                Projects
                            </h2>
                        </div>

                        <span className="content-count">
                            {projects.length}
                        </span>

                    </div>


                    <div className="workspace-projects">

                        {projects.length === 0 ? (

                            <div className="empty-projects">
                                No projects yet.
                            </div>

                        ) : (

                            projects
                                .slice(0, 5)
                                .map(
                                    (
                                        project,
                                        index
                                    ) => {

                                        const progress =
                                            projectProgress(
                                                project?.id
                                            );

                                        const count =
                                            projectTasks(
                                                project?.id
                                            ).length;

                                        return (
                                            <button
                                                type="button"
                                                className="workspace-project"
                                                key={
                                                    project?.id ??
                                                    index
                                                }
                                                onClick={() => {
                                                    if (
                                                        project?.id
                                                    ) {
                                                        navigate(
                                                            `/board/${project.id}`
                                                        );
                                                    }
                                                }}
                                            >

                                                <span className="project-number">
                                                    {String(
                                                        index + 1
                                                    ).padStart(
                                                        2,
                                                        "0"
                                                    )}
                                                </span>


                                                <span className="project-details">

                                                    <strong>
                                                        {project?.name ||
                                                            project?.projectName ||
                                                            "Untitled project"}
                                                    </strong>

                                                    <small>
                                                        {count}{" "}
                                                        {count ===
                                                        1
                                                            ? "task"
                                                            : "tasks"}
                                                    </small>

                                                    <span className="mini-progress">
                                                        <i
                                                            style={{
                                                                width: `${progress}%`
                                                            }}
                                                        />
                                                    </span>

                                                </span>


                                                <span className="project-percent">
                                                    {progress}%
                                                </span>

                                            </button>
                                        );
                                    }
                                )

                        )}

                    </div>


                    <button
                        type="button"
                        className="view-projects"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        View all projects
                        <span>→</span>
                    </button>

                </aside>

            </section>


            {/* =================================================
               WORKSPACE ACTIVITY LINE
               ================================================= */}

            <section className="workspace-summary">

                <div className="summary-heading">
                    <span className="section-label">
                        WORKSPACE PULSE
                    </span>

                    <span>
                        Live from your workspace
                    </span>
                </div>

                <div className="summary-values">

                    <div>
                        <strong>
                            {projects.length}
                        </strong>

                        <span>
                            Projects
                        </span>
                    </div>

                    <div>
                        <strong>
                            {tasks.length}
                        </strong>

                        <span>
                            Total tasks
                        </span>
                    </div>

                    <div>
                        <strong>
                            {tasks.filter(isDone).length}
                        </strong>

                        <span>
                            Completed
                        </span>
                    </div>

                    <div>
                        <strong>
                            {tasks.filter(isProgress).length}
                        </strong>

                        <span>
                            In progress
                        </span>
                    </div>

                </div>

            </section>

        </div>
    );
}