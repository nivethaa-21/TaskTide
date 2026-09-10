import React, { useEffect, useMemo, useState } from "react";
import {
    ProjectOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    RocketOutlined,
    ArrowRightOutlined,
    ReloadOutlined,
} from "@ant-design/icons";
import { Button, Spin, Empty } from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import ManagerDashboardView from "./ManagerDashboardView";
import MemberDashboardView from "./MemberDashboardView";

import "../styles/Dashboard.css";

const API = "http://localhost:8081/api";

export default function Dashboard() {

    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [sprints, setSprints] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    /* =====================================================
       READ LOGGED-IN USER
       ===================================================== */

    useEffect(() => {

        try {

            const storedUser =
                localStorage.getItem("user");

            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }

        } catch (err) {

            console.error(
                "Unable to read logged-in user:",
                err
            );

        }

    }, []);


    /* =====================================================
       NORMALIZE ROLE
       ===================================================== */

    const role = String(user?.role || "")
        .replace("ROLE_", "")
        .trim()
        .toUpperCase();


    /* =====================================================
       FETCH ADMIN DASHBOARD DATA
       ===================================================== */

    useEffect(() => {

        if (!user) {
            return;
        }

        /*
         * Manager and Member dashboards have
         * their own API handling.
         */
        if (role !== "ADMIN") {

            setLoading(false);

            return;
        }

        const fetchDashboardData = async () => {

            setLoading(true);
            setError(false);

            try {

                const token =
                    localStorage.getItem("token");

                const config = {
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                    },
                };

                const [
                    projectsResponse,
                    tasksResponse,
                    sprintsResponse,
                ] = await Promise.all([
                    axios.get(
                        `${API}/projects`,
                        config
                    ),
                    axios.get(
                        `${API}/tasks`,
                        config
                    ),
                    axios.get(
                        `${API}/sprints`,
                        config
                    ),
                ]);

                setProjects(
                    Array.isArray(
                        projectsResponse.data
                    )
                        ? projectsResponse.data
                        : []
                );

                setTasks(
                    Array.isArray(
                        tasksResponse.data
                    )
                        ? tasksResponse.data
                        : []
                );

                setSprints(
                    Array.isArray(
                        sprintsResponse.data
                    )
                        ? sprintsResponse.data
                        : []
                );

            } catch (err) {

                console.error(
                    "Failed to load admin dashboard:",
                    err
                );

                setError(true);

            } finally {

                setLoading(false);

            }

        };

        fetchDashboardData();

    }, [user, role]);


    /* =====================================================
       PROJECT STATISTICS
       ===================================================== */

    const projectStats = useMemo(() => {

        const total = projects.length;

        /*
         * Completed projects
         */
        const completed =
            projects.filter((project) => {

                const status =
                    String(project.status || "")
                        .trim()
                        .toUpperCase();

                return (
                    status === "COMPLETED" ||
                    status === "DONE"
                );

            }).length;


        /*
         * Active projects
         *
         * Anything that is not completed
         * is considered active/current.
         *
         * This fixes:
         *
         * Total Projects = 1
         * Active Projects = 0
         *
         * when the project has a status such as
         * PLANNED, NEW, PENDING, etc.
         */
        const active =
            projects.filter((project) => {

                const status =
                    String(project.status || "")
                        .trim()
                        .toUpperCase();

                return (
                    status !== "COMPLETED" &&
                    status !== "DONE"
                );

            }).length;


        const planned = Math.max(
            total - completed - active,
            0
        );


        return {
            total,
            completed,
            active,
            planned,
        };

    }, [projects]);


    /* =====================================================
       TASK STATISTICS
       ===================================================== */

    const taskStats = useMemo(() => {

        const completed =
            tasks.filter((task) => {

                const status =
                    String(task.status || "")
                        .trim()
                        .toUpperCase();

                return (
                    status === "DONE" ||
                    status === "COMPLETED"
                );

            }).length;


        const inProgress =
            tasks.filter((task) => {

                const status =
                    String(task.status || "")
                        .trim()
                        .toUpperCase();

                return (
                    status === "IN_PROGRESS" ||
                    status === "IN PROGRESS" ||
                    status === "PROGRESS"
                );

            }).length;


        const pending = Math.max(
            tasks.length -
                completed -
                inProgress,
            0
        );


        const completionRate =
            tasks.length > 0
                ? Math.round(
                      (completed /
                          tasks.length) *
                          100
                  )
                : 0;


        return {
            total: tasks.length,
            completed,
            inProgress,
            pending,
            completionRate,
        };

    }, [tasks]);


    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {

        return (
            sprints.find((sprint) => {

                const status =
                    String(
                        sprint.status || ""
                    )
                        .trim()
                        .toUpperCase();

                return (
                    status === "ACTIVE" ||
                    status === "IN_PROGRESS" ||
                    status === "ONGOING"
                );

            }) ||
            sprints[0] ||
            null
        );

    }, [sprints]);


    /* =====================================================
       PROJECT PROGRESS
       ===================================================== */

    const projectProgress = useMemo(() => {

        return projects.map((project) => {

            const projectId = project.id;


            /*
             * Match tasks to their project.
             */
            const projectTasks =
                tasks.filter((task) => {

                    return (
                        task.projectId ===
                            projectId ||
                        task.project?.id ===
                            projectId
                    );

                });


            /*
             * Completed tasks
             */
            const completed =
                projectTasks.filter(
                    (task) => {

                        const status =
                            String(
                                task.status ||
                                    ""
                            )
                                .trim()
                                .toUpperCase();

                        return (
                            status === "DONE" ||
                            status ===
                                "COMPLETED"
                        );

                    }
                ).length;


            /*
             * Project progress
             */
            const progress =
                projectTasks.length > 0
                    ? Math.round(
                          (completed /
                              projectTasks.length) *
                              100
                      )
                    : 0;


            return {
                ...project,
                taskCount:
                    projectTasks.length,
                completed,
                progress,
            };

        });

    }, [projects, tasks]);


    /* =====================================================
       FEATURED PROJECTS
       ===================================================== */

    const featuredProjects = useMemo(() => {

        return [...projectProgress]
            .sort(
                (a, b) =>
                    b.progress -
                    a.progress
            )
            .slice(0, 4);

    }, [projectProgress]);


    /* =====================================================
       RECENT TASKS
       ===================================================== */

    const recentTasks = useMemo(() => {

        return [...tasks]
            .sort((a, b) => {

                const first =
                    new Date(
                        a.updatedAt ||
                            a.createdAt ||
                            0
                    ).getTime();

                const second =
                    new Date(
                        b.updatedAt ||
                            b.createdAt ||
                            0
                    ).getTime();

                return second - first;

            })
            .slice(0, 5);

    }, [tasks]);


    /* =====================================================
       FORMAT STATUS
       ===================================================== */

    const formatStatus = (status) => {

        if (!status) {
            return "Not started";
        }

        return String(status)
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(
                /\b\w/g,
                (letter) =>
                    letter.toUpperCase()
            );

    };


    /* =====================================================
       REFRESH
       ===================================================== */

    const reloadDashboard = () => {
        window.location.reload();
    };


    /* =====================================================
       ROLE-BASED DASHBOARD
       ===================================================== */

    if (role === "MANAGER") {
        return <ManagerDashboardView />;
    }


    if (role === "MEMBER") {
        return <MemberDashboardView />;
    }


    /* =====================================================
       UNKNOWN ROLE
       ===================================================== */

    if (!user || !role) {

        return (
            <div className="dashboard-fallback">

                <h2>
                    Unable to determine your role
                </h2>

                <p>
                    Please log out and log in again.
                </p>

            </div>
        );

    }


    if (role !== "ADMIN") {

        return (
            <div className="dashboard-fallback">

                <h2>
                    Access configuration issue
                </h2>

                <p>
                    Your account role could not
                    be loaded correctly.
                </p>

            </div>
        );

    }


    /* =====================================================
       ADMIN LOADING
       ===================================================== */

    if (loading) {

        return (
            <div className="dashboard-loading">

                <Spin size="large" />

                <p>
                    Loading your workspace...
                </p>

            </div>
        );

    }


    /* =====================================================
       ADMIN ERROR
       ===================================================== */

    if (error) {

        return (
            <div className="dashboard-error">

                <div className="dashboard-error-card">

                    <h2>
                        Workspace data unavailable
                    </h2>

                    <p>
                        We couldn't load the latest
                        project information.
                    </p>

                    <Button
                        icon={
                            <ReloadOutlined />
                        }
                        onClick={
                            reloadDashboard
                        }
                    >
                        Try Again
                    </Button>

                </div>

            </div>
        );

    }


    /* =====================================================
       ADMIN MAIN DASHBOARD
       ===================================================== */

    return (
        <div className="dashboard-page">

            {/* =================================================
                HEADER
                ================================================= */}

            <section className="dashboard-header">

                <div>

                    <div className="dashboard-eyebrow">
                        ADMIN WORKSPACE
                    </div>

                    <h1>
                        Good to see you,{" "}
                        <span>
                            {user.fullName ||
                                user.username ||
                                "Admin"}
                        </span>
                    </h1>

                    <p>
                        A clear view of what is moving,
                        what is finished, and what needs
                        attention.
                    </p>

                </div>


                <Button
                    className="dashboard-refresh"
                    icon={
                        <ReloadOutlined />
                    }
                    onClick={
                        reloadDashboard
                    }
                >
                    Refresh
                </Button>

            </section>


            {/* =================================================
                WORKSPACE FLOW
                ================================================= */}

            <section className="dashboard-flow">

                <div className="dashboard-flow-intro">

                    <span>
                        WORKSPACE FLOW
                    </span>

                    <strong>
                        Delivery at a glance
                    </strong>

                </div>


                <div className="dashboard-flow-line">

                    {/* PROJECTS */}

                    <div className="dashboard-flow-item">

                        <span className="dashboard-flow-number">
                            01
                        </span>

                        <div>

                            <small>
                                PROJECTS
                            </small>

                            <strong>
                                {
                                    projectStats.total
                                }
                            </strong>

                            <p>
                                {
                                    projectStats.active
                                }{" "}
                                active
                            </p>

                        </div>

                    </div>


                    <div className="dashboard-flow-divider" />


                    {/* WORK */}

                    <div className="dashboard-flow-item">

                        <span className="dashboard-flow-number">
                            02
                        </span>

                        <div>

                            <small>
                                WORK
                            </small>

                            <strong>
                                {taskStats.total}
                            </strong>

                            <p>
                                {
                                    taskStats.completed
                                }{" "}
                                completed
                            </p>

                        </div>

                    </div>


                    <div className="dashboard-flow-divider" />


                    {/* SPRINT */}

                    <div className="dashboard-flow-item">

                        <span className="dashboard-flow-number">
                            03
                        </span>

                        <div>

                            <small>
                                SPRINT
                            </small>

                            <strong>
                                {activeSprint
                                    ? "Active"
                                    : "None"}
                            </strong>

                            <p>
                                {activeSprint?.name ||
                                    "No active sprint"}
                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                MAIN WORKSPACE
                ================================================= */}

            <section className="dashboard-workspace">

                {/* =================================================
                    PROJECT JOURNEY
                    ================================================= */}

                <div className="dashboard-main-column">

                    <div className="dashboard-section-heading">

                        <div>

                            <span>
                                PROJECT JOURNEY
                            </span>

                            <h2>
                                Where work stands
                            </h2>

                        </div>


                        <button
                            onClick={() =>
                                navigate(
                                    "/projects"
                                )
                            }
                        >

                            View all

                            <ArrowRightOutlined />

                        </button>

                    </div>


                    {featuredProjects.length ===
                    0 ? (

                        <div className="dashboard-empty">

                            <Empty
                                description={
                                    "No projects available"
                                }
                            />

                        </div>

                    ) : (

                        <div className="dashboard-project-list">

                            {featuredProjects.map(
                                (project) => (

                                    <div
                                        className="dashboard-project-row"
                                        key={
                                            project.id
                                        }
                                    >

                                        <div className="dashboard-project-icon">

                                            <ProjectOutlined />

                                        </div>


                                        <div className="dashboard-project-info">

                                            <strong>
                                                {project.name ||
                                                    project.title ||
                                                    "Untitled Project"}
                                            </strong>

                                            <span>
                                                {
                                                    project.taskCount
                                                }{" "}
                                                tasks ·{" "}
                                                {
                                                    project.completed
                                                }{" "}
                                                completed
                                            </span>

                                        </div>


                                        <div className="dashboard-project-progress">

                                            <div>

                                                <span>
                                                    Progress
                                                </span>

                                                <strong>
                                                    {
                                                        project.progress
                                                    }
                                                    %
                                                </strong>

                                            </div>


                                            <div className="dashboard-progress-track">

                                                <div
                                                    className="dashboard-progress-fill"
                                                    style={{
                                                        width: `${project.progress}%`,
                                                    }}
                                                />

                                            </div>

                                        </div>

                                    </div>

                                )
                            )}

                        </div>

                    )}

                </div>


                {/* =================================================
                    DELIVERY SIGNAL
                    ================================================= */}

                <aside className="dashboard-side-column">

                    <div className="dashboard-side-heading">

                        <span>
                            DELIVERY SIGNAL
                        </span>

                        <h2>
                            Current rhythm
                        </h2>

                    </div>


                    {/* COMPLETION */}

                    <div className="dashboard-signal">

                        <div className="dashboard-signal-icon">

                            <CheckCircleOutlined />

                        </div>

                        <div>

                            <span>
                                COMPLETION
                            </span>

                            <strong>
                                {
                                    taskStats.completionRate
                                }
                                %
                            </strong>

                            <p>
                                Overall task completion
                            </p>

                        </div>

                    </div>


                    {/* IN PROGRESS */}

                    <div className="dashboard-signal">

                        <div className="dashboard-signal-icon">

                            <ClockCircleOutlined />

                        </div>

                        <div>

                            <span>
                                IN PROGRESS
                            </span>

                            <strong>
                                {
                                    taskStats.inProgress
                                }
                            </strong>

                            <p>
                                Tasks currently moving
                            </p>

                        </div>

                    </div>


                    {/* SPRINT */}

                    <div className="dashboard-signal">

                        <div className="dashboard-signal-icon">

                            <RocketOutlined />

                        </div>

                        <div>

                            <span>
                                SPRINT
                            </span>

                            <strong>
                                {activeSprint
                                    ? activeSprint.name
                                    : "None"}
                            </strong>

                            <p>
                                Current delivery cycle
                            </p>

                        </div>

                    </div>

                </aside>

            </section>


            {/* =================================================
                RECENT WORK
                ================================================= */}

            <section className="dashboard-recent">

                <div className="dashboard-section-heading">

                    <div>

                        <span>
                            RECENT WORK
                        </span>

                        <h2>
                            Latest movement
                        </h2>

                    </div>

                </div>


                {recentTasks.length === 0 ? (

                    <div className="dashboard-empty">

                        <Empty
                            description={
                                "No recent tasks"
                            }
                        />

                    </div>

                ) : (

                    <div className="dashboard-task-strip">

                        {recentTasks.map(
                            (task) => (

                                <div
                                    className="dashboard-task-item"
                                    key={task.id}
                                >

                                    <div>

                                        <strong>
                                            {task.title ||
                                                task.name ||
                                                "Untitled task"}
                                        </strong>

                                        <span>
                                            {formatStatus(
                                                task.status
                                            )}
                                        </span>

                                    </div>


                                    <ArrowRightOutlined />

                                </div>

                            )
                        )}

                    </div>

                )}

            </section>


            {/* =================================================
                ADMINISTRATION
                ================================================= */}

            <section className="dashboard-admin-link">

                <div>

                    <span>
                        ADMINISTRATION
                    </span>

                    <strong>
                        Manage users and workspace resources
                    </strong>

                </div>


                <Button
                    onClick={() =>
                        navigate("/admin")
                    }
                >

                    Open Administration

                    <ArrowRightOutlined />

                </Button>

            </section>

        </div>
    );
}