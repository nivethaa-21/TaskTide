import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeftOutlined,
    EditOutlined,
    DeleteOutlined,
    CalendarOutlined,
    UserOutlined,
    FlagOutlined,
    CheckCircleOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/TaskDetails.css";

export default function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editMode, setEditMode] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: "",
        assignedToId: ""
    });

    const loadTask = useCallback(async () => {
        try {
            setLoading(true);

            const [taskResponse, usersResponse] =
                await Promise.all([
                    api.get(`/tasks/${id}`),
                    api.get("/users")
                ]);

            const taskData = taskResponse.data;

            setTask(taskData);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

            setForm({
                title: taskData?.title || "",
                description: taskData?.description || "",
                status: taskData?.status || "TODO",
                priority: taskData?.priority || "MEDIUM",
                dueDate: taskData?.dueDate || "",
                assignedToId: taskData?.assignedTo?.id
                    ? String(taskData.assignedTo.id)
                    : ""
            });
        } catch (error) {
            console.error("Task loading error:", error);

            alert(
                error?.response?.data?.message ||
                "Unable to load task."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTask();
    }, [loadTask]);

    const getUserName = (user) => {
        return (
            user?.fullName ||
            user?.username ||
            user?.email ||
            "Unassigned"
        );
    };

    const assignedUser =
        task?.assignedTo
            ? getUserName(task.assignedTo)
            : "Unassigned";

    const priorityClass = `task-detail-priority ${
        task?.priority?.toLowerCase() || "medium"
    }`;

    const saveTask = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            alert("Task title cannot be empty.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                status: form.status,
                priority: form.priority,
                dueDate: form.dueDate || null,
                sprint: task?.sprint
                    ? {
                          id: task.sprint.id
                      }
                    : null,
                assignedTo: form.assignedToId
                    ? {
                          id: Number(form.assignedToId)
                      }
                    : null
            };

            const response = await api.put(
                `/tasks/${id}`,
                payload
            );

            setTask(response.data);
            setEditMode(false);

            alert("Task updated successfully!");
        } catch (error) {
            console.error("Task update error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to edit this task."
                    : error?.response?.data?.message ||
                      "Unable to update task."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteTask = async () => {
        const confirmed = window.confirm(
            `Delete "${task?.title}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/tasks/${id}`);

            alert("Task deleted successfully!");

            if (task?.sprint?.project?.id) {
                navigate(
                    `/board/${task.sprint.project.id}`
                );
            } else {
                navigate("/projects");
            }
        } catch (error) {
            console.error("Task deletion error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to delete this task."
                    : "Unable to delete task."
            );
        }
    };

    if (loading) {
        return (
            <div className="task-details-loading">
                <div className="task-loading-mark">T</div>

                <h2>Loading task...</h2>

                <p>
                    Getting the latest task information
                </p>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="task-details-empty">
                <h2>Task not found</h2>

                <p>
                    The task you're looking for could not be loaded.
                </p>

                <button
                    onClick={() => navigate("/projects")}
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    return (
        <div className="task-details-page">

            {/* HEADER */}

            <div className="task-details-header">

                <button
                    className="task-back-button"
                    onClick={() => {
                        if (task?.sprint?.project?.id) {
                            navigate(
                                `/board/${task.sprint.project.id}`
                            );
                        } else {
                            navigate("/projects");
                        }
                    }}
                >
                    <ArrowLeftOutlined />
                </button>

                <div className="task-header-copy">

                    <span>
                        TASK DETAILS
                    </span>

                    <h1>
                        {task.title}
                    </h1>

                    <p>
                        Review the task, ownership and delivery status.
                    </p>

                </div>

                <div className="task-header-actions">

                    <button
                        className="task-edit-button"
                        onClick={() =>
                            setEditMode(true)
                        }
                    >
                        <EditOutlined />
                        Edit Task
                    </button>

                    <button
                        className="task-delete-button"
                        onClick={deleteTask}
                    >
                        <DeleteOutlined />
                    </button>

                </div>

            </div>


            {/* MAIN CONTENT */}

            <div className="task-details-grid">

                {/* LEFT */}

                <section className="task-main-card">

                    <div className="task-card-label">
                        DESCRIPTION
                    </div>

                    <h2>
                        About this task
                    </h2>

                    <p className="task-main-description">
                        {task.description ||
                            "No description has been added for this task yet."}
                    </p>


                    <div className="task-divider" />


                    <div className="task-project-context">

                        <div className="context-block">

                            <span>
                                PROJECT
                            </span>

                            <strong>
                                {task?.sprint?.project?.name ||
                                    "Project workspace"}
                            </strong>

                        </div>

                        <div className="context-block">

                            <span>
                                SPRINT
                            </span>

                            <strong>
                                {task?.sprint?.name ||
                                    "Not assigned"}
                            </strong>

                        </div>

                    </div>

                </section>


                {/* RIGHT */}

                <aside className="task-side-card">

                    <div className="task-card-label">
                        WORK STATUS
                    </div>


                    <div className="task-status-large">

                        <CheckCircleOutlined />

                        <div>
                            <span>
                                STATUS
                            </span>

                            <strong>
                                {task.status === "IN_PROGRESS"
                                    ? "In Progress"
                                    : task.status === "TODO"
                                    ? "To Do"
                                    : task.status === "REVIEW"
                                    ? "Review"
                                    : task.status === "DONE"
                                    ? "Done"
                                    : task.status}
                            </strong>
                        </div>

                    </div>


                    <div className="task-side-divider" />


                    <div className="task-info-row">

                        <div className="task-info-icon">
                            <FlagOutlined />
                        </div>

                        <div>
                            <span>
                                PRIORITY
                            </span>

                            <strong className={priorityClass}>
                                {task.priority || "MEDIUM"}
                            </strong>
                        </div>

                    </div>


                    <div className="task-info-row">

                        <div className="task-info-icon">
                            <UserOutlined />
                        </div>

                        <div>
                            <span>
                                ASSIGNED TO
                            </span>

                            <strong>
                                {assignedUser}
                            </strong>
                        </div>

                    </div>


                    <div className="task-info-row">

                        <div className="task-info-icon">
                            <CalendarOutlined />
                        </div>

                        <div>
                            <span>
                                DUE DATE
                            </span>

                            <strong>
                                {task.dueDate ||
                                    "No due date"}
                            </strong>
                        </div>

                    </div>

                </aside>

            </div>


            {/* EDIT MODAL */}

            {editMode && (
                <div
                    className="task-modal-overlay"
                    onMouseDown={() =>
                        setEditMode(false)
                    }
                >

                    <div
                        className="task-edit-modal"
                        onMouseDown={(e) =>
                            e.stopPropagation()
                        }
                    >

                        <div className="task-modal-header">

                            <div>
                                <span>
                                    TASK
                                </span>

                                <h2>
                                    Edit Task
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setEditMode(false)
                                }
                            >
                                ×
                            </button>

                        </div>


                        <form onSubmit={saveTask}>

                            <label>
                                Task Title

                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            title:
                                                e.target.value
                                        })
                                    }
                                />
                            </label>


                            <label>
                                Description

                                <textarea
                                    rows="5"
                                    value={
                                        form.description
                                    }
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            description:
                                                e.target.value
                                        })
                                    }
                                />
                            </label>


                            <div className="task-form-row">

                                <label>
                                    Status

                                    <select
                                        value={
                                            form.status
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                status:
                                                    e.target.value
                                            })
                                        }
                                    >
                                        <option value="TODO">
                                            To Do
                                        </option>

                                        <option value="IN_PROGRESS">
                                            In Progress
                                        </option>

                                        <option value="REVIEW">
                                            Review
                                        </option>

                                        <option value="DONE">
                                            Done
                                        </option>
                                    </select>

                                </label>


                                <label>
                                    Priority

                                    <select
                                        value={
                                            form.priority
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                priority:
                                                    e.target.value
                                            })
                                        }
                                    >
                                        <option value="LOW">
                                            Low
                                        </option>

                                        <option value="MEDIUM">
                                            Medium
                                        </option>

                                        <option value="HIGH">
                                            High
                                        </option>
                                    </select>

                                </label>

                            </div>


                            <div className="task-form-row">

                                <label>
                                    Due Date

                                    <input
                                        type="date"
                                        value={
                                            form.dueDate
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                dueDate:
                                                    e.target.value
                                            })
                                        }
                                    />
                                </label>


                                <label>
                                    Assign To

                                    <select
                                        value={
                                            form.assignedToId
                                        }
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                assignedToId:
                                                    e.target.value
                                            })
                                        }
                                    >
                                        <option value="">
                                            Unassigned
                                        </option>

                                        {users.map(
                                            (user) => (
                                                <option
                                                    key={
                                                        user.id
                                                    }
                                                    value={
                                                        user.id
                                                    }
                                                >
                                                    {getUserName(
                                                        user
                                                    )}
                                                </option>
                                            )
                                        )}
                                    </select>

                                </label>

                            </div>


                            <div className="task-modal-actions">

                                <button
                                    type="button"
                                    className="task-cancel-button"
                                    onClick={() =>
                                        setEditMode(false)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="task-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}