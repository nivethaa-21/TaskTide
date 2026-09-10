import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    ProjectOutlined,
    ReloadOutlined,
    RocketOutlined,
    TeamOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentUser = useMemo(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch {
            return null;
        }
    }, []);

    const role = String(currentUser?.role || "")
        .replace("ROLE_", "")
        .toUpperCase();

    const displayName =
        currentUser?.fullName ||
        currentUser?.username ||
        "Manager";

    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                usersResponse,
                projectsResponse,
                sprintsResponse,
                tasksResponse
            ] = await Promise.all([
                api.get("/users"),
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks")
            ]);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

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

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to load project command data."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    /*
     * =========================================================
     * ROLE NORMALIZER
     * =========================================================
     */

    const normalizeStatus = (status) =>
        String(status || "")
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "_");

    /*
     * =========================================================
     * MANAGER METRICS
     * =========================================================
     */

    const todoTasks = tasks.filter(
        task => normalizeStatus(task.status) === "TODO"
    );

    const progressTasks = tasks.filter(
        task =>
            normalizeStatus(task.status) ===
            "IN_PROGRESS"
    );

    const reviewTasks = tasks.filter(
        task =>
            normalizeStatus(task.status) === "REVIEW"
    );

    const doneTasks = tasks.filter(task => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED"
        );
    });

    const highPriorityTasks = tasks.filter(task => {
        const priority = String(
            task.priority || ""
        ).toUpperCase();

        return (
            priority === "HIGH" ||
            priority === "URGENT"
        );
    });

    /*
     * =========================================================
     * ACTIVE SPRINT
     * =========================================================
     */

    const activeSprint = useMemo(() => {
        if (!sprints.length) {
            return null;
        }

        return (
            sprints.find(sprint => {
                const status =
                    normalizeStatus(sprint.status);

                return (
                    status === "ACTIVE" ||
                    status === "IN_PROGRESS" ||
                    status === "INPROGRESS"
                );
            }) || sprints[0]
        );
    }, [sprints]);

    const sprintTasks = useMemo(() => {
        if (!activeSprint) {
            return [];
        }

        return tasks.filter(task => {
            const sprintId =
                task.sprint?.id ??
                task.sprintId;

            return (
                String(sprintId) ===
                String(activeSprint.id)
            );
        });
    }, [tasks, activeSprint]);

    const sprintCompleted = sprintTasks.filter(task => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED"
        );
    }).length;

    const sprintProgress =
        sprintTasks.length > 0
            ? Math.round(
                (sprintCompleted /
                    sprintTasks.length) *
                100
            )
            : 0;

    /*
     * =========================================================
     * PROJECT PROGRESS
     * =========================================================
     */

    const projectData = projects.map(project => {

        const projectTasks = tasks.filter(task => {

            const projectId =
                task.project?.id ??
                task.projectId;

            return (
                String(projectId) ===
                String(project.id)
            );
        });

        const completed = projectTasks.filter(task => {
            const status = normalizeStatus(task.status);

            return (
                status === "DONE" ||
                status === "COMPLETED"
            );
        }).length;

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
            completed,
            progress
        };
    });

    const attentionProjects = projectData
        .filter(project =>
            project.taskCount > 0 &&
            project.progress < 40
        )
        .slice(0, 4);

    /*
     * =========================================================
     * TEAM
     * =========================================================
     */

    const managers = users.filter(user => {
        return (
            String(user.role || "")
                .replace("ROLE_", "")
                .toUpperCase() === "MEMBER"
        );
    });

    /*
     * =========================================================
     * DATE HELPERS
     * =========================================================
     */

    const getTaskDate = task => {
        return (
            task.dueDate ||
            task.deadline ||
            task.endDate ||
            null
        );
    };

    const upcomingTasks = tasks
        .filter(task => getTaskDate(task))
        .sort(
            (a, b) =>
                new Date(getTaskDate(a)) -
                new Date(getTaskDate(b))
        )
        .slice(0, 5);

    /*
     * =========================================================
     * ONLY MANAGER DASHBOARD FOR THIS STEP
     * =========================================================
     */

    if (role !== "MANAGER") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-simple-state">
                    <div className="dashboard-simple-icon">
                        <RocketOutlined />
                    </div>

                    <h2>
                        Workspace loading
                    </h2>

                    <p>
                        Your role-specific workspace is
                        being prepared.
                    </p>
                </div>
            </div>
        );
    }

    /*
     * =========================================================
     * MANAGER COMMAND DASHBOARD
     * =========================================================
     */

    return (
        <div className="dashboard-page manager-command-page">

            {/* =================================================
                TOP BAR
            ================================================= */}

            <section className="manager-command-header">

                <div>
                    <div className="manager-kicker">
                        <RocketOutlined />
                        PROJECT COMMAND
                    </div>

                    <h1>
                        Good morning, {displayName}.
                    </h1>

                    <p>
                        Keep delivery moving. Here's what
                        needs your attention.
                    </p>
                </div>

                <button
                    type="button"
                    className="manager-refresh"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    <ReloadOutlined spin={loading} />

                    {loading
                        ? "Refreshing"
                        : "Refresh"}
                </button>

            </section>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
                <div className="manager-error">
                    <ExclamationCircleOutlined />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={loadDashboard}
                    >
                        Retry
                    </button>
                </div>
            )}


            {/* =================================================
                SPRINT COMMAND
            ================================================= */}

            <section className="manager-sprint-command">

                <div className="sprint-command-left">

                    <div className="sprint-label">
                        CURRENT SPRINT
                    </div>

                    <h2>
                        {activeSprint?.name ||
                            activeSprint?.title ||
                            "No active sprint"}
                    </h2>

                    <p>
                        {activeSprint?.goal ||
                            activeSprint?.description ||
                            "Your sprint focus will appear here."}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            activeSprint?.id &&
                            navigate(
                                `/board/${activeSprint.id}`
                            )
                        }
                        disabled={!activeSprint?.id}
                    >
                        Open sprint board
                        <ArrowRightOutlined />
                    </button>

                </div>


                <div className="sprint-command-progress">

                    <div className="sprint-progress-ring">

                        <span>
                            {loading
                                ? "—"
                                : `${sprintProgress}%`}
                        </span>

                        <small>
                            delivered
                        </small>

                    </div>

                    <div className="sprint-progress-details">

                        <div>
                            <span>
                                Completed
                            </span>

                            <strong>
                                {sprintCompleted}
                            </strong>
                        </div>

                        <div>
                            <span>
                                Remaining
                            </span>

                            <strong>
                                {Math.max(
                                    sprintTasks.length -
                                    sprintCompleted,
                                    0
                                )}
                            </strong>
                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                WORKFLOW STRIP
            ================================================= */}

            <section className="manager-workflow">

                <div className="workflow-title">
                    <small>
                        WORKFLOW
                    </small>

                    <span>
                        {tasks.length} total tasks
                    </span>
                </div>

                <div className="workflow-track">

                    <div className="workflow-stage">

                        <span className="workflow-number">
                            {todoTasks.length}
                        </span>

                        <div>
                            <strong>
                                TODO
                            </strong>

                            <small>
                                Waiting
                            </small>
                        </div>

                    </div>

                    <div className="workflow-connector" />

                    <div className="workflow-stage">

                        <span className="workflow-number">
                            {progressTasks.length}
                        </span>

                        <div>
                            <strong>
                                IN PROGRESS
                            </strong>

                            <small>
                                Active
                            </small>
                        </div>

                    </div>

                    <div className="workflow-connector" />

                    <div className="workflow-stage">

                        <span className="workflow-number">
                            {reviewTasks.length}
                        </span>

                        <div>
                            <strong>
                                REVIEW
                            </strong>

                            <small>
                                Awaiting review
                            </small>
                        </div>

                    </div>

                    <div className="workflow-connector" />

                    <div className="workflow-stage completed-stage">

                        <span className="workflow-number">
                            {doneTasks.length}
                        </span>

                        <div>
                            <strong>
                                DONE
                            </strong>

                            <small>
                                Delivered
                            </small>
                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                COMMAND GRID
            ================================================= */}

            <section className="manager-command-grid">

                {/* ---------------------------------------------
                    ATTENTION
                --------------------------------------------- */}

                <div className="manager-card attention-card">

                    <div className="manager-card-header">

                        <div>
                            <small>
                                NEEDS ATTENTION
                            </small>

                            <h2>
                                Projects at risk
                            </h2>
                        </div>

                        <ExclamationCircleOutlined />

                    </div>


                    {attentionProjects.length === 0 ? (

                        <div className="manager-empty">
                            <CheckCircleOutlined />

                            <strong>
                                No projects at risk
                            </strong>

                            <span>
                                Delivery is looking healthy.
                            </span>
                        </div>

                    ) : (

                        <div className="attention-list">

                            {attentionProjects.map(project => (

                                <button
                                    type="button"
                                    key={project.id}
                                    onClick={() =>
                                        navigate(
                                            `/board/${project.id}`
                                        )
                                    }
                                >

                                    <div className="attention-icon">
                                        <ProjectOutlined />
                                    </div>

                                    <div className="attention-copy">

                                        <strong>
                                            {project.name ||
                                                project.title ||
                                                `Project ${project.id}`}
                                        </strong>

                                        <span>
                                            {project.taskCount} tasks
                                            {" · "}
                                            {project.progress}% complete
                                        </span>

                                    </div>

                                    <ArrowRightOutlined />

                                </button>

                            ))}

                        </div>

                    )}

                </div>


                {/* ---------------------------------------------
                    TEAM
                --------------------------------------------- */}

                <div className="manager-card team-card">

                    <div className="manager-card-header">

                        <div>
                            <small>
                                TEAM CAPACITY
                            </small>

                            <h2>
                                Delivery team
                            </h2>
                        </div>

                        <TeamOutlined />

                    </div>

                    <div className="team-summary">

                        <strong>
                            {managers.length}
                        </strong>

                        <span>
                            active members
                        </span>

                    </div>

                    <div className="team-people">

                        {managers
                            .slice(0, 5)
                            .map(user => (

                                <div
                                    className="team-person"
                                    key={user.id}
                                >

                                    <div className="team-avatar">
                                        {(
                                            user.fullName ||
                                            user.username ||
                                            "M"
                                        )
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <strong>
                                            {user.fullName ||
                                                user.username}
                                        </strong>

                                        <span>
                                            Member
                                        </span>
                                    </div>

                                </div>

                            ))}

                        {managers.length === 0 && (
                            <div className="manager-empty small">
                                No members available.
                            </div>
                        )}

                    </div>

                    <button
                        type="button"
                        className="manager-card-link"
                        onClick={() => navigate("/projects")}
                    >
                        View workspace
                        <ArrowRightOutlined />
                    </button>

                </div>

            </section>


            {/* =================================================
                LOWER COMMAND AREA
            ================================================= */}

            <section className="manager-lower-grid">

                {/* PRIORITY QUEUE */}

                <div className="manager-card priority-card">

                    <div className="manager-card-header">

                        <div>
                            <small>
                                PRIORITY QUEUE
                            </small>

                            <h2>
                                High-impact work
                            </h2>
                        </div>

                        <ExclamationCircleOutlined />

                    </div>

                    {highPriorityTasks.length === 0 ? (

                        <div className="manager-empty">
                            <CheckCircleOutlined />

                            <strong>
                                No high-priority tasks
                            </strong>

                            <span>
                                Nothing urgent right now.
                            </span>
                        </div>

                    ) : (

                        <div className="priority-list">

                            {highPriorityTasks
                                .slice(0, 5)
                                .map(task => (

                                    <button
                                        type="button"
                                        key={task.id}
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >

                                        <span className="priority-mark" />

                                        <div>
                                            <strong>
                                                {task.title ||
                                                    task.name ||
                                                    `Task ${task.id}`}
                                            </strong>

                                            <small>
                                                {normalizeStatus(
                                                    task.status
                                                )
                                                    .replace(
                                                        "_",
                                                        " "
                                                    )}
                                            </small>
                                        </div>

                                        <ArrowRightOutlined />

                                    </button>

                                ))}

                        </div>

                    )}

                </div>


                {/* UPCOMING */}

                <div className="manager-card upcoming-card">

                    <div className="manager-card-header">

                        <div>
                            <small>
                                UPCOMING
                            </small>

                            <h2>
                                Next deadlines
                            </h2>
                        </div>

                        <ClockCircleOutlined />

                    </div>

                    {upcomingTasks.length === 0 ? (

                        <div className="manager-empty">
                            <ClockCircleOutlined />

                            <strong>
                                No deadlines available
                            </strong>

                            <span>
                                Upcoming task dates will appear here.
                            </span>
                        </div>

                    ) : (

                        <div className="upcoming-list">

                            {upcomingTasks.map(task => {

                                const date =
                                    getTaskDate(task);

                                return (
                                    <button
                                        type="button"
                                        key={task.id}
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >

                                        <div className="date-box">

                                            <strong>
                                                {new Date(
                                                    date
                                                ).getDate()}
                                            </strong>

                                            <small>
                                                {new Date(
                                                    date
                                                )
                                                    .toLocaleString(
                                                        "en-US",
                                                        {
                                                            month: "short"
                                                        }
                                                    )
                                                    .toUpperCase()}
                                            </small>

                                        </div>

                                        <div>
                                            <strong>
                                                {task.title ||
                                                    task.name ||
                                                    `Task ${task.id}`}
                                            </strong>

                                            <span>
                                                Due date
                                            </span>
                                        </div>

                                    </button>
                                );
                            })}

                        </div>

                    )}

                </div>

            </section>


            {/* =================================================
                MANAGER ACTION BAR
            ================================================= */}

            <section className="manager-action-bar">

                <div>
                    <small>
                        PROJECT OPERATIONS
                    </small>

                    <strong>
                        Ready to move the next item?
                    </strong>
                </div>

                <div className="manager-actions">

                    <button
                        type="button"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        <ProjectOutlined />
                        Projects
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            navigate("/reports")
                        }
                    >
                        <CheckCircleOutlined />
                        Reports
                    </button>

                </div>

            </section>

        </div>
    );
}