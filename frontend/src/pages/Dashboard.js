import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    TeamOutlined,
    ThunderboltOutlined,
    CalendarOutlined,
    RightOutlined,
    PlusOutlined,
    SafetyOutlined,
    UserOutlined,
    ProjectOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {

    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);


    /* =====================================================
       CURRENT USER
       ===================================================== */

    const storedUser = localStorage.getItem("user");

    let currentUser = null;

    try {
        currentUser = storedUser
            ? JSON.parse(storedUser)
            : null;
    } catch (error) {
        currentUser = null;
    }

    const role = String(
        currentUser?.role || "MEMBER"
    )
        .replace("ROLE_", "")
        .toUpperCase();

    const currentUserId = currentUser?.id;


    /* =====================================================
       LOAD DATA
       ===================================================== */

    const loadDashboard = async () => {

        try {

            setLoading(true);

            const [
                projectsResponse,
                sprintsResponse,
                tasksResponse,
                usersResponse
            ] = await Promise.all([
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
            ]);

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

        } catch (error) {

            console.error(
                "Dashboard loading error:",
                error
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {
        loadDashboard();
    }, []);


    /* =====================================================
       ALL TASK STATS
       ===================================================== */

    const taskStats = useMemo(() => {

        const total = tasks.length;

        const todo = tasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "TODO"
        ).length;

        const progress = tasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "IN_PROGRESS"
        ).length;

        const review = tasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "REVIEW"
        ).length;

        const done = tasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "DONE"
        ).length;

        return {
            total,
            todo,
            progress,
            review,
            done
        };

    }, [tasks]);


    /* =====================================================
       MEMBER TASKS
       ===================================================== */

    const myTasks = useMemo(() => {

        if (!currentUserId) {
            return [];
        }

        return tasks.filter(task => {

            const assignedId =
                task?.assignedTo?.id ??
                task?.assignee?.id ??
                task?.user?.id;

            return String(assignedId) ===
                String(currentUserId);

        });

    }, [tasks, currentUserId]);


    const myTaskStats = useMemo(() => {

        const total = myTasks.length;

        const todo = myTasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "TODO"
        ).length;

        const progress = myTasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "IN_PROGRESS"
        ).length;

        const review = myTasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "REVIEW"
        ).length;

        const done = myTasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "DONE"
        ).length;

        return {
            total,
            todo,
            progress,
            review,
            done
        };

    }, [myTasks]);


    const myCompletionRate =
        myTaskStats.total > 0
            ? Math.round(
                (myTaskStats.done /
                    myTaskStats.total) *
                100
            )
            : 0;


    /* =====================================================
       OVERALL COMPLETION
       ===================================================== */

    const completionRate =
        taskStats.total > 0
            ? Math.round(
                (taskStats.done /
                    taskStats.total) *
                100
            )
            : 0;


    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {

        if (!sprints.length) {
            return null;
        }

        const today = new Date();

        const active = sprints.find(sprint => {

            if (
                !sprint.startDate ||
                !sprint.endDate
            ) {
                return false;
            }

            const start =
                new Date(sprint.startDate);

            const end =
                new Date(sprint.endDate);

            return (
                today >= start &&
                today <= end
            );

        });

        return active || sprints[0];

    }, [sprints]);


    /* =====================================================
       ACTIVE SPRINT TASKS
       ===================================================== */

    const activeSprintTasks = useMemo(() => {

        if (!activeSprint) {
            return [];
        }

        return tasks.filter(
            task =>
                task?.sprint?.id ===
                activeSprint.id
        );

    }, [tasks, activeSprint]);


    const sprintDone =
        activeSprintTasks.filter(
            task =>
                String(task?.status)
                    .toUpperCase() === "DONE"
        ).length;


    const sprintProgress =
        activeSprintTasks.length > 0
            ? Math.round(
                (sprintDone /
                    activeSprintTasks.length) *
                100
            )
            : 0;


    /* =====================================================
       PRIORITY TASKS
       ===================================================== */

    const highPriorityTasks = useMemo(() => {

        return tasks.filter(task => {

            const priority =
                String(task?.priority || "")
                    .toUpperCase();

            const status =
                String(task?.status || "")
                    .toUpperCase();

            return (
                priority === "HIGH" &&
                status !== "DONE"
            );

        });

    }, [tasks]);


    const myHighPriorityTasks =
        useMemo(() => {

            return myTasks.filter(task => {

                const priority =
                    String(task?.priority || "")
                        .toUpperCase();

                const status =
                    String(task?.status || "")
                        .toUpperCase();

                return (
                    priority === "HIGH" &&
                    status !== "DONE"
                );

            });

        }, [myTasks]);


    /* =====================================================
       UPCOMING TASKS
       ===================================================== */

    const upcomingTasks = useMemo(() => {

        return [...tasks]
            .filter(
                task =>
                    String(task?.status || "")
                        .toUpperCase() !== "DONE" &&
                    task?.dueDate
            )
            .sort(
                (a, b) =>
                    new Date(a.dueDate) -
                    new Date(b.dueDate)
            )
            .slice(0, 4);

    }, [tasks]);


    const myUpcomingTasks = useMemo(() => {

        return [...myTasks]
            .filter(
                task =>
                    String(task?.status || "")
                        .toUpperCase() !== "DONE" &&
                    task?.dueDate
            )
            .sort(
                (a, b) =>
                    new Date(a.dueDate) -
                    new Date(b.dueDate)
            )
            .slice(0, 4);

    }, [myTasks]);


    /* =====================================================
       PROJECT PROGRESS
       ===================================================== */

    const projectProgress = useMemo(() => {

        return projects.map(project => {

            const projectSprints =
                sprints.filter(
                    sprint =>
                        sprint?.project?.id ===
                        project.id
                );

            const projectTasks =
                tasks.filter(task =>
                    projectSprints.some(
                        sprint =>
                            sprint.id ===
                            task?.sprint?.id
                    )
                );

            const completed =
                projectTasks.filter(
                    task =>
                        String(task?.status)
                            .toUpperCase() === "DONE"
                ).length;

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
                taskCount: projectTasks.length,
                progress
            };

        });

    }, [projects, sprints, tasks]);


    /* =====================================================
       MANAGER TEAM WORKLOAD
       ===================================================== */

    const teamWorkload = useMemo(() => {

        return users
            .map(user => {

                const assignedTasks =
                    tasks.filter(task => {

                        const assignedId =
                            task?.assignedTo?.id ??
                            task?.assignee?.id ??
                            task?.user?.id;

                        return String(assignedId) ===
                            String(user?.id);

                    });

                const completed =
                    assignedTasks.filter(
                        task =>
                            String(task?.status)
                                .toUpperCase() === "DONE"
                    ).length;

                return {
                    ...user,
                    taskCount: assignedTasks.length,
                    completed
                };

            })
            .filter(
                user =>
                    user.taskCount > 0
            )
            .sort(
                (a, b) =>
                    b.taskCount -
                    a.taskCount
            )
            .slice(0, 5);

    }, [users, tasks]);


    /* =====================================================
       HELPERS
       ===================================================== */

    const formatDate = (date) => {

        if (!date) {
            return "No date";
        }

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short"
            }
        );

    };


    const getInitial = (value) => {

        if (!value) {
            return "?";
        }

        return String(value)
            .charAt(0)
            .toUpperCase();

    };


    const displayName =
        currentUser?.fullName ||
        currentUser?.username ||
        "User";


    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {

        return (

            <div className="tasktide-dashboard">

                <div className="dashboard-loading">

                    <ThunderboltOutlined />

                    <h2>
                        Preparing your workspace...
                    </h2>

                    <p>
                        Reading the latest project activity
                    </p>

                </div>

            </div>

        );

    }


    /* =====================================================
       ADMIN DASHBOARD
       ===================================================== */

    if (role === "ADMIN") {

        return (

            <div className="tasktide-dashboard">

                <section className="dashboard-intro">

                    <div>

                        <div className="dashboard-eyebrow">
                            ADMINISTRATOR WORKSPACE
                        </div>

                        <h1>
                            Control the
                            <span> whole workspace.</span>
                        </h1>

                        <p>
                            Monitor projects, people and delivery
                            from one central command view.
                        </p>

                    </div>

                    <div className="dashboard-actions">

                        <button
                            className="dashboard-refresh"
                            onClick={loadDashboard}
                        >
                            Refresh
                        </button>

                        <button
                            className="dashboard-new-project"
                            onClick={() =>
                                navigate("/admin")
                            }
                        >
                            <SafetyOutlined />
                            Administration
                        </button>

                    </div>

                </section>


                <section className="dashboard-command">

                    <div className="command-main">

                        <div className="command-icon">
                            <SafetyOutlined />
                        </div>

                        <div>

                            <span>
                                SYSTEM PULSE
                            </span>

                            <strong>
                                {activeSprint
                                    ? activeSprint.name
                                    : "Workspace ready"}
                            </strong>

                        </div>

                    </div>

                    <div className="command-metric">

                        <small>
                            COMPLETION
                        </small>

                        <strong>
                            {completionRate}%
                        </strong>

                    </div>

                    <div className="command-metric">

                        <small>
                            OPEN WORK
                        </small>

                        <strong>
                            {taskStats.total -
                                taskStats.done}
                        </strong>

                    </div>

                    <div className="command-metric">

                        <small>
                            PEOPLE
                        </small>

                        <strong>
                            {users.length}
                        </strong>

                    </div>

                </section>


                <section className="dashboard-grid">

                    <div className="dashboard-panel workflow-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    SYSTEM FLOW
                                </span>

                                <h2>
                                    Work distribution
                                </h2>

                            </div>

                            <div className="panel-total">
                                {taskStats.total} tasks
                            </div>

                        </div>


                        <div className="workflow-map">

                            <div className="workflow-stage">

                                <div className="stage-number">
                                    {taskStats.todo}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        TODO
                                    </span>

                                    <small>
                                        Queue
                                    </small>

                                </div>

                            </div>


                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>


                            <div className="workflow-stage active">

                                <div className="stage-number">
                                    {taskStats.progress}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        IN PROGRESS
                                    </span>

                                    <small>
                                        Building
                                    </small>

                                </div>

                            </div>


                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>


                            <div className="workflow-stage">

                                <div className="stage-number">
                                    {taskStats.review}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        REVIEW
                                    </span>

                                    <small>
                                        Checking
                                    </small>

                                </div>

                            </div>


                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>


                            <div className="workflow-stage completed">

                                <div className="stage-number">
                                    {taskStats.done}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        DONE
                                    </span>

                                    <small>
                                        Delivered
                                    </small>

                                </div>

                            </div>

                        </div>

                    </div>


                    <div className="dashboard-panel sprint-focus">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    CURRENT CYCLE
                                </span>

                                <h2>
                                    {activeSprint
                                        ? activeSprint.name
                                        : "No sprint"}
                                </h2>

                            </div>

                            <ClockCircleOutlined />

                        </div>


                        {activeSprint ? (

                            <div className="sprint-progress-area">

                                <div className="sprint-ring">

                                    <strong>
                                        {sprintProgress}%
                                    </strong>

                                    <span>
                                        done
                                    </span>

                                </div>

                                <div className="sprint-info">

                                    <p>

                                        {formatDate(
                                            activeSprint.startDate
                                        )}

                                        <span>
                                            →
                                        </span>

                                        {formatDate(
                                            activeSprint.endDate
                                        )}

                                    </p>

                                    <strong>

                                        {sprintDone}

                                        <span>
                                            /
                                            {activeSprintTasks.length}
                                        </span>

                                    </strong>

                                    <small>
                                        tasks completed
                                    </small>

                                </div>

                            </div>

                        ) : (

                            <div className="empty-state">
                                No sprint data available.
                            </div>

                        )}

                    </div>


                    <div className="dashboard-panel priority-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    ATTENTION
                                </span>

                                <h2>
                                    Priority queue
                                </h2>

                            </div>

                            <span className="priority-count">
                                {highPriorityTasks.length}
                            </span>

                        </div>


                        {highPriorityTasks.length === 0 ? (

                            <div className="clear-state">

                                <CheckCircleOutlined />

                                <strong>
                                    Everything is under control.
                                </strong>

                                <span>
                                    No unfinished high-priority tasks.
                                </span>

                            </div>

                        ) : (

                            <div className="priority-list">

                                {highPriorityTasks
                                    .slice(0, 4)
                                    .map(task => (

                                        <button
                                            key={task.id}
                                            className="priority-item"
                                            onClick={() =>
                                                navigate(
                                                    `/task/${task.id}`
                                                )
                                            }
                                        >

                                            <div className="priority-mark">
                                                !
                                            </div>

                                            <div>

                                                <strong>
                                                    {task.title}
                                                </strong>

                                                <span>
                                                    {task.assignedTo
                                                        ?.fullName ||
                                                        "Unassigned"}
                                                </span>

                                            </div>

                                            <RightOutlined />

                                        </button>

                                    ))}

                            </div>

                        )}

                    </div>


                    <div className="dashboard-panel projects-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    PORTFOLIO
                                </span>

                                <h2>
                                    Projects in motion
                                </h2>

                            </div>

                            <button
                                className="panel-view-all"
                                onClick={() =>
                                    navigate("/projects")
                                }
                            >
                                View all
                                <ArrowRightOutlined />
                            </button>

                        </div>


                        <div className="project-landscape">

                            {projectProgress
                                .slice(0, 4)
                                .map(project => (

                                    <button
                                        key={project.id}
                                        className="project-line"
                                        onClick={() =>
                                            navigate("/projects")
                                        }
                                    >

                                        <div className="project-name">

                                            <div className="project-dot">
                                                {getInitial(
                                                    project.name
                                                )}
                                            </div>

                                            <div>

                                                <strong>
                                                    {project.name}
                                                </strong>

                                                <span>
                                                    {project.taskCount}
                                                    {" "}
                                                    tasks
                                                </span>

                                            </div>

                                        </div>


                                        <div className="project-progress">

                                            <div className="progress-track">

                                                <div
                                                    className="progress-fill"
                                                    style={{
                                                        width:
                                                            `${project.progress}%`
                                                    }}
                                                />

                                            </div>

                                            <strong>
                                                {project.progress}%
                                            </strong>

                                        </div>

                                    </button>

                                ))}

                            {projectProgress.length === 0 && (

                                <div className="empty-state">
                                    No projects available.
                                </div>

                            )}

                        </div>

                    </div>


                    <div className="dashboard-panel people-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    ACCESS
                                </span>

                                <h2>
                                    Workspace people
                                </h2>

                            </div>

                            <TeamOutlined />

                        </div>


                        <div className="people-summary">

                            <div className="people-number">
                                {users.length}
                            </div>

                            <div>

                                <strong>
                                    registered users
                                </strong>

                                <span>
                                    Across {projects.length}{" "}
                                    {projects.length === 1
                                        ? "project"
                                        : "projects"}
                                </span>

                            </div>

                        </div>


                        <button
                            className="panel-link"
                            onClick={() =>
                                navigate("/teams")
                            }
                        >
                            Manage people
                            <RightOutlined />
                        </button>

                    </div>


                    <div className="dashboard-panel upcoming-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    OPERATIONS
                                </span>

                                <h2>
                                    Upcoming work
                                </h2>

                            </div>

                            <CalendarOutlined />

                        </div>


                        {upcomingTasks.length === 0 ? (

                            <div className="empty-state">
                                No upcoming tasks.
                            </div>

                        ) : (

                            <div className="upcoming-list">

                                {upcomingTasks.map(task => (

                                    <button
                                        key={task.id}
                                        className="upcoming-item"
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >

                                        <div className="date-box">

                                            <strong>
                                                {new Date(
                                                    task.dueDate
                                                ).getDate()}
                                            </strong>

                                            <span>
                                                {new Date(
                                                    task.dueDate
                                                ).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        month: "short"
                                                    }
                                                )}
                                            </span>

                                        </div>

                                        <div className="upcoming-task">

                                            <strong>
                                                {task.title}
                                            </strong>

                                            <span>
                                                {String(
                                                    task.status || ""
                                                ).replace(
                                                    "_",
                                                    " "
                                                )}
                                            </span>

                                        </div>

                                        <RightOutlined />

                                    </button>

                                ))}

                            </div>

                        )}

                    </div>

                </section>

            </div>

        );

    }


    /* =====================================================
       MANAGER DASHBOARD
       ===================================================== */

    if (role === "MANAGER") {

        return (

            <div className="tasktide-dashboard">

                <section className="dashboard-intro">

                    <div>

                        <div className="dashboard-eyebrow">
                            MANAGER WORKSPACE
                        </div>

                        <h1>
                            Move the project
                            <span> forward.</span>
                        </h1>

                        <p>
                            Track delivery, unblock work and keep
                            your team aligned with the current sprint.
                        </p>

                    </div>

                    <div className="dashboard-actions">

                        <button
                            className="dashboard-refresh"
                            onClick={loadDashboard}
                        >
                            Refresh
                        </button>

                        <button
                            className="dashboard-new-project"
                            onClick={() =>
                                navigate("/projects")
                            }
                        >
                            <PlusOutlined />
                            Projects
                        </button>

                    </div>

                </section>


                <section className="dashboard-command">

                    <div className="command-main">

                        <div className="command-icon">
                            <ThunderboltOutlined />
                        </div>

                        <div>

                            <span>
                                SPRINT COMMAND
                            </span>

                            <strong>
                                {activeSprint
                                    ? activeSprint.name
                                    : "No active sprint"}
                            </strong>

                        </div>

                    </div>

                    <div className="command-metric">

                        <small>
                            DELIVERY
                        </small>

                        <strong>
                            {completionRate}%
                        </strong>

                    </div>

                    <div className="command-metric">

                        <small>
                            OPEN WORK
                        </small>

                        <strong>
                            {taskStats.total -
                                taskStats.done}
                        </strong>

                    </div>

                    <div className="command-metric">

                        <small>
                            PEOPLE
                        </small>

                        <strong>
                            {users.length}
                        </strong>

                    </div>

                </section>


                <section className="dashboard-grid">

                    <div className="dashboard-panel sprint-focus">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    DELIVERY
                                </span>

                                <h2>
                                    Sprint health
                                </h2>

                            </div>

                            <ClockCircleOutlined />

                        </div>


                        {activeSprint ? (

                            <>

                                <div className="sprint-progress-area">

                                    <div className="sprint-ring">

                                        <strong>
                                            {sprintProgress}%
                                        </strong>

                                        <span>
                                            done
                                        </span>

                                    </div>

                                    <div className="sprint-info">

                                        <strong>
                                            {sprintDone}
                                            <span>
                                                /
                                                {activeSprintTasks.length}
                                            </span>
                                        </strong>

                                        <small>
                                            tasks completed
                                        </small>

                                        <p>

                                            {formatDate(
                                                activeSprint.startDate
                                            )}

                                            <span>
                                                →
                                            </span>

                                            {formatDate(
                                                activeSprint.endDate
                                            )}

                                        </p>

                                    </div>

                                </div>

                                <button
                                    className="panel-link"
                                    onClick={() => {

                                        if (
                                            activeSprint.project?.id
                                        ) {
                                            navigate(
                                                `/board/${activeSprint.project.id}`
                                            );
                                        } else {
                                            navigate("/projects");
                                        }

                                    }}
                                >
                                    Open sprint board
                                    <RightOutlined />
                                </button>

                            </>

                        ) : (

                            <div className="empty-state">
                                No active sprint.
                            </div>

                        )}

                    </div>


                    <div className="dashboard-panel priority-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    MANAGER ATTENTION
                                </span>

                                <h2>
                                    Work needing action
                                </h2>

                            </div>

                            <span className="priority-count">
                                {highPriorityTasks.length}
                            </span>

                        </div>


                        {highPriorityTasks.length === 0 ? (

                            <div className="clear-state">

                                <CheckCircleOutlined />

                                <strong>
                                    No critical work waiting.
                                </strong>

                                <span>
                                    Your high-priority queue is clear.
                                </span>

                            </div>

                        ) : (

                            <div className="priority-list">

                                {highPriorityTasks
                                    .slice(0, 4)
                                    .map(task => (

                                        <button
                                            key={task.id}
                                            className="priority-item"
                                            onClick={() =>
                                                navigate(
                                                    `/task/${task.id}`
                                                )
                                            }
                                        >

                                            <div className="priority-mark">
                                                !
                                            </div>

                                            <div>

                                                <strong>
                                                    {task.title}
                                                </strong>

                                                <span>
                                                    {task.assignedTo
                                                        ?.fullName ||
                                                        "Unassigned"}
                                                </span>

                                            </div>

                                            <RightOutlined />

                                        </button>

                                    ))}

                            </div>

                        )}

                    </div>


                    <div className="dashboard-panel workflow-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    FLOW
                                </span>

                                <h2>
                                    Delivery pipeline
                                </h2>

                            </div>

                            <div className="panel-total">
                                {taskStats.total} tasks
                            </div>

                        </div>


                        <div className="workflow-map">

                            <div className="workflow-stage">

                                <div className="stage-number">
                                    {taskStats.todo}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        TODO
                                    </span>

                                    <small>
                                        Queue
                                    </small>

                                </div>

                            </div>

                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>

                            <div className="workflow-stage active">

                                <div className="stage-number">
                                    {taskStats.progress}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        IN PROGRESS
                                    </span>

                                    <small>
                                        Building
                                    </small>

                                </div>

                            </div>

                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>

                            <div className="workflow-stage">

                                <div className="stage-number">
                                    {taskStats.review}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        REVIEW
                                    </span>

                                    <small>
                                        Checking
                                    </small>

                                </div>

                            </div>

                            <div className="workflow-arrow">
                                <ArrowRightOutlined />
                            </div>

                            <div className="workflow-stage completed">

                                <div className="stage-number">
                                    {taskStats.done}
                                </div>

                                <div className="stage-line">

                                    <span>
                                        DONE
                                    </span>

                                    <small>
                                        Delivered
                                    </small>

                                </div>

                            </div>

                        </div>

                    </div>


                    <div className="dashboard-panel people-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    TEAM SIGNAL
                                </span>

                                <h2>
                                    Current workload
                                </h2>

                            </div>

                            <TeamOutlined />

                        </div>


                        {teamWorkload.length === 0 ? (

                            <div className="empty-state">
                                No assigned work yet.
                            </div>

                        ) : (

                            <div className="team-workload-list">

                                {teamWorkload.map(user => (

                                    <div
                                        key={user.id}
                                        className="team-workload-row"
                                    >

                                        <div className="dashboard-avatar">
                                            {getInitial(
                                                user.fullName ||
                                                user.username
                                            )}
                                        </div>

                                        <div>

                                            <strong>
                                                {user.fullName ||
                                                    user.username}
                                            </strong>

                                            <span>
                                                {user.completed}
                                                {" "}
                                                completed ·{" "}
                                                {user.taskCount}
                                                {" "}
                                                assigned
                                            </span>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                        <button
                            className="panel-link"
                            onClick={() =>
                                navigate("/teams")
                            }
                        >
                            Open team
                            <RightOutlined />
                        </button>

                    </div>


                    <div className="dashboard-panel projects-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    PORTFOLIO
                                </span>

                                <h2>
                                    Projects in motion
                                </h2>

                            </div>

                            <button
                                className="panel-view-all"
                                onClick={() =>
                                    navigate("/projects")
                                }
                            >
                                View all
                                <ArrowRightOutlined />
                            </button>

                        </div>


                        <div className="project-landscape">

                            {projectProgress
                                .slice(0, 4)
                                .map(project => (

                                    <button
                                        key={project.id}
                                        className="project-line"
                                        onClick={() =>
                                            navigate(
                                                "/projects"
                                            )
                                        }
                                    >

                                        <div className="project-name">

                                            <div className="project-dot">
                                                {getInitial(
                                                    project.name
                                                )}
                                            </div>

                                            <div>

                                                <strong>
                                                    {project.name}
                                                </strong>

                                                <span>
                                                    {project.taskCount}
                                                    {" "}
                                                    tasks
                                                </span>

                                            </div>

                                        </div>


                                        <div className="project-progress">

                                            <div className="progress-track">

                                                <div
                                                    className="progress-fill"
                                                    style={{
                                                        width:
                                                            `${project.progress}%`
                                                    }}
                                                />

                                            </div>

                                            <strong>
                                                {project.progress}%
                                            </strong>

                                        </div>

                                    </button>

                                ))}

                        </div>

                    </div>


                    <div className="dashboard-panel upcoming-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    DEADLINES
                                </span>

                                <h2>
                                    Next to move
                                </h2>

                            </div>

                            <CalendarOutlined />

                        </div>


                        {upcomingTasks.length === 0 ? (

                            <div className="empty-state">
                                No upcoming deadlines.
                            </div>

                        ) : (

                            <div className="upcoming-list">

                                {upcomingTasks.map(task => (

                                    <button
                                        key={task.id}
                                        className="upcoming-item"
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >

                                        <div className="date-box">

                                            <strong>
                                                {new Date(
                                                    task.dueDate
                                                ).getDate()}
                                            </strong>

                                            <span>
                                                {new Date(
                                                    task.dueDate
                                                ).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        month: "short"
                                                    }
                                                )}
                                            </span>

                                        </div>

                                        <div className="upcoming-task">

                                            <strong>
                                                {task.title}
                                            </strong>

                                            <span>
                                                {String(
                                                    task.status || ""
                                                ).replace(
                                                    "_",
                                                    " "
                                                )}
                                            </span>

                                        </div>

                                        <RightOutlined />

                                    </button>

                                ))}

                            </div>

                        )}

                    </div>

                </section>

            </div>

        );

    }


    /* =====================================================
       MEMBER DASHBOARD
       ===================================================== */

    return (

        <div className="tasktide-dashboard">

            <section className="dashboard-intro">

                <div>

                    <div className="dashboard-eyebrow">
                        MY WORKSPACE
                    </div>

                    <h1>
                        Good to see you,
                        <span> {displayName.split(" ")[0]}.</span>
                    </h1>

                    <p>
                        Focus on your assigned work, deadlines
                        and the next task that needs your attention.
                    </p>

                </div>

                <div className="dashboard-actions">

                    <button
                        className="dashboard-refresh"
                        onClick={loadDashboard}
                    >
                        Refresh
                    </button>

                    <button
                        className="dashboard-new-project"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        <ProjectOutlined />
                        My Projects
                    </button>

                </div>

            </section>


            <section className="dashboard-command">

                <div className="command-main">

                    <div className="command-icon">
                        <UserOutlined />
                    </div>

                    <div>

                        <span>
                            YOUR CURRENT FOCUS
                        </span>

                        <strong>
                            {activeSprint
                                ? activeSprint.name
                                : "No active sprint"}
                        </strong>

                    </div>

                </div>


                <div className="command-metric">

                    <small>
                        MY COMPLETION
                    </small>

                    <strong>
                        {myCompletionRate}%
                    </strong>

                </div>


                <div className="command-metric">

                    <small>
                        MY OPEN WORK
                    </small>

                    <strong>
                        {myTaskStats.total -
                            myTaskStats.done}
                    </strong>

                </div>


                <div className="command-metric">

                    <small>
                        HIGH PRIORITY
                    </small>

                    <strong>
                        {myHighPriorityTasks.length}
                    </strong>

                </div>

            </section>


            <section className="dashboard-grid">

                <div className="dashboard-panel workflow-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                MY WORKFLOW
                            </span>

                            <h2>
                                Your task journey
                            </h2>

                        </div>

                        <div className="panel-total">
                            {myTaskStats.total} tasks
                        </div>

                    </div>


                    <div className="workflow-map">

                        <div className="workflow-stage">

                            <div className="stage-number">
                                {myTaskStats.todo}
                            </div>

                            <div className="stage-line">

                                <span>
                                    TODO
                                </span>

                                <small>
                                    To start
                                </small>

                            </div>

                        </div>


                        <div className="workflow-arrow">
                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-stage active">

                            <div className="stage-number">
                                {myTaskStats.progress}
                            </div>

                            <div className="stage-line">

                                <span>
                                    IN PROGRESS
                                </span>

                                <small>
                                    Working
                                </small>

                            </div>

                        </div>


                        <div className="workflow-arrow">
                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-stage">

                            <div className="stage-number">
                                {myTaskStats.review}
                            </div>

                            <div className="stage-line">

                                <span>
                                    REVIEW
                                </span>

                                <small>
                                    Submitted
                                </small>

                            </div>

                        </div>


                        <div className="workflow-arrow">
                            <ArrowRightOutlined />
                        </div>


                        <div className="workflow-stage completed">

                            <div className="stage-number">
                                {myTaskStats.done}
                            </div>

                            <div className="stage-line">

                                <span>
                                    DONE
                                </span>

                                <small>
                                    Finished
                                </small>

                            </div>

                        </div>

                    </div>

                </div>


                <div className="dashboard-panel priority-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                YOUR ATTENTION
                            </span>

                            <h2>
                                High-priority tasks
                            </h2>

                        </div>

                        <span className="priority-count">
                            {myHighPriorityTasks.length}
                        </span>

                    </div>


                    {myHighPriorityTasks.length === 0 ? (

                        <div className="clear-state">

                            <CheckCircleOutlined />

                            <strong>
                                Your priority queue is clear.
                            </strong>

                            <span>
                                No unfinished high-priority tasks assigned
                                to you.
                            </span>

                        </div>

                    ) : (

                        <div className="priority-list">

                            {myHighPriorityTasks
                                .slice(0, 4)
                                .map(task => (

                                    <button
                                        key={task.id}
                                        className="priority-item"
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >

                                        <div className="priority-mark">
                                            !
                                        </div>

                                        <div>

                                            <strong>
                                                {task.title}
                                            </strong>

                                            <span>
                                                {String(
                                                    task.status || ""
                                                ).replace(
                                                    "_",
                                                    " "
                                                )}
                                            </span>

                                        </div>

                                        <RightOutlined />

                                    </button>

                                ))}

                        </div>

                    )}

                </div>


                <div className="dashboard-panel sprint-focus">

                    <div className="panel-heading">

                        <div>

                            <span>
                                CURRENT SPRINT
                            </span>

                            <h2>
                                {activeSprint
                                    ? activeSprint.name
                                    : "No sprint"}
                            </h2>

                        </div>

                        <ClockCircleOutlined />

                    </div>


                    {activeSprint ? (

                        <>

                            <div className="sprint-progress-area">

                                <div className="sprint-ring">

                                    <strong>
                                        {sprintProgress}%
                                    </strong>

                                    <span>
                                        sprint
                                    </span>

                                </div>


                                <div className="sprint-info">

                                    <strong>

                                        {sprintDone}

                                        <span>
                                            /
                                            {activeSprintTasks.length}
                                        </span>

                                    </strong>

                                    <small>
                                        overall sprint completion
                                    </small>

                                    <p>

                                        {formatDate(
                                            activeSprint.startDate
                                        )}

                                        <span>
                                            →
                                        </span>

                                        {formatDate(
                                            activeSprint.endDate
                                        )}

                                    </p>

                                </div>

                            </div>


                            <button
                                className="panel-link"
                                onClick={() => {

                                    if (
                                        activeSprint.project?.id
                                    ) {
                                        navigate(
                                            `/board/${activeSprint.project.id}`
                                        );
                                    } else {
                                        navigate("/projects");
                                    }

                                }}
                            >
                                Open sprint board
                                <RightOutlined />
                            </button>

                        </>

                    ) : (

                        <div className="empty-state">
                            No sprint available.
                        </div>

                    )}

                </div>


                <div className="dashboard-panel upcoming-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                DEADLINES
                            </span>

                            <h2>
                                Your next moves
                            </h2>

                        </div>

                        <CalendarOutlined />

                    </div>


                    {myUpcomingTasks.length === 0 ? (

                        <div className="empty-state">
                            You have no upcoming deadlines.
                        </div>

                    ) : (

                        <div className="upcoming-list">

                            {myUpcomingTasks.map(task => (

                                <button
                                    key={task.id}
                                    className="upcoming-item"
                                    onClick={() =>
                                        navigate(
                                            `/task/${task.id}`
                                        )
                                    }
                                >

                                    <div className="date-box">

                                        <strong>
                                            {new Date(
                                                task.dueDate
                                            ).getDate()}
                                        </strong>

                                        <span>
                                            {new Date(
                                                task.dueDate
                                            ).toLocaleDateString(
                                                "en-IN",
                                                {
                                                    month: "short"
                                                }
                                            )}
                                        </span>

                                    </div>


                                    <div className="upcoming-task">

                                        <strong>
                                            {task.title}
                                        </strong>

                                        <span>
                                            {String(
                                                task.status || ""
                                            ).replace(
                                                "_",
                                                " "
                                            )}
                                        </span>

                                    </div>


                                    <RightOutlined />

                                </button>

                            ))}

                        </div>

                    )}

                </div>


                <div className="dashboard-panel projects-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                WORKSPACE
                            </span>

                            <h2>
                                Projects in motion
                            </h2>

                        </div>

                        <button
                            className="panel-view-all"
                            onClick={() =>
                                navigate("/projects")
                            }
                        >
                            View all
                            <ArrowRightOutlined />
                        </button>

                    </div>


                    <div className="project-landscape">

                        {projectProgress
                            .slice(0, 4)
                            .map(project => (

                                <button
                                    key={project.id}
                                    className="project-line"
                                    onClick={() =>
                                        navigate("/projects")
                                    }
                                >

                                    <div className="project-name">

                                        <div className="project-dot">
                                            {getInitial(
                                                project.name
                                            )}
                                        </div>

                                        <div>

                                            <strong>
                                                {project.name}
                                            </strong>

                                            <span>
                                                {project.taskCount}
                                                {" "}
                                                tasks
                                            </span>

                                        </div>

                                    </div>


                                    <div className="project-progress">

                                        <div className="progress-track">

                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width:
                                                        `${project.progress}%`
                                                }}
                                            />

                                        </div>

                                        <strong>
                                            {project.progress}%
                                        </strong>

                                    </div>

                                </button>

                            ))}

                        {projectProgress.length === 0 && (

                            <div className="empty-state">
                                No projects available.
                            </div>

                        )}

                    </div>

                </div>


                <div className="dashboard-panel people-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                COLLABORATION
                            </span>

                            <h2>
                                Your workspace
                            </h2>

                        </div>

                        <TeamOutlined />

                    </div>


                    <div className="people-summary">

                        <div className="people-number">
                            {users.length}
                        </div>

                        <div>

                            <strong>
                                workspace members
                            </strong>

                            <span>
                                Collaborating across{" "}
                                {projects.length}{" "}
                                {projects.length === 1
                                    ? "project"
                                    : "projects"}
                            </span>

                        </div>

                    </div>


                    <div className="avatar-stack">

                        {users
                            .slice(0, 6)
                            .map(user => (

                                <div
                                    key={user.id}
                                    className="dashboard-avatar"
                                    title={
                                        user.fullName ||
                                        user.username
                                    }
                                >
                                    {getInitial(
                                        user.fullName ||
                                        user.username
                                    )}
                                </div>

                            ))}

                        {users.length > 6 && (

                            <div className="dashboard-avatar more">
                                +{users.length - 6}
                            </div>

                        )}

                    </div>

                </div>

            </section>

        </div>

    );
}