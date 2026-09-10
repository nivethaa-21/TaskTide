import React, { useEffect, useMemo, useState } from "react";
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
       USER
       ----------------------------------------- */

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

    /* -----------------------------------------
       LOAD DASHBOARD DATA
       ----------------------------------------- */

    useEffect(() => {
        let mounted = true;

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

                setUsers(
                    Array.isArray(usersResponse.data)
                        ? usersResponse.data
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

        loadDashboardData();

        return () => {
            mounted = false;
        };
    }, []);

    /* -----------------------------------------
       STATUS HELPERS
       ----------------------------------------- */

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

    /* -----------------------------------------
       TASK METRICS
       ----------------------------------------- */

    const completedTasks = tasks.filter(isCompleted).length;
    const activeTasks = tasks.filter(isActive).length;
    const waitingTasks = tasks.filter(isWaiting).length;

    const totalTasks = tasks.length;

    const completionRate =
        totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

    /* -----------------------------------------
       PROJECT TASK RELATIONSHIP
       ----------------------------------------- */

    const getProjectTasks = (projectId) => {
        return tasks.filter((task) => {
            /*
             * Some task responses may contain:
             *
             * task.project.id
             * task.projectId
             * task.sprint.project.id
             * task.sprint.projectId
             *
             * We support all of them.
             */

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

    /* -----------------------------------------
       PROJECT PROGRESS
       ----------------------------------------- */

    const getProjectProgress = (project) => {
        const projectTasks = getProjectTasks(project?.id);

        if (projectTasks.length === 0) {
            return 0;
        }

        const completed = projectTasks.filter(isCompleted).length;

        return Math.round(
            (completed / projectTasks.length) * 100
        );
    };

    const visibleProjects = projects.slice(0, 5);

    /* -----------------------------------------
       ACTIVE SPRINT
       ----------------------------------------- */

    const activeSprint = useMemo(() => {
        const today = new Date();

        return (
            sprints.find((sprint) => {
                if (!sprint?.startDate || !sprint?.endDate) {
                    return false;
                }

                const start = new Date(
                    `${sprint.startDate}T00:00:00`
                );

                const end = new Date(
                    `${sprint.endDate}T23:59:59`
                );

                return today >= start && today <= end;
            }) || null
        );
    }, [sprints]);

    /* -----------------------------------------
       ACTIVE SPRINT TASKS
       ----------------------------------------- */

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

    const activeSprintProgress =
        activeSprintTasks.length > 0
            ? Math.round(
                  (activeSprintCompleted /
                      activeSprintTasks.length) *
                      100
              )
            : 0;

    /* -----------------------------------------
       TEAM
       ----------------------------------------- */

    const managers = users.filter((member) => {
        const memberRole =
            String(member?.role || "")
                .replace("ROLE_", "")
                .toUpperCase();

        return memberRole === "MANAGER";
    }).length;

    const members = users.filter((member) => {
        const memberRole =
            String(member?.role || "")
                .replace("ROLE_", "")
                .toUpperCase();

        return memberRole === "MEMBER";
    }).length;

    /* -----------------------------------------
       WORKSPACE PULSE
       ----------------------------------------- */

    const pulseItems = [
        {
            label: "Projects",
            value: projects.length,
            description: "workspace"
        },
        {
            label: "Delivered",
            value: completedTasks,
            description: "completed"
        },
        {
            label: "In motion",
            value: activeTasks,
            description: "active"
        },
        {
            label: "Team",
            value: users.length,
            description: "people"
        }
    ];

    /* -----------------------------------------
       NAVIGATION
       ----------------------------------------- */

    const openProjects = () => {
        navigate("/projects");
    };

    const openAdministration = () => {
        navigate("/admin");
    };

    const openProject = (id) => {
        if (id) {
            navigate(`/board/${id}`);
        }
    };

    /* -----------------------------------------
       LOADING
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

    /* -----------------------------------------
       UI
       ----------------------------------------- */

    return (
        <div className="overview-page">

            {/* ---------------------------------
                INTRO
            --------------------------------- */}

            <section className="overview-intro">

                <div>
                    <div className="overview-kicker">
                        TASKTIDE / WORKSPACE
                    </div>

                    <h1>
                        Good morning, {displayName}.
                    </h1>

                    <p>
                        Here's what is happening across
                        your workspace right now.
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


            {/* ---------------------------------
                ERROR
            --------------------------------- */}

            {error && (
                <div className="overview-error">
                    {error}
                </div>
            )}


            {/* ---------------------------------
                WORKSPACE PULSE
            --------------------------------- */}

            <section className="workspace-pulse">

                <div className="pulse-header">
                    <div>
                        <span className="pulse-kicker">
                            LIVE WORKSPACE PULSE
                        </span>

                        <h2>
                            Work is moving through TaskTide
                        </h2>
                    </div>

                    <span className="pulse-status">
                        LIVE
                    </span>
                </div>


                <div className="pulse-flow">

                    <div className="pulse-line"></div>

                    {pulseItems.map((item, index) => (
                        <div
                            className="pulse-node"
                            key={item.label}
                        >

                            <div className="pulse-node-top">
                                <span className="pulse-index">
                                    0{index + 1}
                                </span>

                                <span className="pulse-label">
                                    {item.label}
                                </span>
                            </div>

                            <strong className="pulse-value">
                                {String(item.value).padStart(2, "0")}
                            </strong>

                            <span className="pulse-description">
                                {item.description}
                            </span>

                        </div>
                    ))}

                </div>

            </section>


            {/* ---------------------------------
                MAIN GRID
            --------------------------------- */}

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
                                    Create a project to start
                                    your workspace flow.
                                </span>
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
                                            className="overview-project"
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

                                            <div className="project-number">
                                                {String(
                                                    index + 1
                                                ).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </div>


                                            <div className="project-info">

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
                                }
                            )

                        )}

                    </div>

                </div>


                {/* ---------------------------------
                    RHYTHM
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
                                        (314 *
                                            completionRate) /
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
                            <span>Completed</span>
                            <strong>
                                {completedTasks}
                            </strong>
                        </div>

                        <div>
                            <span>Active</span>
                            <strong>
                                {activeTasks}
                            </strong>
                        </div>

                        <div>
                            <span>Waiting</span>
                            <strong>
                                {waitingTasks}
                            </strong>
                        </div>

                    </div>

                </div>

            </section>


            {/* ---------------------------------
                LOWER SECTION
            --------------------------------- */}

            <section className="overview-lower">

                {/* CURRENT SPRINT */}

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
                                ? `${activeSprintTasks.length} task${
                                      activeSprintTasks.length === 1
                                          ? ""
                                          : "s"
                                  } in this sprint · ${activeSprintProgress}% delivered.`
                                : "There is no active sprint at the moment."}
                        </p>

                    </div>

                </div>


                {/* TEAM */}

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


            {/* ---------------------------------
                QUICK NAVIGATION
            --------------------------------- */}

            <section className="overview-simple">

                <button
                    type="button"
                    onClick={openProjects}
                >
                    <span>
                        PROJECTS
                    </span>

                    <strong>
                        View workspace
                    </strong>

                    <b>
                        →
                    </b>
                </button>


                {role === "ADMIN" && (
                    <button
                        type="button"
                        onClick={openAdministration}
                    >
                        <span>
                            ADMINISTRATION
                        </span>

                        <strong>
                            Manage system
                        </strong>

                        <b>
                            →
                        </b>
                    </button>
                )}

            </section>

        </div>
    );
}