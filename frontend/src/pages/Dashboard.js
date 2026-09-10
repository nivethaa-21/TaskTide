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
            : user?.fullName || user?.username || "User";

    useEffect(() => {
        let mounted = true;

        const loadDashboard = async () => {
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
                console.error("Dashboard error:", err);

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

        loadDashboard();

        return () => {
            mounted = false;
        };
    }, []);

    const normalizeStatus = (status) =>
        String(status || "")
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

    const getProjectTasks = (projectId) => {
        return tasks.filter((task) => {
            const taskProjectId =
                task?.project?.id ??
                task?.projectId ??
                task?.sprint?.project?.id ??
                task?.sprint?.projectId;

            return String(taskProjectId) === String(projectId);
        });
    };

    const getProjectProgress = (projectId) => {
        const projectTasks = getProjectTasks(projectId);

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed = projectTasks.filter(isCompleted).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    const ongoingProjects = projects.filter((project) => {
        return getProjectProgress(project?.id) < 100;
    });

    const completedProjects = projects.filter((project) => {
        return getProjectProgress(project?.id) === 100;
    });

    const projectCount = projects.length;

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <span className="loading-dot" />
                    Loading workspace
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* HEADER */}

            <header className="dashboard-header">

                <div className="dashboard-heading">

                    <div className="dashboard-eyebrow">
                        WORKSPACE / OVERVIEW
                    </div>

                    <h1>
                        Good morning, {displayName}
                    </h1>

                    <p>
                        A clear view of your project workspace.
                    </p>

                </div>

                <div className="dashboard-date">
                    {new Intl.DateTimeFormat("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    }).format(new Date())}
                </div>

            </header>


            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}


            {/* PROJECT COUNT */}

            <section className="project-count-section">

                <div className="project-count-number">
                    {String(projectCount).padStart(2, "0")}
                </div>

                <div className="project-count-copy">
                    <span>PROJECTS</span>
                    <strong>In your workspace</strong>
                </div>

            </section>


            {/* ONGOING PROJECTS */}

            <section className="ongoing-section">

                <div className="section-header">

                    <div>
                        <span className="section-label">
                            ACTIVE WORKSPACE
                        </span>

                        <h2>
                            Ongoing projects
                        </h2>
                    </div>

                    <span className="ongoing-count">
                        {String(ongoingProjects.length).padStart(2, "0")} active
                    </span>

                </div>


                {ongoingProjects.length === 0 ? (

                    <div className="empty-projects">

                        <div className="empty-mark">
                            ✓
                        </div>

                        <div>
                            <strong>
                                All projects are complete
                            </strong>

                            <p>
                                There are no ongoing projects at the moment.
                            </p>
                        </div>

                    </div>

                ) : (

                    <div className="project-rows">

                        {ongoingProjects.map((project, index) => {

                            const projectTasks =
                                getProjectTasks(project?.id);

                            const progress =
                                getProjectProgress(project?.id);

                            const projectName =
                                project?.name ||
                                project?.projectName ||
                                "Untitled project";

                            return (
                                <button
                                    type="button"
                                    className="project-row"
                                    key={project?.id ?? index}
                                    onClick={() => {
                                        if (project?.id) {
                                            navigate(
                                                `/board/${project.id}`
                                            );
                                        }
                                    }}
                                >

                                    <span className="project-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>


                                    <span className="project-main">

                                        <span className="project-title">
                                            {projectName}
                                        </span>

                                        <span className="project-meta">
                                            {projectTasks.length}{" "}
                                            {projectTasks.length === 1
                                                ? "task"
                                                : "tasks"}
                                        </span>

                                        <span className="project-progress-track">
                                            <span
                                                className="project-progress-fill"
                                                style={{
                                                    width: `${progress}%`
                                                }}
                                            />
                                        </span>

                                    </span>


                                    <span className="project-percentage">
                                        {progress}%
                                    </span>


                                    <span className="project-arrow">
                                        →
                                    </span>

                                </button>
                            );
                        })}

                    </div>
                )}

            </section>


            {/* SMALL DIFFERENT ELEMENT */}

            <section className="delivery-outlook">

                <div className="outlook-heading">
                    <span className="section-label">
                        DELIVERY OUTLOOK
                    </span>

                    <span>
                        Workspace status
                    </span>
                </div>


                <div className="outlook-content">

                    <div className="outlook-item">
                        <strong>
                            {String(ongoingProjects.length).padStart(2, "0")}
                        </strong>

                        <span>
                            Ongoing
                        </span>
                    </div>


                    <div className="outlook-divider" />


                    <div className="outlook-item">
                        <strong>
                            {String(completedProjects.length).padStart(2, "0")}
                        </strong>

                        <span>
                            Completed
                        </span>
                    </div>


                    <div className="outlook-note">
                        {ongoingProjects.length > 0
                            ? "Projects currently moving forward."
                            : "Workspace is currently clear."}
                    </div>

                </div>

            </section>

        </div>
    );
}