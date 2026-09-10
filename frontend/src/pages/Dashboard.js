import React, { useEffect, useState } from "react";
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
    const [error, setError] = useState("");

    /* -----------------------------------------
       Logged-in user
       ----------------------------------------- */

    let storedUser = null;

    try {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            storedUser = JSON.parse(savedUser);
        }
    } catch (err) {
        console.error("Unable to read logged-in user:", err);
    }

    const user = storedUser || {};

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const displayName =
        user?.fullName?.trim() ||
        (role === "ADMIN" ? "Admin" : user?.username?.trim()) ||
        "User";

    /* -----------------------------------------
       Load dashboard data
       ----------------------------------------- */

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoading(true);
            setError("");

            try {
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
            } catch (err) {
                console.error("Dashboard loading error:", err);

                setError(
                    err?.response?.data?.message ||
                    "Unable to load workspace data."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    /* -----------------------------------------
       Task calculations
       ----------------------------------------- */

    const normalizeStatus = (value) =>
        String(value || "")
            .trim()
            .toUpperCase()
            .replace(/[\s-]+/g, "_");

    const completedTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "COMPLETE"
        );
    }).length;

    const activeTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "IN PROGRESS" ||
            status === "PROGRESS"
        );
    }).length;

    const waitingTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "TODO" ||
            status === "TO_DO" ||
            status === "PENDING" ||
            status === "OPEN" ||
            status === "BACKLOG"
        );
    }).length;

    const totalTasks = tasks.length;

    const completionRate =
        totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

    /* -----------------------------------------
       Project progress
       ----------------------------------------- */

    const getProjectTasks = (projectId) => {
        return tasks.filter((task) => {
            const taskProjectId =
                task?.project?.id ??
                task?.projectId;

            return String(taskProjectId) === String(projectId);
        });
    };

    const getProjectProgress = (project) => {
        const projectTasks = getProjectTasks(project?.id);

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed = projectTasks.filter((task) => {
            const status = normalizeStatus(task.status);

            return (
                status === "DONE" ||
                status === "COMPLETED" ||
                status === "COMPLETE"
            );
        }).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    /* -----------------------------------------
       Current / active sprint
       ----------------------------------------- */

    const activeSprint =
        sprints.find((sprint) => {
            const status = normalizeStatus(sprint.status);

            return (
                status === "ACTIVE" ||
                status === "IN_PROGRESS" ||
                status === "INPROGRESS"
            );
        }) || null;

    /* -----------------------------------------
       Team calculations
       ----------------------------------------- */

    const managers = users.filter((member) => {
        const memberRole = String(member?.role || "")
            .replace("ROLE_", "")
            .toUpperCase();

        return memberRole === "MANAGER";
    }).length;

    const members = users.filter((member) => {
        const memberRole = String(member?.role || "")
            .replace("ROLE_", "")
            .toUpperCase();

        return memberRole === "MEMBER";
    }).length;

    /* -----------------------------------------
       Display projects
       ----------------------------------------- */

    const visibleProjects = projects.slice(0, 5);

    /* -----------------------------------------
       Navigation
       ----------------------------------------- */

    const openProjects = () => {
        navigate("/projects");
    };

    const openAdministration = () => {
        navigate("/admin");
    };

    const openProject = (projectId) => {
        if (projectId) {
            navigate(`/board/${projectId}`);
        }
    };

    /* -----------------------------------------
       Loading state
       ----------------------------------------- */

    if (loading) {
        return (
            <div className="overview-page">
                <div className="overview-loading">
                    <div className="loading-line"></div>
                    <p>Loading workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="overview-page">

            {/* =====================================
                INTRO
               ===================================== */}

            <section className="overview-intro">

                <div>
                    <div className="overview-kicker">
                        TASKTIDE / WORKSPACE
                    </div>

                    <h1>
                        Good morning, {displayName}.
                    </h1>

                    <p>
                        Here's what is happening across your workspace right now.
                    </p>
                </div>

                {role === "ADMIN" && (
                    <button
                        type="button"
                        className="overview-admin-link"
                        onClick={openAdministration}
                    >
                        Administration
                        <span>→</span>
                    </button>
                )}

            </section>


            {/* =====================================
                ERROR
               ===================================== */}

            {error && (
                <div className="overview-error">
                    {error}
                </div>
            )}


            {/* =====================================
                WORKSPACE SIGNAL
               ===================================== */}

            <section className="workspace-signal">

                <div className="signal-heading">

                    <span>
                        WORKSPACE SIGNAL
                    </span>

                    <small>
                        LIVE OVERVIEW
                    </small>

                </div>

                <div className="signal-data">

                    <div className="signal-item">

                        <span className="signal-label">
                            PROJECTS
                        </span>

                        <strong>
                            {String(projects.length).padStart(2, "0")}
                        </strong>

                        <small>
                            active workspace
                        </small>

                    </div>


                    <div className="signal-item">

                        <span className="signal-label">
                            DELIVERED
                        </span>

                        <strong>
                            {String(completedTasks).padStart(2, "0")}
                        </strong>

                        <small>
                            completed tasks
                        </small>

                    </div>


                    <div className="signal-item">

                        <span className="signal-label">
                            IN MOTION
                        </span>

                        <strong>
                            {String(activeTasks).padStart(2, "0")}
                        </strong>

                        <small>
                            active tasks
                        </small>

                    </div>


                    <div className="signal-item">

                        <span className="signal-label">
                            TEAM
                        </span>

                        <strong>
                            {String(users.length).padStart(2, "0")}
                        </strong>

                        <small>
                            workspace members
                        </small>

                    </div>

                </div>

            </section>


            {/* =====================================
                MAIN WORKSPACE
               ===================================== */}

            <section className="overview-grid">

                {/* ---------------------------------
                    PROJECTS
                   --------------------------------- */}

                <div className="overview-projects">

                    <div className="overview-section-head">

                        <div>
                            <span className="section-eyebrow">
                                WORKSPACE FLOW
                            </span>

                            <h2>
                                Projects in motion
                            </h2>
                        </div>

                        <button
                            type="button"
                            onClick={openProjects}
                            className="text-action"
                        >
                            Explore
                            <span>→</span>
                        </button>

                    </div>


                    <div className="overview-project-list">

                        {visibleProjects.length === 0 ? (

                            <div className="overview-empty">
                                <strong>
                                    No projects yet
                                </strong>

                                <span>
                                    Create a project to start your workspace flow.
                                </span>
                            </div>

                        ) : (

                            visibleProjects.map((project, index) => {

                                const projectTasks =
                                    getProjectTasks(project?.id);

                                const progress =
                                    getProjectProgress(project);

                                return (
                                    <button
                                        type="button"
                                        className="overview-project"
                                        key={project?.id ?? index}
                                        onClick={() =>
                                            openProject(project?.id)
                                        }
                                    >

                                        <div className="project-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>


                                        <div className="project-info">

                                            <strong>
                                                {project?.name ||
                                                    project?.projectName ||
                                                    "Untitled Project"}
                                            </strong>

                                            <span>
                                                {projectTasks.length}{" "}
                                                {projectTasks.length === 1
                                                    ? "task"
                                                    : "tasks"}
                                            </span>

                                        </div>


                                        <div className="project-progress-wrap">

                                            <div className="project-progress-track">

                                                <div
                                                    className="project-progress-bar"
                                                    style={{
                                                        width: `${progress}%`
                                                    }}
                                                />

                                            </div>

                                            <span>
                                                {progress}%
                                            </span>

                                        </div>


                                        <span className="project-arrow">
                                            →
                                        </span>

                                    </button>
                                );
                            })

                        )}

                    </div>

                </div>


                {/* ---------------------------------
                    WORKSPACE RHYTHM
                   --------------------------------- */}

                <div className="overview-delivery">

                    <div className="overview-section-head">

                        <div>
                            <span className="section-eyebrow">
                                DELIVERY SIGNAL
                            </span>

                            <h2>
                                Workspace rhythm
                            </h2>
                        </div>

                        <span className="rhythm-mark">
                            ◇
                        </span>

                    </div>


                    <div className="rhythm-circle">

                        <svg
                            viewBox="0 0 120 120"
                            className="rhythm-svg"
                        >

                            <circle
                                cx="60"
                                cy="60"
                                r="50"
                                className="rhythm-background"
                            />

                            <circle
                                cx="60"
                                cy="60"
                                r="50"
                                className="rhythm-progress"
                                style={{
                                    strokeDasharray: "314",
                                    strokeDashoffset:
                                        314 -
                                        (314 * completionRate) /
                                            100
                                }}
                            />

                        </svg>


                        <div className="rhythm-value">

                            <strong>
                                {completionRate}%
                            </strong>

                            <span>
                                DELIVERED
                            </span>

                        </div>

                    </div>


                    <div className="rhythm-summary">

                        <div>
                            <span>
                                Completed
                            </span>

                            <strong>
                                {completedTasks}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Active
                            </span>

                            <strong>
                                {activeTasks}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Waiting
                            </span>

                            <strong>
                                {waitingTasks}
                            </strong>
                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================
                LOWER SECTION
               ===================================== */}

            <section className="overview-lower">

                {/* ---------------------------------
                    CURRENT DELIVERY CYCLE
                   --------------------------------- */}

                <div className="signal-card">

                    <div className="signal-icon">
                        ◷
                    </div>

                    <div className="signal-content">

                        <span>
                            CURRENT DELIVERY CYCLE
                        </span>

                        <strong>
                            {activeSprint?.name ||
                                activeSprint?.sprintName ||
                                "No active sprint"}
                        </strong>

                        <p>
                            {activeSprint
                                ? "The current sprint is active and work is moving through the delivery cycle."
                                : "There is no active sprint at the moment."}
                        </p>

                    </div>

                </div>


                {/* ---------------------------------
                    TEAM SNAPSHOT
                   --------------------------------- */}

                <div className="team-snapshot">

                    <div className="overview-section-head">

                        <div>
                            <span className="section-eyebrow">
                                PEOPLE
                            </span>

                            <h2>
                                Team snapshot
                            </h2>
                        </div>

                    </div>


                    <div className="team-counts">

                        <div>
                            <strong>
                                {managers}
                            </strong>

                            <span>
                                Managers
                            </span>
                        </div>


                        <div>
                            <strong>
                                {members}
                            </strong>

                            <span>
                                Members
                            </span>
                        </div>


                        <div>
                            <strong>
                                {users.length}
                            </strong>

                            <span>
                                Total
                            </span>
                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================
                QUICK NAVIGATION
               ===================================== */}

            <section className="overview-simple">

                <button
                    type="button"
                    onClick={openProjects}
                >
                    <span>PROJECTS</span>
                    <strong>
                        View workspace
                    </strong>
                    <span>→</span>
                </button>


                {role === "ADMIN" && (
                    <button
                        type="button"
                        onClick={openAdministration}
                    >
                        <span>ADMINISTRATION</span>
                        <strong>
                            Manage system
                        </strong>
                        <span>→</span>
                    </button>
                )}

            </section>

        </div>
    );
}