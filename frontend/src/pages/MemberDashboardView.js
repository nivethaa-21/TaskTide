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
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const user = useMemo(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch {
            return null;
        }
    }, []);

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
            const response = await axios.get(
                `${API}/tasks`,
                config
            );

            setTasks(
                Array.isArray(response.data)
                    ? response.data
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

    const currentUserId = user?.id;

    const myTasks = tasks.filter((task) => {
        const assignee =
            task.assignee ||
            task.assignedTo ||
            task.user ||
            null;

        const assigneeId =
            assignee?.id ||
            task.assigneeId ||
            task.assignedToId ||
            task.userId;

        const assigneeUsername =
            assignee?.username ||
            task.assigneeUsername ||
            "";

        const assigneeEmail =
            assignee?.email ||
            task.assigneeEmail ||
            "";

        return (
            (currentUserId &&
                String(assigneeId) ===
                    String(currentUserId)) ||
            (user?.username &&
                assigneeUsername === user.username) ||
            (user?.email &&
                assigneeEmail === user.email)
        );
    });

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
        )
        .slice(0, 5);

    const focusTask =
        activeTasks[0] ||
        urgentTasks[0] ||
        todoTasks[0] ||
        myTasks[0] ||
        null;

    const personalProgress =
        myTasks.length > 0
            ? Math.round(
                  (completedTasks.length /
                      myTasks.length) *
                      100
              )
            : 0;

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
        });
    };

    const getTaskStatus = (task) => {
        const status = normalizeStatus(task.status);

        if (
            status === "DONE" ||
            status === "COMPLETED" ||
            status === "CLOSED"
        ) {
            return "DONE";
        }

        if (
            status === "IN_PROGRESS" ||
            status === "INPROGRESS" ||
            status === "DOING"
        ) {
            return "IN PROGRESS";
        }

        if (
            status === "REVIEW" ||
            status === "IN_REVIEW" ||
            status === "TESTING"
        ) {
            return "REVIEW";
        }

        return "TODO";
    };

    return (
        <div className="member-dashboard">
            {/* HEADER */}
            <section className="member-header">
                <div>
                    <div className="member-eyebrow">
                        MY WORKSPACE
                    </div>

                    <h1>
                        {user?.fullName ||
                            user?.username ||
                            "Your work"}
                    </h1>

                    <p>
                        Your tasks, priorities and delivery
                        progress — all in one focused space.
                    </p>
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

            {/* CURRENT FOCUS */}
            <section className="member-focus-layout">
                <div className="member-focus-card">
                    <div className="member-card-label">
                        YOUR CURRENT FOCUS
                    </div>

                    {focusTask ? (
                        <>
                            <div className="member-focus-content">
                                <div>
                                    <span className="member-focus-status">
                                        {getTaskStatus(focusTask)}
                                    </span>

                                    <h2>
                                        {focusTask.title ||
                                            focusTask.name ||
                                            "Untitled task"}
                                    </h2>

                                    <p>
                                        {getProjectName(
                                            focusTask
                                        )}
                                    </p>
                                </div>

                                <div className="member-focus-icon">
                                    <RocketOutlined />
                                </div>
                            </div>

                            <button
                                className="member-open-task"
                                onClick={() =>
                                    navigate(
                                        `/task/${focusTask.id}`
                                    )
                                }
                            >
                                Open task
                                <ArrowRightOutlined />
                            </button>
                        </>
                    ) : (
                        <div className="member-empty-focus">
                            <CheckCircleOutlined />

                            <div>
                                <strong>
                                    You're all clear.
                                </strong>

                                <p>
                                    No assigned tasks need your
                                    attention right now.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* PROGRESS */}
                <div className="member-progress-card">
                    <div className="member-card-label">
                        PERSONAL PROGRESS
                    </div>

                    <div className="member-progress-value">
                        <strong>
                            {personalProgress}%
                        </strong>

                        <span>completed</span>
                    </div>

                    <div className="member-progress-track">
                        <div
                            style={{
                                width: `${personalProgress}%`,
                            }}
                        />
                    </div>

                    <div className="member-progress-meta">
                        <span>
                            {completedTasks.length} done
                        </span>

                        <span>
                            {myTasks.length} assigned
                        </span>
                    </div>
                </div>
            </section>

            {/* WORK OVERVIEW */}
            <section className="member-overview">
                <div className="member-overview-item">
                    <span>TO DO</span>
                    <strong>{todoTasks.length}</strong>
                    <small>waiting</small>
                </div>

                <div className="member-overview-item active">
                    <span>IN PROGRESS</span>
                    <strong>{activeTasks.length}</strong>
                    <small>working</small>
                </div>

                <div className="member-overview-item">
                    <span>REVIEW</span>
                    <strong>{reviewTasks.length}</strong>
                    <small>pending</small>
                </div>

                <div className="member-overview-item complete">
                    <span>DONE</span>
                    <strong>
                        {completedTasks.length}
                    </strong>
                    <small>delivered</small>
                </div>
            </section>

            {/* MAIN CONTENT */}
            <section className="member-content-grid">
                {/* TODAY'S WORK */}
                <div className="member-main-column">
                    <div className="member-section-heading">
                        <div>
                            <span>TODAY'S WORK</span>
                            <h2>Your task queue</h2>
                        </div>

                        <strong>
                            {myTasks.length} tasks
                        </strong>
                    </div>

                    <div className="member-task-list">
                        {myTasks.length === 0 ? (
                            <div className="member-empty">
                                <CheckCircleOutlined />

                                <div>
                                    <strong>
                                        No tasks assigned
                                    </strong>

                                    <p>
                                        New work assigned to you
                                        will appear here.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            myTasks
                                .slice(0, 7)
                                .map((task) => {
                                    const priority =
                                        normalizePriority(
                                            task.priority
                                        );

                                    const isHigh =
                                        priority === "HIGH" ||
                                        priority ===
                                            "HIGHEST" ||
                                        priority ===
                                            "CRITICAL";

                                    return (
                                        <button
                                            className="member-task-row"
                                            key={task.id}
                                            onClick={() =>
                                                navigate(
                                                    `/task/${task.id}`
                                                )
                                            }
                                        >
                                            <div
                                                className={`member-task-indicator ${
                                                    isHigh
                                                        ? "urgent"
                                                        : ""
                                                }`}
                                            />

                                            <div className="member-task-info">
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

                                            <div className="member-task-status">
                                                {
                                                    getTaskStatus(
                                                        task
                                                    )
                                                }
                                            </div>

                                            <ArrowRightOutlined />
                                        </button>
                                    );
                                })
                        )}
                    </div>
                </div>

                {/* SIDE COLUMN */}
                <aside className="member-side-column">
                    {/* PRIORITY */}
                    <div className="member-side-card">
                        <div className="member-card-heading">
                            <div>
                                <span>PRIORITY</span>

                                <h3>
                                    <FireOutlined />
                                    Needs attention
                                </h3>
                            </div>
                        </div>

                        {urgentTasks.length === 0 ? (
                            <div className="member-small-empty">
                                <CheckCircleOutlined />

                                <span>
                                    No urgent tasks.
                                </span>
                            </div>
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

                                            <ArrowRightOutlined />
                                        </button>
                                    ))}
                            </div>
                        )}
                    </div>

                    {/* DEADLINES */}
                    <div className="member-side-card">
                        <div className="member-card-heading">
                            <div>
                                <span>DEADLINES</span>

                                <h3>
                                    <ClockCircleOutlined />
                                    Coming up
                                </h3>
                            </div>
                        </div>

                        {upcomingTasks.length === 0 ? (
                            <div className="member-small-empty">
                                <CheckCircleOutlined />

                                <span>
                                    No upcoming deadlines.
                                </span>
                            </div>
                        ) : (
                            <div className="member-deadline-list">
                                {upcomingTasks.map((task) => (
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
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </section>

            {/* QUICK ACTIONS */}
            <section className="member-actions">
                <div>
                    <span>QUICK ACTIONS</span>

                    <strong>
                        Continue where you left off.
                    </strong>
                </div>

                <div className="member-action-buttons">
                    <button
                        onClick={() =>
                            navigate("/projects")
                        }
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
                            Continue task
                            <ArrowRightOutlined />
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
}