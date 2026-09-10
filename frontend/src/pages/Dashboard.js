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
       LOGGED-IN USER
       ===================================================== */

    const user = useMemo(() => {
        try {
            const savedUser = localStorage.getItem("user");

            if (savedUser) {
                return JSON.parse(savedUser);
            }
        } catch (err) {
            console.error("Unable to read logged-in user:", err);
        }

        return {};
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    let displayName = "User";

    if (role === "ADMIN") {
        displayName = "Admin";
    } else if (user?.fullName?.trim()) {
        displayName = user.fullName.trim();
    } else if (user?.username?.trim()) {
        displayName = user.username.trim();
    }

    /* =====================================================
       LOAD REAL DATA
       ===================================================== */

    useEffect(() => {
        let mounted = true;

        const loadDashboard = async () => {
            setLoading(true);
            setError("");

            try {
                const [
                    projectsResponse,
                    tasksResponse,
                    sprintsResponse
                ] = await Promise.all([
                    api.get("/projects"),
                    api.get("/tasks"),
                    api.get("/sprints")
                ]);

                if (!mounted) {
                    return;
                }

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
            } catch (err) {
                console.error(
                    "Dashboard loading error:",
                    err
                );

                if (mounted) {
                    setError(
                        err?.response?.data?.message ||
                        "Unable to load workspace data."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            mounted = false;
        };
    }, []);

    /* =====================================================
       STATUS HELPERS
       ===================================================== */

    const normalizeStatus = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

    const isCompleted = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "COMPLETE"
        );
    };

    const isActive = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "PROGRESS"
        );
    };

    const isWaiting = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "TODO" ||
            status === "TO_DO" ||
            status === "PENDING" ||
            status === "OPEN" ||
            status === "BACKLOG"
        );
    };

    /* =====================================================
       PROJECT TASKS
       ===================================================== */

    const getProjectTasks = (projectId) => {
        return tasks.filter((task) => {
            const directProjectId =
                task?.project?.id ??
                task?.projectId;

            const sprintProjectId =
                task?.sprint?.project?.id ??
                task?.sprint?.projectId;

            return (
                String(directProjectId) === String(projectId) ||
                String(sprintProjectId) === String(projectId)
            );
        });
    };

    const getProjectProgress = (project) => {
        const projectTasks = getProjectTasks(
            project?.id
        );

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed =
            projectTasks.filter(isCompleted).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    /* =====================================================
       WORKSPACE TOTALS
       ===================================================== */

    const totalTasks = tasks.length;

    const completedTasks =
        tasks.filter(isCompleted).length;

    const activeTasks =
        tasks.filter(isActive).length;

    const waitingTasks =
        tasks.filter(isWaiting).length;

    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {
        const today = new Date();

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

                return (
                    today >= start &&
                    today <= end
                );
            }) || null
        );
    }, [sprints]);

    const activeSprintTasks = useMemo(() => {
        if (!activeSprint?.id) {
            return [];
        }

        return tasks.filter((task) => {
            const taskSprintId =
                task?.sprint?.id ??
                task?.sprintId;

            return (
                String(taskSprintId) ===
                String(activeSprint.id)
            );
        });
    }, [tasks, activeSprint]);

    const activeSprintCompleted =
        activeSprintTasks.filter(isCompleted).length;

    const activeSprintActive =
        activeSprintTasks.filter(isActive).length;

    const activeSprintWaiting =
        activeSprintTasks.filter(isWaiting).length;

    const activeSprintProgress =
        activeSprintTasks.length > 0
            ? Math.round(
                  (activeSprintCompleted /
                      activeSprintTasks.length) *
                      100
              )
            : 0;

    /* =====================================================
       PROJECTS TO DISPLAY
       ===================================================== */

    const visibleProjects = projects.slice(0, 6);

    const openProject = (id) => {
        if (id) {
            navigate(`/board/${id}`);
        }
    };

    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {
        return (
            <div className="overview-page">
                <div className="overview-loading">
                    <div className="loading-orbit">
                        <span></span>
                    </div>

                    <p>
                        Preparing your workspace...
                    </p>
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
                INTRO
               ================================================= */}

            <section className="overview-intro">

                <div className="intro-left">

                    <span className="overview-kicker">
                        TASKTIDE / WORKSPACE
                    </span>

                    <h1>
                        Good morning, {displayName}.
                    </h1>

                    <p>
                        Your workspace, projects and
                        delivery cycle — in one view.
                    </p>

                </div>

                <div className="intro-mark">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

            </section>


            {error && (
                <div className="overview-error">
                    {error}
                </div>
            )}


            {/* =================================================
                WORKSPACE HEADER
               ================================================= */}

            <section className="workspace-heading">

                <div>
                    <span>
                        YOUR WORKSPACE
                    </span>

                    <h2>
                        Project journey
                    </h2>
                </div>

                <div className="workspace-total">
                    <strong>
                        {projects.length
                            .toString()
                            .padStart(2, "0")}
                    </strong>

                    <span>
                        PROJECTS
                    </span>
                </div>

            </section>


            {/* =================================================
                PROJECT JOURNEY
               ================================================= */}

            <section className="project-journey">

                {visibleProjects.length === 0 ? (

                    <div className="journey-empty">
                        <div className="empty-symbol">
                            +
                        </div>

                        <div>
                            <strong>
                                Your workspace is empty
                            </strong>

                            <p>
                                Create your first project
                                to begin the journey.
                            </p>
                        </div>
                    </div>

                ) : (

                    visibleProjects.map(
                        (project, index) => {

                            const projectTasks =
                                getProjectTasks(
                                    project?.id
                                );

                            const progress =
                                getProjectProgress(
                                    project
                                );

                            return (
                                <button
                                    type="button"
                                    className="journey-project"
                                    key={
                                        project?.id ??
                                        index
                                    }
                                    onClick={() =>
                                        openProject(
                                            project?.id
                                        )
                                    }
                                >

                                    <div className="journey-index">
                                        {String(
                                            index + 1
                                        ).padStart(2, "0")}
                                    </div>


                                    <div className="journey-main">

                                        <div className="journey-title">

                                            <strong>
                                                {project?.name ||
                                                    project?.projectName ||
                                                    "Untitled Project"}
                                            </strong>

                                            <span>
                                                {
                                                    projectTasks.length
                                                }{" "}
                                                {projectTasks.length ===
                                                1
                                                    ? "task"
                                                    : "tasks"}
                                            </span>

                                        </div>


                                        <div className="journey-line">

                                            <div className="journey-track">
                                                <div
                                                    className="journey-fill"
                                                    style={{
                                                        width: `${progress}%`
                                                    }}
                                                />
                                            </div>

                                            <span>
                                                {progress}%
                                            </span>

                                        </div>

                                    </div>


                                    <div className="journey-arrow">
                                        ↗
                                    </div>

                                </button>
                            );
                        }
                    )

                )}

            </section>


            {/* =================================================
                DELIVERY SECTION
               ================================================= */}

            <section className="delivery-section">

                <div className="delivery-copy">

                    <span className="delivery-eyebrow">
                        CURRENT DELIVERY CYCLE
                    </span>

                    <h2>
                        {activeSprint?.name ||
                            activeSprint?.sprintName ||
                            "No active sprint"}
                    </h2>

                    {activeSprint ? (
                        <p>
                            {activeSprintTasks.length}{" "}
                            {activeSprintTasks.length ===
                            1
                                ? "task"
                                : "tasks"}{" "}
                            moving through this cycle.
                        </p>
                    ) : (
                        <p>
                            Start a sprint to begin
                            tracking delivery.
                        </p>
                    )}

                </div>


                <div className="delivery-progress">

                    <div className="delivery-progress-top">

                        <span>
                            DELIVERY
                        </span>

                        <strong>
                            {activeSprintProgress}%
                        </strong>

                    </div>

                    <div className="delivery-track">

                        <div
                            className="delivery-fill"
                            style={{
                                width: `${activeSprintProgress}%`
                            }}
                        />

                    </div>


                    <div className="delivery-breakdown">

                        <span>
                            <i className="done-dot"></i>
                            {activeSprintCompleted} completed
                        </span>

                        <span>
                            <i className="active-dot"></i>
                            {activeSprintActive} active
                        </span>

                        <span>
                            <i className="wait-dot"></i>
                            {activeSprintWaiting} waiting
                        </span>

                    </div>

                </div>


                <button
                    type="button"
                    className="delivery-action"
                    onClick={() => {
                        if (activeSprint?.id) {
                            const sprintProjectId =
                                activeSprint?.project?.id ??
                                activeSprint?.projectId;

                            if (sprintProjectId) {
                                navigate(
                                    `/board/${sprintProjectId}`
                                );
                            } else if (
                                projects[0]?.id
                            ) {
                                navigate(
                                    `/board/${projects[0].id}`
                                );
                            }
                        }
                    }}
                >
                    VIEW CYCLE
                    <span>→</span>
                </button>

            </section>


            {/* =================================================
                SMALL WORKSPACE LINE
               ================================================= */}

            <section className="workspace-line">

                <div>
                    <span>
                        TASKS IN WORKSPACE
                    </span>

                    <strong>
                        {totalTasks}
                    </strong>
                </div>

                <div className="line-separator"></div>

                <div>
                    <span>
                        COMPLETED
                    </span>

                    <strong>
                        {completedTasks}
                    </strong>
                </div>

                <div className="line-separator"></div>

                <div>
                    <span>
                        IN PROGRESS
                    </span>

                    <strong>
                        {activeTasks}
                    </strong>
                </div>

                <div className="line-separator"></div>

                <div>
                    <span>
                        WAITING
                    </span>

                    <strong>
                        {waitingTasks}
                    </strong>
                </div>

            </section>

        </div>
    );
}