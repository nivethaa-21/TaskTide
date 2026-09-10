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
            const storedUser = localStorage.getItem("user");
            return storedUser ? JSON.parse(storedUser) : {};
        } catch {
            return {};
        }
    }, []);

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const name =
        role === "ADMIN"
            ? "Admin"
            : user?.fullName ||
              user?.username ||
              "User";

    /* =====================================================
       LOAD WORKSPACE DATA
       ===================================================== */

    useEffect(() => {
        let mounted = true;

        const loadDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    projectsResponse,
                    tasksResponse,
                    sprintsResponse
                ] = await Promise.all([
                    api.get("/projects"),
                    api.get("/tasks"),
                    api.get("/sprints")
                ]);

                if (!mounted) return;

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

    const isInProgress = (task) => {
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

    const readableStatus = (task) => {
        if (isCompleted(task)) return "Completed";
        if (isInProgress(task)) return "In progress";
        if (isWaiting(task)) return "Waiting";

        return (
            String(task?.status || "Pending")
                .replaceAll("_", " ")
                .toLowerCase()
                .replace(/\b\w/g, (letter) =>
                    letter.toUpperCase()
                )
        );
    };

    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {
        const now = new Date();

        const runningSprint = sprints.find((sprint) => {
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
        });

        return (
            runningSprint ||
            sprints.find(
                (sprint) =>
                    String(
                        sprint?.status || ""
                    ).toUpperCase() === "ACTIVE"
            ) ||
            null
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

    const completedSprintTasks =
        sprintTasks.filter(isCompleted).length;

    const activeSprintTasks =
        sprintTasks.filter(isInProgress).length;

    const waitingSprintTasks =
        sprintTasks.filter(isWaiting).length;

    const sprintPercentage =
        sprintTasks.length > 0
            ? Math.round(
                  (completedSprintTasks /
                      sprintTasks.length) *
                      100
              )
            : 0;

    /* =====================================================
       PROJECT TASKS
       ===================================================== */

    const getProjectTasks = (projectId) => {
        return tasks.filter((task) => {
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
    };

    const getProjectProgress = (projectId) => {
        const projectTasks =
            getProjectTasks(projectId);

        if (!projectTasks.length) return 0;

        return Math.round(
            (projectTasks.filter(isCompleted)
                .length /
                projectTasks.length) *
                100
        );
    };

    /* =====================================================
       CURRENT WORK
       ===================================================== */

    const openTasks = useMemo(() => {
        return tasks
            .filter((task) => !isCompleted(task))
            .slice(0, 4);
    }, [tasks]);

    /* =====================================================
       RECENT COMPLETED WORK
       ===================================================== */

    const recentCompletedTasks = useMemo(() => {
        return tasks
            .filter(isCompleted)
            .slice(0, 4);
    }, [tasks]);

    /* =====================================================
       DATE
       ===================================================== */

    const formattedDate =
        new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(new Date());

    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <span />
                    Loading workspace
                </div>
            </div>
        );
    }

    /* =====================================================
       MAIN PAGE
       ===================================================== */

    return (
        <div className="dashboard-page">

            {/* =================================================
               HEADER
               ================================================= */}

            <header className="workspace-header">

                <div>
                    <div className="workspace-eyebrow">
                        WORKSPACE / DASHBOARD
                    </div>

                    <h1>
                        Good morning, {name}
                    </h1>

                    <p>
                        Your projects and delivery progress,
                        all in one place.
                    </p>
                </div>

                <div className="workspace-header-side">

                    <span>
                        {formattedDate}
                    </span>

                    {(role === "ADMIN" ||
                        role === "MANAGER") && (
                        <button
                            type="button"
                            onClick={() =>
                                navigate("/projects")
                            }
                        >
                            <b>+</b>
                            New project
                        </button>
                    )}

                </div>

            </header>


            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* =================================================
               CURRENT SPRINT
               ================================================= */}

            <section className="current-sprint">

                <div className="sprint-top">

                    <div>
                        <span className="dashboard-label">
                            CURRENT SPRINT
                        </span>

                        <h2>
                            {activeSprint?.name ||
                                activeSprint?.sprintName ||
                                "No active sprint"}
                        </h2>
                    </div>

                    <div className="sprint-percentage">
                        {sprintPercentage}%
                    </div>

                </div>


                <div className="sprint-progress">
                    <span
                        style={{
                            width: `${sprintPercentage}%`
                        }}
                    />
                </div>


                <div className="sprint-bottom">

                    <div className="sprint-statuses">

                        <span>
                            <strong>
                                {completedSprintTasks}
                            </strong>
                            completed
                        </span>

                        <span>
                            <strong>
                                {activeSprintTasks}
                            </strong>
                            active
                        </span>

                        <span>
                            <strong>
                                {waitingSprintTasks}
                            </strong>
                            waiting
                        </span>

                    </div>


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
                        Open board
                        <span>→</span>
                    </button>

                </div>

            </section>


            {/* =================================================
               WORK + PROJECTS
               ================================================= */}

            <section className="dashboard-columns">

                {/* =================================================
                   CURRENT WORK
                   ================================================= */}

                <div className="current-work">

                    <div className="dashboard-section-heading">

                        <div>
                            <span className="dashboard-label">
                                CURRENT WORK
                            </span>

                            <h2>
                                {openTasks.length
                                    ? "Needs attention"
                                    : "You're all caught up"}
                            </h2>
                        </div>

                        <span className="section-small">
                            {openTasks.length} open
                        </span>

                    </div>


                    {openTasks.length > 0 ? (

                        <div className="work-items">

                            {openTasks.map(
                                (task, index) => {

                                    const projectName =
                                        task?.project?.name ||
                                        task?.project?.projectName ||
                                        task?.projectName ||
                                        "Workspace";

                                    return (
                                        <button
                                            type="button"
                                            className="work-item"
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

                                            <span className="work-marker">
                                                {isInProgress(
                                                    task
                                                )
                                                    ? "•"
                                                    : ""}
                                            </span>

                                            <span className="work-copy">

                                                <strong>
                                                    {task?.title ||
                                                        task?.name ||
                                                        "Untitled task"}
                                                </strong>

                                                <small>
                                                    {projectName}
                                                </small>

                                            </span>

                                            <span
                                                className={`work-status ${
                                                    isInProgress(
                                                        task
                                                    )
                                                        ? "progress"
                                                        : "waiting"
                                                }`}
                                            >
                                                {readableStatus(
                                                    task
                                                )}
                                            </span>

                                            <span className="work-arrow">
                                                →
                                            </span>

                                        </button>
                                    );
                                }
                            )}

                        </div>

                    ) : (

                        <div className="all-clear">

                            <div className="clear-symbol">
                                ✓
                            </div>

                            <div>
                                <strong>
                                    Everything is clear
                                </strong>

                                <p>
                                    There are no unfinished
                                    tasks requiring attention.
                                </p>
                            </div>

                        </div>

                    )}

                </div>


                {/* =================================================
                   PROJECTS
                   ================================================= */}

                <div className="dashboard-projects">

                    <div className="dashboard-section-heading">

                        <div>
                            <span className="dashboard-label">
                                PROJECTS
                            </span>

                            <h2>
                                Workspace
                            </h2>
                        </div>

                        <span className="section-small">
                            {projects.length}
                        </span>

                    </div>


                    <div className="project-list">

                        {projects.length === 0 ? (

                            <div className="no-projects">
                                No projects available.
                            </div>

                        ) : (

                            projects
                                .slice(0, 5)
                                .map(
                                    (
                                        project,
                                        index
                                    ) => {

                                        const projectTasks =
                                            getProjectTasks(
                                                project?.id
                                            );

                                        const progress =
                                            getProjectProgress(
                                                project?.id
                                            );

                                        return (
                                            <button
                                                type="button"
                                                className="dashboard-project"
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

                                                <span className="project-index">
                                                    {String(
                                                        index + 1
                                                    ).padStart(
                                                        2,
                                                        "0"
                                                    )}
                                                </span>

                                                <span className="project-content">

                                                    <strong>
                                                        {project?.name ||
                                                            project?.projectName ||
                                                            "Untitled project"}
                                                    </strong>

                                                    <small>
                                                        {
                                                            projectTasks.length
                                                        }{" "}
                                                        {projectTasks.length ===
                                                        1
                                                            ? "task"
                                                            : "tasks"}
                                                    </small>

                                                    <span className="project-line">
                                                        <i
                                                            style={{
                                                                width: `${progress}%`
                                                            }}
                                                        />
                                                    </span>

                                                </span>

                                                <span className="project-progress">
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
                        className="view-all-projects"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        View all projects
                        <span>→</span>
                    </button>

                </div>

            </section>


            {/* =================================================
               RECENT COMPLETIONS
               ================================================= */}

            {recentCompletedTasks.length > 0 && (
                <section className="recent-work">

                    <div className="recent-heading">

                        <span className="dashboard-label">
                            RECENT WORK
                        </span>

                        <span>
                            Latest completed tasks
                        </span>

                    </div>


                    <div className="recent-list">

                        {recentCompletedTasks.map(
                            (task, index) => {

                                const projectName =
                                    task?.project?.name ||
                                    task?.project?.projectName ||
                                    task?.projectName ||
                                    "Workspace";

                                return (
                                    <button
                                        type="button"
                                        className="recent-item"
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

                                        <span className="recent-check">
                                            ✓
                                        </span>

                                        <span className="recent-task">
                                            {task?.title ||
                                                task?.name ||
                                                "Completed task"}
                                        </span>

                                        <span className="recent-project">
                                            {projectName}
                                        </span>

                                        <span className="recent-arrow">
                                            →
                                        </span>

                                    </button>
                                );
                            }
                        )}

                    </div>

                </section>
            )}

        </div>
    );
}