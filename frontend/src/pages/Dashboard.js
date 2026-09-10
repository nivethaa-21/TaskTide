import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /* -------------------------------------------------------
       Logged-in user
    ------------------------------------------------------- */

    const user = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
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

    /* -------------------------------------------------------
       Load dashboard data
    ------------------------------------------------------- */

    useEffect(() => {
        let mounted = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [projectsResponse, tasksResponse] =
                    await Promise.all([
                        api.get("/projects"),
                        api.get("/tasks")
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
            } catch (err) {
                console.error("Dashboard loading error:", err);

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

        loadData();

        return () => {
            mounted = false;
        };
    }, []);

    /* -------------------------------------------------------
       Helpers
    ------------------------------------------------------- */

    const normalizeStatus = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

    const isCompletedTask = (task) => {
        const status = normalizeStatus(task?.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "COMPLETE"
        );
    };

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

    const getProgress = (project) => {
        const projectTasks =
            getProjectTasks(project?.id);

        /*
         * If the backend already provides progress,
         * prefer it.
         */

        const backendProgress =
            project?.progress ??
            project?.completionPercentage ??
            project?.completion ??
            null;

        if (
            backendProgress !== null &&
            !Number.isNaN(Number(backendProgress))
        ) {
            return Math.max(
                0,
                Math.min(100, Number(backendProgress))
            );
        }

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed =
            projectTasks.filter(
                isCompletedTask
            ).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    /*
     * Determine whether the project itself is ongoing.
     * We first respect an explicit backend project status.
     * Otherwise we use progress.
     */

    const isProjectOngoing = (project) => {
        const status = normalizeStatus(
            project?.status
        );

        if (
            status === "COMPLETED" ||
            status === "COMPLETE" ||
            status === "DONE" ||
            status === "CLOSED"
        ) {
            return false;
        }

        if (
            status === "ACTIVE" ||
            status === "ONGOING" ||
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "OPEN"
        ) {
            return true;
        }

        return getProgress(project) < 100;
    };

    /* -------------------------------------------------------
       Project calculations
    ------------------------------------------------------- */

    const ongoingProjects = projects.filter(
        isProjectOngoing
    );

    const completedProjects = projects.filter(
        (project) => !isProjectOngoing(project)
    );

    const overallCompletion =
        projects.length > 0
            ? Math.round(
                  (completedProjects.length /
                      projects.length) *
                      100
              )
            : 0;

    /* -------------------------------------------------------
       Date
    ------------------------------------------------------- */

    const today = new Intl.DateTimeFormat(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    ).format(new Date());

    /* -------------------------------------------------------
       Loading
    ------------------------------------------------------- */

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

    return (
        <div className="dashboard-page">

            {/* =================================================
               HEADER
            ================================================= */}

            <header className="dashboard-header">

                <div>
                    <div className="dashboard-eyebrow">
                        WORKSPACE / OVERVIEW
                    </div>

                    <h1>
                        Good morning, {displayName}
                    </h1>

                    <p>
                        Your project workspace at a glance.
                    </p>
                </div>

                <div className="dashboard-date">
                    {today}
                </div>

            </header>


            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* =================================================
               PROJECT OVERVIEW
            ================================================= */}

            <section className="project-overview">

                <div className="project-total">

                    <span className="overview-label">
                        TOTAL PROJECTS
                    </span>

                    <div className="project-total-line">

                        <strong>
                            {String(
                                projects.length
                            ).padStart(2, "0")}
                        </strong>

                        <span>
                            projects
                        </span>

                    </div>

                </div>


                <div className="completion-block">

                    <div className="completion-ring">

                        <svg
                            viewBox="0 0 42 42"
                            aria-hidden="true"
                        >
                            <circle
                                className="ring-background"
                                cx="21"
                                cy="21"
                                r="17"
                            />

                            <circle
                                className="ring-progress"
                                cx="21"
                                cy="21"
                                r="17"
                                style={{
                                    strokeDasharray: `${overallCompletion} 100`
                                }}
                            />
                        </svg>

                        <span>
                            {overallCompletion}%
                        </span>

                    </div>

                    <div className="completion-copy">

                        <span className="overview-label">
                            WORKSPACE COMPLETION
                        </span>

                        <strong>
                            {completedProjects.length} of{" "}
                            {projects.length} completed
                        </strong>

                    </div>

                </div>

            </section>


            {/* =================================================
               ONGOING PROJECTS
            ================================================= */}

            <section className="ongoing-projects">

                <div className="ongoing-header">

                    <div>
                        <span className="section-label">
                            ACTIVE WORKSPACE
                        </span>

                        <h2>
                            Ongoing projects
                        </h2>
                    </div>

                    <span className="active-count">
                        {String(
                            ongoingProjects.length
                        ).padStart(2, "0")}{" "}
                        active
                    </span>

                </div>


                {ongoingProjects.length === 0 ? (

                    <div className="empty-ongoing">

                        <div className="empty-icon">
                            ✓
                        </div>

                        <div>
                            <strong>
                                No ongoing projects
                            </strong>

                            <p>
                                All current projects have been completed.
                            </p>
                        </div>

                    </div>

                ) : (

                    <div className="ongoing-list">

                        {ongoingProjects.map(
                            (project, index) => {

                                const progress =
                                    getProgress(project);

                                const projectTasks =
                                    getProjectTasks(
                                        project?.id
                                    );

                                const projectName =
                                    project?.name ||
                                    project?.projectName ||
                                    "Untitled project";

                                return (
                                    <button
                                        type="button"
                                        className="ongoing-project"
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


                                        <span className="ongoing-details">

                                            <span className="ongoing-name">
                                                {projectName}
                                            </span>

                                            <span className="ongoing-meta">
                                                {projectTasks.length}{" "}
                                                {projectTasks.length ===
                                                1
                                                    ? "task"
                                                    : "tasks"}
                                            </span>

                                            <span className="ongoing-track">

                                                <span
                                                    className="ongoing-fill"
                                                    style={{
                                                        width: `${progress}%`
                                                    }}
                                                />

                                            </span>

                                        </span>


                                        <span className="ongoing-percent">
                                            {progress}%
                                        </span>


                                        <span className="ongoing-arrow">
                                            →
                                        </span>

                                    </button>
                                );
                            }
                        )}

                    </div>
                )}

            </section>


            {/* =================================================
               SMALL FOOT NOTE
            ================================================= */}

            <div className="dashboard-bottom">

                <span>
                    TASKTIDE WORKSPACE
                </span>

                <span>
                    {ongoingProjects.length > 0
                        ? "Projects currently in motion"
                        : "Workspace is up to date"}
                </span>

            </div>

        </div>
    );
}