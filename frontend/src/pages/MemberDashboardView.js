import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowRightOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    FireOutlined,
    ReloadOutlined,
    RocketOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import "../styles/MemberDashboard.css";

const API = "http://localhost:8081/api";

export default function MemberDashboardView() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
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

    const loadData = async () => {
        setLoading(true);

        try {
            const [tasksResponse, projectsResponse] =
                await Promise.all([
                    axios.get(`${API}/tasks`, config),
                    axios.get(`${API}/projects`, config),
                ]);

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );
        } catch (error) {
            console.error(
                "Unable to load member dashboard:",
                error
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const user = useMemo(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch {
            return null;
        }
    }, []);

    const currentUserId = user?.id;

    const normalizeStatus = (value) =>
        String(value || "")
            .replace(/[\s-]/g, "_")
            .toUpperCase();

    const normalizePriority = (value) =>
        String(value || "").toUpperCase();

    /*
     * Only show tasks belonging to the logged-in member.
     */
    const myTasks = useMemo(() => {
        return tasks.filter((task) => {
            const assigneeId =
                task.assignee?.id ??
                task.assignedTo?.id ??
                task.user?.id ??
                task.assigneeId ??
                task.userId;

            return (
                String(assigneeId) === String(currentUserId)
            );
        });
    }, [tasks, currentUserId]);

    const completedTasks = myTasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "CLOSED"
        );
    });

    const activeTasks = myTasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "DOING"
        );
    });

    const todoTasks = myTasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "TODO" ||
            status === "TO_DO" ||
            status === "OPEN" ||
            status === "BACKLOG"
        );
    });

    const reviewTasks = myTasks.filter((task) => {
        const status = normalizeStatus(task.status);

        return (
            status === "REVIEW" ||
            status === "IN_REVIEW" ||
            status === "TESTING"
        );
    });

    const urgentTasks = myTasks.filter((task) => {
        const priority = normalizePriority(task.priority);

        return (
            priority === "HIGH" ||
            priority === "HIGHEST" ||
            priority === "CRITICAL"
        );
    });

    const getDueDate = (task) =>
        task.dueDate ||
        task.deadline ||
        task.endDate ||
        null;

    const upcomingTasks = [...myTasks]
        .filter((task) => getDueDate(task))
        .sort(
            (a, b) =>
                new Date(getDueDate(a)) -
                new Date(getDueDate(b))
        );

    const focusTask =
        activeTasks[0] ||
        urgentTasks[0] ||
        todoTasks[0] ||
        myTasks[0];

    const personalProgress =
        myTasks.length > 0
            ? Math.round(
                  (completedTasks.length / myTasks.length) * 100
              )
            : 0;

    const getProjectName = (task) => {
        return (
            task.project?.name ||
            task.projectName ||
            "No project"
        );
    };

    const getTaskTitle = (task) => {
        return task.title || task.name || "Untitled task";
    };

    const formatDate = (value) => {
        if (!value) return "No deadline";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "No deadline";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
        });
    };

    const getInitial = () => {
        return (
            user?.fullName?.charAt(0) ||
            user?.username?.charAt(0) ||
            "M"
        ).toUpperCase();
    };

    return (
        <div className="member-dashboard">
            {/* HEADER */}

            <section className="member-header">
                <div className="member-welcome">
                    <div className="member-avatar">
                        {getInitial()}
                    </div>

                    <div>
                        <span>MY WORKSPACE</span>

                        <h1>
                            Hi,{" "}
                            {user?.fullName ||
                                user?.username ||
                                "there"}
                            .
                        </h1>

                        <p>
                            Here's what needs your attention today.
                        </p>
                    </div>
                </div>

                <button
                    className="member-refresh"
                    onClick={loadData}
                    disabled={loading}
                >
                    <ReloadOutlined />
                    Refresh
                </button>
            </section>

            {/* PERSONAL PROGRESS */}

            <section className="member-focus-area">
                <div className="member-focus-card">
                    <div className="member-focus-label">
                        YOUR CURRENT FOCUS
                    </div>

                    {focusTask ? (
                        <>
                            <div className="member-focus-title">
                                <div>
                                    <span>
                                        {getProjectName(focusTask)}
                                    </span>

                                    <h2>
                                        {getTaskTitle(focusTask)}
                                    </h2>
                                </div>

                                <RocketOutlined />
                            </div>

                            <div className="member-focus-meta">
                                <span>
                                    <ClockCircleOutlined />
                                    {getDueDate(focusTask)
                                        ? `Due ${formatDate(
                                              getDueDate(
                                                  focusTask
                                              )
                                          )}`
                                        : "No deadline"}
                                </span>

                                <span>
                                    {normalizeStatus(
                                        focusTask.status
                                    ).replace(
                                        /_/g,
                                        " "
                                    )}
                                </span>
                            </div>

                            <button
                                className="member-open-task"
                                onClick={() =>
                                    navigate(
                                        `/task/${focusTask.id}`
                                    )
                                }
                            >
                                Continue task
                                <ArrowRightOutlined />
                            </button>
                        </>
                    ) : (
                        <div className="member-no-focus">
                            <CheckCircleOutlined />

                            <div>
                                <strong>
                                    You're all caught up.
                                </strong>

                                <p>
                                    No assigned work needs your
                                    attention right now.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="member-progress-card">
                    <div className="member-focus-label">
                        PERSONAL PROGRESS
                    </div>

                    <div className="member-progress-number">
                        <strong>{personalProgress}%</strong>

                        <span>
                            {completedTasks.length} of{" "}
                            {myTasks.length} tasks complete
                        </span>
                    </div>

                    <div className="member-large-progress">
                        <div
                            style={{
                                width: `${personalProgress}%`,
                            }}
                        />
                    </div>

                    <div className="member-progress-bottom">
                        <span>
                            {activeTasks.length} active
                        </span>

                        <span>
                            {todoTasks.length} waiting
                        </span>

                        <span>
                            {reviewTasks.length} in review
                        </span>
                    </div>
                </div>
            </section>

            {/* TODAY'S WORK */}

            <section className="member-work-section">
                <div className="member-section-title">
                    <div>
                        <span>TODAY'S WORK</span>
                        <h2>Your task queue</h2>
                    </div>

                    <strong>
                        {myTasks.length} assigned
                    </strong>
                </div>

                <div className="member-work-grid">
                    <div className="member-task-column">
                        {myTasks.length === 0 ? (
                            <div className="member-empty">
                                <CheckCircleOutlined />

                                <strong>
                                    No tasks assigned
                                </strong>

                                <p>
                                    Your assigned work will appear
                                    here.
                                </p>
                            </div>
                        ) : (
                            myTasks.slice(0, 6).map((task) => {
                                const status =
                                    normalizeStatus(
                                        task.status
                                    );

                                const priority =
                                    normalizePriority(
                                        task.priority
                                    );

                                const isDone =
                                    status === "DONE" ||
                                    status ===
                                        "COMPLETED" ||
                                    status === "CLOSED";

                                return (
                                    <button
                                        className={`member-task-card ${
                                            isDone
                                                ? "completed"
                                                : ""
                                        }`}
                                        key={task.id}
                                        onClick={() =>
                                            navigate(
                                                `/task/${task.id}`
                                            )
                                        }
                                    >
                                        <div
                                            className={`member-task-status ${status.toLowerCase()}`}
                                        >
                                            {isDone ? (
                                                <CheckCircleOutlined />
                                            ) : (
                                                <span />
                                            )}
                                        </div>

                                        <div className="member-task-info">
                                            <strong>
                                                {getTaskTitle(
                                                    task
                                                )}
                                            </strong>

                                            <span>
                                                {
                                                    getProjectName(
                                                        task
                                                    )
                                                }
                                            </span>
                                        </div>

                                        <div className="member-task-right">
                                            {priority ===
                                                "HIGH" ||
                                            priority ===
                                                "HIGHEST" ||
                                            priority ===
                                                "CRITICAL" ? (
                                                <FireOutlined />
                                            ) : null}

                                            <small>
                                                {status
                                                    .replace(
                                                        /_/g,
                                                        " "
                                                    )
                                                    .toLowerCase()}
                                            </small>

                                            <ArrowRightOutlined />
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {/* RIGHT SIDE */}

                    <aside className="member-side-area">
                        <div className="member-priority-card">
                            <div className="member-card-heading">
                                <span>PRIORITY</span>

                                <h3>
                                    <FireOutlined />
                                    {urgentTasks.length} urgent
                                </h3>
                            </div>

                            {urgentTasks.length === 0 ? (
                                <p className="member-muted">
                                    No urgent tasks assigned to
                                    you.
                                </p>
                            ) : (
                                <div className="member-urgent-list">
                                    {urgentTasks
                                        .slice(0, 4)
                                        .map((task) => (
                                            <button
                                                key={task.id}
                                                onClick={() =>
                                                    navigate(
                                                        `/task/${task.id}`
                                                    )
                                                }
                                            >
                                                <span>
                                                    {getTaskTitle(
                                                        task
                                                    )}
                                                </span>

                                                <ArrowRightOutlined />
                                            </button>
                                        ))}
                                </div>
                            )}
                        </div>

                        <div className="member-deadline-card">
                            <div className="member-card-heading">
                                <span>COMING UP</span>

                                <h3>Deadlines</h3>
                            </div>

                            {upcomingTasks.length === 0 ? (
                                <p className="member-muted">
                                    No upcoming deadlines.
                                </p>
                            ) : (
                                <div className="member-deadline-list">
                                    {upcomingTasks
                                        .slice(0, 4)
                                        .map((task) => (
                                            <button
                                                key={task.id}
                                                onClick={() =>
                                                    navigate(
                                                        `/task/${task.id}`
                                                    )
                                                }
                                            >
                                                <div>
                                                    <strong>
                                                        {getTaskTitle(
                                                            task
                                                        )}
                                                    </strong>

                                                    <span>
                                                        {getProjectName(
                                                            task
                                                        )}
                                                    </span>
                                                </div>

                                                <time>
                                                    {formatDate(
                                                        getDueDate(
                                                            task
                                                        )
                                                    )}
                                                </time>
                                            </button>
                                        ))}
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </section>

            {/* QUICK ACTIONS */}

            <section className="member-bottom-bar">
                <div>
                    <span>READY FOR THE NEXT MOVE?</span>

                    <strong>
                        Pick a task and keep the sprint moving.
                    </strong>
                </div>

                <div className="member-actions">
                    <button
                        onClick={() => navigate("/projects")}
                    >
                        View projects
                        <ArrowRightOutlined />
                    </button>

                    {focusTask && (
                        <button
                            onClick={() =>
                                navigate(
                                    `/task/${focusTask.id}`
                                )
                            }
                        >
                            Open my focus
                            <RocketOutlined />
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
}