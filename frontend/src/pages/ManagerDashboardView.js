import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    ProjectOutlined,
    ReloadOutlined,
    RocketOutlined,
    TeamOutlined,
} from "@ant-design/icons";

import { useNavigate } from "react-router-dom";
import axios from "axios";

import "../styles/ManagerDashboard.css";

const API = "http://localhost:8081/api";

export default function ManagerDashboardView() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const config = useMemo(
        () => ({
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }),
        [token]
    );

    const loadData = useCallback(async () => {
        setLoading(true);

        try {
            const [
                usersResponse,
                projectsResponse,
                sprintsResponse,
                tasksResponse,
            ] = await Promise.all([
                axios.get(`${API}/users`, config),
                axios.get(`${API}/projects`, config),
                axios.get(`${API}/sprints`, config),
                axios.get(`${API}/tasks`, config),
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
        } catch (error) {
            console.error(
                "Unable to load manager dashboard:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, [config]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const normalizeStatus = (value) =>
        String(value || "")
            .replace(/[\s-]/g, "_")
            .toUpperCase();

    const normalizePriority = (value) =>
        String(value || "").toUpperCase();

    const todoTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "TODO" ||
            status === "TO_DO" ||
            status === "OPEN" ||
            status === "BACKLOG"
        );
    });

    const progressTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "DOING"
        );
    });

    const reviewTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "REVIEW" ||
            status === "IN_REVIEW" ||
            status === "TESTING"
        );
    });

    const doneTasks = tasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "CLOSED"
        );
    });

    const highPriorityTasks = tasks.filter((task) => {
        const priority = normalizePriority(task.priority);

        return (
            priority === "HIGH" ||
            priority === "HIGHEST" ||
            priority === "CRITICAL"
        );
    });

    const activeSprint =
        sprints.find((sprint) => {
            const status = normalizeStatus(
                sprint.status || sprint.state
            );

            return (
                status === "ACTIVE" ||
                status === "IN_PROGRESS" ||
                status === "STARTED"
            );
        }) || sprints[0];

    const sprintTasks = activeSprint
        ? tasks.filter(
              (task) =>
                  task.sprint?.id === activeSprint.id ||
                  task.sprintId === activeSprint.id
          )
        : [];

    const sprintCompleted = sprintTasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "CLOSED"
        );
    }).length;

    const sprintProgress =
        sprintTasks.length > 0
            ? Math.round(
                  (sprintCompleted / sprintTasks.length) * 100
              )
            : 0;

    const projectData = projects.map((project) => {
        const projectTasks = tasks.filter(
            (task) =>
                task.project?.id === project.id ||
                task.projectId === project.id
        );

        const completed = projectTasks.filter((task) => {
            const status = normalizeStatus(task.status);

            return (
                status === "DONE" ||
                status === "COMPLETED" ||
                status === "CLOSED"
            );
        }).length;

        const progress =
            projectTasks.length > 0
                ? Math.round(
                      (completed / projectTasks.length) * 100
                  )
                : 0;

        return {
            ...project,
            totalTasks: projectTasks.length,
            completed,
            progress,
        };
    });

    const attentionProjects = projectData
        .filter(
            (project) =>
                project.progress < 50 &&
                project.totalTasks > 0
        )
        .slice(0, 4);

    const members = users.filter((user) => {
        const role = String(user.role || "")
            .replace("ROLE_", "")
            .toUpperCase();

        return role === "MEMBER";
    });

    const getDueDate = (task) =>
        task.dueDate ||
        task.deadline ||
        task.endDate ||
        null;

    const upcomingTasks = [...tasks]
        .filter((task) => getDueDate(task))
        .sort(
            (a, b) =>
                new Date(getDueDate(a)) -
                new Date(getDueDate(b))
        )
        .slice(0, 5);

    const getUserName = (task) => {
        const user =
            task.assignee ||
            task.assignedTo ||
            task.user ||
            null;

        return (
            user?.fullName ||
            user?.username ||
            task.assigneeName ||
            "Unassigned"
        );
    };

    const getProjectName = (task) =>
        task.project?.name ||
        task.projectName ||
        "No project";

    const formatDate = (value) => {
        if (!value) return "No deadline";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "No deadline";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const openSprintBoard = () => {
        if (!activeSprint) return;

        const projectId =
            activeSprint.project?.id ||
            activeSprint.projectId;

        if (projectId) {
            navigate(`/board/${projectId}`);
        }
    };

    return (
        <div className="manager-dashboard">
            <section className="manager-header">
                <div>
                    <div className="manager-eyebrow">
                        PROJECT COMMAND
                    </div>

                    <h1>Keep the work moving.</h1>

                    <p>
                        A focused view of delivery, sprint health
                        and the work that needs your attention.
                    </p>
                </div>

                <button
                    className="manager-refresh"
                    onClick={loadData}
                    disabled={loading}
                >
                    <ReloadOutlined />
                    Refresh
                </button>
            </section>

            <section className="manager-command-grid">
                <div className="manager-sprint-panel">
                    <div className="manager-panel-label">
                        CURRENT SPRINT
                    </div>

                    <div className="manager-sprint-heading">
                        <div>
                            <h2>
                                {activeSprint?.name ||
                                    "No active sprint"}
                            </h2>

                            <p>
                                {activeSprint
                                    ? `${sprintCompleted} of ${sprintTasks.length} tasks completed`
                                    : "Create or activate a sprint to begin delivery."}
                            </p>
                        </div>

                        <div className="manager-progress-ring">
                            <strong>{sprintProgress}%</strong>
                            <span>complete</span>
                        </div>
                    </div>

                    <div className="manager-progress-track">
                        <div
                            style={{
                                width: `${sprintProgress}%`,
                            }}
                        />
                    </div>

                    <div className="manager-sprint-footer">
                        <span>
                            <CheckCircleOutlined />
                            {sprintCompleted} completed
                        </span>

                        <span>
                            <ClockCircleOutlined />
                            {Math.max(
                                sprintTasks.length -
                                    sprintCompleted,
                                0
                            )}{" "}
                            remaining
                        </span>

                        <button
                            onClick={openSprintBoard}
                            disabled={!activeSprint}
                        >
                            Open board
                            <ArrowRightOutlined />
                        </button>
                    </div>
                </div>

                <div className="manager-signal-panel">
                    <div className="manager-panel-label">
                        DELIVERY SIGNAL
                    </div>

                    <div className="manager-signal-main">
                        <RocketOutlined />

                        <div>
                            <strong>
                                {highPriorityTasks.length}
                            </strong>

                            <span>
                                high-priority tasks
                            </span>
                        </div>
                    </div>

                    <div className="manager-signal-note">
                        {highPriorityTasks.length === 0
                            ? "No high-priority work is currently waiting."
                            : "Review these items before they become delivery blockers."}
                    </div>
                </div>
            </section>

            <section className="manager-workflow">
                <div className="manager-section-heading">
                    <div>
                        <span>WORKFLOW</span>
                        <h2>Where work stands</h2>
                    </div>

                    <strong>{tasks.length} total tasks</strong>
                </div>

                <div className="manager-workflow-strip">
                    <div className="manager-stage">
                        <span>BACKLOG</span>
                        <strong>{todoTasks.length}</strong>
                        <small>waiting</small>
                    </div>

                    <div className="manager-stage active">
                        <span>IN PROGRESS</span>
                        <strong>{progressTasks.length}</strong>
                        <small>being built</small>
                    </div>

                    <div className="manager-stage">
                        <span>REVIEW</span>
                        <strong>{reviewTasks.length}</strong>
                        <small>needs review</small>
                    </div>

                    <div className="manager-stage complete">
                        <span>DONE</span>
                        <strong>{doneTasks.length}</strong>
                        <small>delivered</small>
                    </div>
                </div>
            </section>

            <section className="manager-content-grid">
                <div className="manager-main-column">
                    <div className="manager-section-heading">
                        <div>
                            <span>ATTENTION</span>
                            <h2>Projects at risk</h2>
                        </div>

                        <button
                            onClick={() => navigate("/projects")}
                        >
                            View projects
                            <ArrowRightOutlined />
                        </button>
                    </div>

                    {attentionProjects.length === 0 ? (
                        <div className="manager-empty">
                            <CheckCircleOutlined />

                            <div>
                                <strong>
                                    Everything looks healthy
                                </strong>

                                <p>
                                    No active project is currently
                                    below the attention threshold.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="manager-project-list">
                            {attentionProjects.map((project) => (
                                <div
                                    className="manager-project-row"
                                    key={project.id}
                                >
                                    <div className="manager-project-icon">
                                        <ProjectOutlined />
                                    </div>

                                    <div className="manager-project-info">
                                        <strong>
                                            {project.name ||
                                                "Unnamed project"}
                                        </strong>

                                        <span>
                                            {project.totalTasks} tasks
                                        </span>
                                    </div>

                                    <div className="manager-project-progress">
                                        <div>
                                            <span>
                                                {project.progress}%
                                            </span>

                                            <small>
                                                {project.completed}/
                                                {
                                                    project.totalTasks
                                                }
                                            </small>
                                        </div>

                                        <div className="manager-mini-track">
                                            <div
                                                style={{
                                                    width: `${project.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <ExclamationCircleOutlined className="manager-risk-icon" />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="manager-section-heading manager-priority-heading">
                        <div>
                            <span>FOCUS QUEUE</span>
                            <h2>High-priority work</h2>
                        </div>

                        <strong>
                            {highPriorityTasks.length} items
                        </strong>
                    </div>

                    <div className="manager-priority-list">
                        {highPriorityTasks.length === 0 ? (
                            <div className="manager-empty compact">
                                <CheckCircleOutlined />

                                <span>
                                    No high-priority tasks right now.
                                </span>
                            </div>
                        ) : (
                            highPriorityTasks
                                .slice(0, 5)
                                .map((task) => (
                                    <button
                                        className="manager-task-row"
                                        key={task.id}
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >
                                        <span className="manager-task-dot" />

                                        <div>
                                            <strong>
                                                {task.title ||
                                                    task.name ||
                                                    "Untitled task"}
                                            </strong>

                                            <small>
                                                {getProjectName(task)}{" "}
                                                ·{" "}
                                                {getUserName(task)}
                                            </small>
                                        </div>

                                        <ArrowRightOutlined />
                                    </button>
                                ))
                        )}
                    </div>
                </div>

                <aside className="manager-side-column">
                    <div className="manager-team-card">
                        <div className="manager-card-heading">
                            <div>
                                <span>DELIVERY TEAM</span>

                                <h3>
                                    <TeamOutlined />
                                    {members.length} members
                                </h3>
                            </div>
                        </div>

                        <div className="manager-member-stack">
                            {members.slice(0, 6).map((member) => (
                                <div
                                    className="manager-member"
                                    key={member.id}
                                >
                                    <div className="manager-avatar">
                                        {(
                                            member.fullName ||
                                            member.username ||
                                            "U"
                                        )
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <strong>
                                            {member.fullName ||
                                                member.username ||
                                                "Unnamed user"}
                                        </strong>

                                        <span>
                                            {member.username ||
                                                "Member"}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {members.length === 0 && (
                                <p className="manager-muted">
                                    No team members found.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="manager-deadline-card">
                        <div className="manager-card-heading">
                            <div>
                                <span>UPCOMING</span>
                                <h3>Deadlines</h3>
                            </div>
                        </div>

                        <div className="manager-deadline-list">
                            {upcomingTasks.length === 0 ? (
                                <p className="manager-muted">
                                    No upcoming deadlines found.
                                </p>
                            ) : (
                                upcomingTasks.map((task) => (
                                    <button
                                        className="manager-deadline"
                                        key={task.id}
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >
                                        <div>
                                            <strong>
                                                {task.title ||
                                                    task.name ||
                                                    "Untitled task"}
                                            </strong>

                                            <span>
                                                {getProjectName(
                                                    task
                                                )}
                                            </span>
                                        </div>

                                        <time>
                                            {formatDate(
                                                getDueDate(task)
                                            )}
                                        </time>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </aside>
            </section>

            <section className="manager-action-bar">
                <div>
                    <span>MANAGER ACTIONS</span>

                    <strong>
                        Keep delivery visible and unblock the team.
                    </strong>
                </div>

                <div className="manager-action-buttons">
                    <button
                        onClick={() => navigate("/projects")}
                    >
                        <ProjectOutlined />
                        Projects
                    </button>

                    <button
                        onClick={() => navigate("/reports")}
                    >
                        Reports
                        <ArrowRightOutlined />
                    </button>
                </div>
            </section>
        </div>
    );
}