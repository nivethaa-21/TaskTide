import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /* ---------------------------------------------
       USER
    --------------------------------------------- */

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

    const name =
        role === "ADMIN"
            ? "Admin"
            : user?.fullName ||
              user?.username ||
              "User";

    /* ---------------------------------------------
       LOAD PROJECTS
    --------------------------------------------- */

    useEffect(() => {
        let mounted = true;

        const loadProjects = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/projects");

                if (!mounted) return;

                const data = Array.isArray(response.data)
                    ? response.data
                    : [];

                setProjects(data);
            } catch (err) {
                console.error(
                    "Dashboard project loading error:",
                    err
                );

                if (mounted) {
                    setError(
                        err?.response?.data?.message ||
                        "Unable to load projects."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadProjects();

        return () => {
            mounted = false;
        };
    }, []);

    /* ---------------------------------------------
       HELPERS
    --------------------------------------------- */

    const normalizeStatus = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

    /*
     * Only these statuses mean that a project
     * is genuinely finished.
     */
    const isCompleted = (project) => {
        const status = normalizeStatus(project?.status);

        return [
            "COMPLETED",
            "COMPLETE",
            "DONE",
            "CLOSED",
            "ARCHIVED"
        ].includes(status);
    };

    /*
     * IMPORTANT:
     *
     * If the backend has a status such as
     * ACTIVE / IN_PROGRESS / PLANNING / DEVELOPMENT,
     * it is considered an ongoing project.
     *
     * This prevents an active project from
     * incorrectly disappearing from the dashboard.
     */
    const isOngoing = (project) => {
        if (project?.status) {
            return !isCompleted(project);
        }

        /*
         * If there is no status field in the backend,
         * an existing project is shown as ongoing.
         *
         * This is safer than incorrectly showing
         * "No ongoing projects".
         */
        return true;
    };

    const ongoingProjects = projects.filter(isOngoing);

    const completedProjects = projects.filter(isCompleted);

    const totalProjects = projects.length;

    const completionRate =
        totalProjects > 0
            ? Math.round(
                  (completedProjects.length /
                      totalProjects) *
                      100
              )
            : 0;

    /* ---------------------------------------------
       DATE
    --------------------------------------------- */

    const today = new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date());

    /* ---------------------------------------------
       LOADING
    --------------------------------------------- */

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <span />
                    Loading workspace...
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* =========================================
                HEADER
            ========================================= */}

            <header className="dashboard-header">

                <div>
                    <div className="dashboard-eyebrow">
                        WORKSPACE / OVERVIEW
                    </div>

                    <h1>
                        Good morning, {name}
                    </h1>

                    <p>
                        A clear view of the projects moving through your workspace.
                    </p>
                </div>

                <div className="dashboard-date">
                    {today}
                </div>

            </header>


            {/* =========================================
                ERROR
            ========================================= */}

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* =========================================
                PROJECT SUMMARY
            ========================================= */}

            <section className="project-summary">

                <div className="summary-number">

                    <span>
                        PROJECTS
                    </span>

                    <strong>
                        {String(totalProjects).padStart(2, "0")}
                    </strong>

                    <small>
                        in your workspace
                    </small>

                </div>


                <div className="summary-rule" />


                <div className="summary-message">

                    <div className="summary-accent" />

                    <div>
                        <span>
                            ACTIVE WORKSPACE
                        </span>

                        <strong>
                            {ongoingProjects.length}{" "}
                            {ongoingProjects.length === 1
                                ? "project"
                                : "projects"}{" "}
                            in motion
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


            {/* =========================================
                ONGOING PROJECTS
            ========================================= */}

            <section className="ongoing-section">

                <div className="ongoing-heading">

                    <div>
                        <span>
                            ACTIVE WORKSPACE
                        </span>

                        <h2>
                            Ongoing projects
                        </h2>
                    </div>

                    <div className="ongoing-total">
                        {String(
                            ongoingProjects.length
                        ).padStart(2, "0")}{" "}
                        ACTIVE
                    </div>

                </div>


                {ongoingProjects.length > 0 ? (

                    <div className="project-table">

                        {ongoingProjects.map(
                            (project, index) => {

                                const projectName =
                                    project?.name ||
                                    project?.projectName ||
                                    "Untitled project";

                                /*
                                 * Use backend progress if available.
                                 * Otherwise show a neutral progress
                                 * indicator rather than falsely claiming
                                 * completion.
                                 */
                                let progress = Number(
                                    project?.progress ??
                                    project?.completionPercentage ??
                                    project?.completion ??
                                    0
                                );

                                if (
                                    Number.isNaN(progress)
                                ) {
                                    progress = 0;
                                }

                                progress = Math.max(
                                    0,
                                    Math.min(
                                        100,
                                        Math.round(progress)
                                    )
                                );

                                return (
                                    <button
                                        type="button"
                                        className="project-row"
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

                                        <div className="project-no">
                                            {String(
                                                index + 1
                                            ).padStart(2, "0")}
                                        </div>


                                        <div className="project-main">

                                            <div className="project-name">
                                                {projectName}
                                            </div>

                                            <div className="project-progress">

                                                <div className="progress-track">
                                                    <div
                                                        className="progress-fill"
                                                        style={{
                                                            width: `${progress}%`
                                                        }}
                                                    />
                                                </div>

                                            </div>

                                        </div>


                                        <div className="project-percent">
                                            {progress}%
                                        </div>


                                        <div className="project-arrow">
                                            →
                                        </div>

                                    </button>
                                );
                            }
                        )}

                    </div>

                ) : (

                    <div className="no-projects">

                        <div className="no-project-icon">
                            ✓
                        </div>

                        <div>
                            <strong>
                                No ongoing projects
                            </strong>

                            <p>
                                Active projects will appear here.
                            </p>
                        </div>

                    </div>

                )}

            </section>


            {/* =========================================
                SMALL WORKSPACE NOTE
            ========================================= */}

            <div className="dashboard-bottom">

                <span>
                    TASKTIDE
                </span>

                <span>
                    PROJECT WORKSPACE
                </span>

            </div>

        </div>
    );
}