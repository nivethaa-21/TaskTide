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

    /* =====================================================
       CURRENT USER
    ===================================================== */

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

    /* =====================================================
       LOAD PROJECTS + TASKS
    ===================================================== */

    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const [projectResponse, taskResponse] =
                    await Promise.all([
                        api.get("/projects"),
                        api.get("/tasks")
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
            } catch (err) {
                console.error(
                    "Unable to load dashboard:",
                    err
                );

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

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    /* =====================================================
       HELPERS
    ===================================================== */

    const normalize = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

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

    const isTaskCompleted = (task) => {
        const status = normalize(task?.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "COMPLETE"
        );
    };

    /* =====================================================
       PROJECT PROGRESS
    ===================================================== */

    const getProgress = (project) => {
        const backendProgress =
            project?.progress ??
            project?.completionPercentage ??
            project?.completion ??
            null;

        if (
            backendProgress !== null &&
            backendProgress !== undefined &&
            backendProgress !== "" &&
            !Number.isNaN(Number(backendProgress))
        ) {
            return Math.max(
                0,
                Math.min(
                    100,
                    Math.round(Number(backendProgress))
                )
            );
        }

        const projectTasks =
            getProjectTasks(project?.id);

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed =
            projectTasks.filter(
                isTaskCompleted
            ).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    /* =====================================================
       PROJECT STATUS

       IMPORTANT:
       If backend gives a project status, respect it.
       Only completed/closed projects are treated as done.
       Everything else with an explicit status is ongoing.
    ===================================================== */

    const isCompletedProject = (project) => {
        const status = normalize(project?.status);

        return (
            status === "COMPLETED" ||
            status === "COMPLETE" ||
            status === "DONE" ||
            status === "CLOSED" ||
            status === "ARCHIVED"
        );
    };

    const isOngoingProject = (project) => {
        /*
         * First priority:
         * explicit project status from backend.
         */
        if (project?.status) {
            return !isCompletedProject(project);
        }

        /*
         * Second priority:
         * calculate from tasks.
         */
        return getProgress(project) < 100;
    };

    /* =====================================================
       PROJECT GROUPS
    ===================================================== */

    const ongoingProjects = projects.filter(
        isOngoingProject
    );

    const completedProjects = projects.filter(
        isCompletedProject
    );

    const totalProjects = projects.length;

    const completionPercentage =
        totalProjects === 0
            ? 0
            : Math.round(
                  (completedProjects.length /
                      totalProjects) *
                      100
              );

    /* =====================================================
       DATE
    ===================================================== */

    const today = new Intl.DateTimeFormat(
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
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <span className="dashboard-loader" />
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

            <div className="dashboard-header">

                <div>
                    <div className="dashboard-kicker">
                        WORKSPACE / PROJECTS
                    </div>

                    <h1>
                        Good morning, {displayName}
                    </h1>

                    <p>
                        Keep track of the projects currently moving forward.
                    </p>
                </div>

                <div className="dashboard-date">
                    {today}
                </div>

            </div>


            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* =================================================
               PROJECT OVERVIEW
            ================================================= */}

            <section className="dashboard-overview">

                <div className="overview-project-count">

                    <span className="small-label">
                        PROJECTS
                    </span>

                    <div className="big-project-number">
                        {String(totalProjects).padStart(
                            2,
                            "0"
                        )}
                    </div>

                    <span className="count-caption">
                        total projects in workspace
                    </span>

                </div>


                <div className="overview-divider" />


                <div className="overview-progress">

                    <div className="progress-ring">

                        <svg
                            viewBox="0 0 100 100"
                        >
                            <circle
                                className="ring-track"
                                cx="50"
                                cy="50"
                                r="42"
                            />

                            <circle
                                className="ring-value"
                                cx="50"
                                cy="50"
                                r="42"
                                style={{
                                    strokeDasharray: `${completionPercentage * 2.639} 263.9`
                                }}
                            />
                        </svg>

                        <div className="ring-text">
                            <strong>
                                {completionPercentage}%
                            </strong>

                            <span>
                                complete
                            </span>
                        </div>

                    </div>


                    <div className="overview-progress-copy">

                        <span className="small-label">
                            WORKSPACE PROGRESS
                        </span>

                        <strong>
                            {ongoingProjects.length}{" "}
                            {ongoingProjects.length === 1
                                ? "project"
                                : "projects"}{" "}
                            currently in motion
                        </strong>

                        <p>
                            {completedProjects.length}{" "}
                            {completedProjects.length === 1
                                ? "project"
                                : "projects"}{" "}
                            completed
                        </p>

                    </div>

                </div>

            </section>


            {/* =================================================
               ONGOING PROJECTS
            ================================================= */}

            <section className="dashboard-project-section">

                <div className="section-heading">

                    <div>
                        <span className="section-kicker">
                            ACTIVE WORKSPACE
                        </span>

                        <h2>
                            Ongoing projects
                        </h2>
                    </div>

                    <div className="section-count">
                        {String(
                            ongoingProjects.length
                        ).padStart(2, "0")}{" "}
                        active
                    </div>

                </div>


                {ongoingProjects.length > 0 ? (

                    <div className="project-list">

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
                                        className="project-item"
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

                                        <div className="project-index">
                                            {String(
                                                index + 1
                                            ).padStart(
                                                2,
                                                "0"
                                            )}
                                        </div>


                                        <div className="project-information">

                                            <div className="project-title-line">

                                                <span className="project-name">
                                                    {projectName}
                                                </span>

                                                <span className="project-task-count">
                                                    {projectTasks.length}{" "}
                                                    {projectTasks.length ===
                                                    1
                                                        ? "task"
                                                        : "tasks"}
                                                </span>

                                            </div>


                                            <div className="project-bar">

                                                <span
                                                    style={{
                                                        width: `${progress}%`
                                                    }}
                                                />

                                            </div>

                                        </div>


                                        <div className="project-progress">
                                            {progress}%
                                        </div>


                                        <div className="project-open">
                                            →
                                        </div>

                                    </button>
                                );
                            }
                        )}

                    </div>

                ) : (

                    <div className="dashboard-empty">

                        <div className="empty-check">
                            ✓
                        </div>

                        <div>
                            <strong>
                                No ongoing projects
                            </strong>

                            <p>
                                Projects currently in progress will appear here.
                            </p>
                        </div>

                    </div>

                )}

            </section>


            {/* =================================================
               BOTTOM WORKSPACE LINE
            ================================================= */}

            <div className="dashboard-footer-line">

                <span>
                    TASKTIDE / PROJECT CONTROL
                </span>

                <span>
                    {totalProjects === 0
                        ? "No projects yet"
                        : `${totalProjects} ${
                              totalProjects === 1
                                  ? "project"
                                  : "projects"
                          } in workspace`}
                </span>

            </div>

        </div>
    );
}