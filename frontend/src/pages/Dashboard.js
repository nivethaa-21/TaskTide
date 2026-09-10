import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ProjectOutlined,
    TeamOutlined,
    ThunderboltOutlined,
    CalendarOutlined,
    RightOutlined,
    PlusOutlined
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

            setProjects(projectsResponse.data || []);
            setSprints(sprintsResponse.data || []);
            setTasks(tasksResponse.data || []);
            setUsers(usersResponse.data || []);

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
       CALCULATIONS
       ===================================================== */

    const taskStats = useMemo(() => {

        const total = tasks.length;

        const todo = tasks.filter(
            task => task.status === "TODO"
        ).length;

        const progress = tasks.filter(
            task => task.status === "IN_PROGRESS"
        ).length;

        const review = tasks.filter(
            task => task.status === "REVIEW"
        ).length;

        const done = tasks.filter(
            task => task.status === "DONE"
        ).length;

        return {
            total,
            todo,
            progress,
            review,
            done
        };

    }, [tasks]);


    const completionRate = useMemo(() => {

        if (!tasks.length) {
            return 0;
        }

        return Math.round(
            (taskStats.done / tasks.length) * 100
        );

    }, [tasks, taskStats.done]);


    /* =====================================================
       ACTIVE SPRINT
       ===================================================== */

    const activeSprint = useMemo(() => {

        if (!sprints.length) {
            return null;
        }

        const today = new Date();

        const active = sprints.find(sprint => {

            if (!sprint.startDate || !sprint.endDate) {
                return false;
            }

            const start = new Date(
                sprint.startDate
            );

            const end = new Date(
                sprint.endDate
            );

            return (
                today >= start &&
                today <= end
            );

        });

        return active || sprints[0];

    }, [sprints]);


    /* =====================================================
       SPRINT TASKS
       ===================================================== */

    const activeSprintTasks = useMemo(() => {

        if (!activeSprint) {
            return [];
        }

        return tasks.filter(
            task =>
                task.sprint?.id === activeSprint.id
        );

    }, [tasks, activeSprint]);


    const sprintDone = activeSprintTasks.filter(
        task => task.status === "DONE"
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
       PRIORITY
       ===================================================== */

    const highPriorityTasks = tasks.filter(
        task =>
            task.priority === "HIGH" &&
            task.status !== "DONE"
    );


    /* =====================================================
       UPCOMING TASKS
       ===================================================== */

    const upcomingTasks = useMemo(() => {

        return [...tasks]
            .filter(
                task =>
                    task.status !== "DONE" &&
                    task.dueDate
            )
            .sort(
                (a, b) =>
                    new Date(a.dueDate) -
                    new Date(b.dueDate)
            )
            .slice(0, 4);

    }, [tasks]);


    /* =====================================================
       PROJECT PROGRESS
       ===================================================== */

    const projectProgress = projects.map(project => {

        const projectSprints = sprints.filter(
            sprint =>
                sprint.project?.id === project.id
        );

        const projectTasks = tasks.filter(task =>
            projectSprints.some(
                sprint =>
                    sprint.id === task.sprint?.id
            )
        );

        const completed = projectTasks.filter(
            task => task.status === "DONE"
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

        return value
            .charAt(0)
            .toUpperCase();

    };


    return (

        <div className="tasktide-dashboard">

            {/* =================================================
               TOP INTRO
               ================================================= */}

            <section className="dashboard-intro">

                <div>

                    <div className="dashboard-eyebrow">
                        WORKSPACE OVERVIEW
                    </div>

                    <h1>
                        Keep the work
                        <span> moving.</span>
                    </h1>

                    <p>
                        Your projects, people and progress —
                        in one place.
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
                        New Project
                    </button>

                </div>

            </section>


            {/* =================================================
               COMMAND STRIP
               ================================================= */}

            <section className="dashboard-command">

                <div className="command-main">

                    <div className="command-icon">
                        <ThunderboltOutlined />
                    </div>

                    <div>

                        <span>
                            CURRENT PULSE
                        </span>

                        <strong>
                            {loading
                                ? "Reading workspace..."
                                : activeSprint
                                    ? activeSprint.name
                                    : "No active sprint"}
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
                        TEAMS
                    </small>

                    <strong>
                        {users.length}
                    </strong>

                </div>

            </section>


            {/* =================================================
               MAIN GRID
               ================================================= */}

            <section className="dashboard-grid">


                {/* =================================================
                   WORKFLOW MAP
                   ================================================= */}

                <div className="dashboard-panel workflow-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                WORKFLOW
                            </span>

                            <h2>
                                Where work stands
                            </h2>

                        </div>

                        <div className="panel-total">
                            {taskStats.total} tasks
                        </div>

                    </div>


                    <div className="workflow-map">

                        {/* TODO */}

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


                        {/* IN PROGRESS */}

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


                        {/* REVIEW */}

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


                        {/* DONE */}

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


                {/* =================================================
                   SPRINT FOCUS
                   ================================================= */}

                <div className="dashboard-panel sprint-focus">

                    <div className="panel-heading">

                        <div>

                            <span>
                                SPRINT FOCUS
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
                                        done
                                    </span>

                                </div>


                                <div className="sprint-info">

                                    <p>
                                        {activeSprint.startDate
                                            ? formatDate(
                                                activeSprint.startDate
                                            )
                                            : "--"}

                                        <span>
                                            →
                                        </span>

                                        {activeSprint.endDate
                                            ? formatDate(
                                                activeSprint.endDate
                                            )
                                            : "--"}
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


                            <button
                                className="panel-link"
                                onClick={() => {

                                    if (
                                        activeSprint.project?.id
                                    ) {
                                        navigate(
                                            `/board/${activeSprint.project.id}`
                                        );
                                    }

                                }}
                            >
                                Open sprint board
                                <RightOutlined />
                            </button>

                        </>

                    ) : (

                        <div className="empty-state">
                            No sprint data available.
                        </div>

                    )}

                </div>


                {/* =================================================
                   PRIORITY QUEUE
                   ================================================= */}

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
                                                    task.assignedTo
                                                        ?.username ||
                                                    "Unassigned"}
                                            </span>

                                        </div>

                                        <RightOutlined />

                                    </button>

                                ))}

                        </div>

                    )}

                </div>


                {/* =================================================
                   UPCOMING
                   ================================================= */}

                <div className="dashboard-panel upcoming-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                UPCOMING
                            </span>

                            <h2>
                                Next to move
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
                                            {task.status?.replace(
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


                {/* =================================================
                   PROJECTS
                   ================================================= */}

                <div className="dashboard-panel projects-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                PROJECT LANDSCAPE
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


                    {projectProgress.length === 0 ? (

                        <div className="empty-state">
                            No projects available.
                        </div>

                    ) : (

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

                    )}

                </div>


                {/* =================================================
                   WORKSPACE PEOPLE
                   ================================================= */}

                <div className="dashboard-panel people-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                WORKSPACE
                            </span>

                            <h2>
                                People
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
                                Collaborating on
                                {" "}
                                {projects.length}
                                {" "}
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


                    <button
                        className="panel-link"
                        onClick={() =>
                            navigate("/teams")
                        }
                    >
                        View team
                        <RightOutlined />
                    </button>

                </div>

            </section>

        </div>
    );
}