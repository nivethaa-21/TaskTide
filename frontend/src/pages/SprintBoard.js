import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeftOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    ReloadOutlined,
    CalendarOutlined,
    UserOutlined,
    FlagOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/SprintBoard.css";

const STATUS_COLUMNS = [
    {
        key: "TODO",
        title: "To Do",
        description: "Ready to start"
    },
    {
        key: "IN_PROGRESS",
        title: "In Progress",
        description: "Currently working"
    },
    {
        key: "REVIEW",
        title: "Review",
        description: "Waiting for review"
    },
    {
        key: "DONE",
        title: "Done",
        description: "Completed work"
    }
];

export default function SprintBoard() {
    const { id } = useParams();
    const navigate = useNavigate();

    const projectId = Number(id);

    const [project, setProject] = useState(null);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [selectedSprintId, setSelectedSprintId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [sprintModal, setSprintModal] = useState(false);
    const [taskModal, setTaskModal] = useState(false);

    const [editingSprint, setEditingSprint] = useState(null);
    const [editingTask, setEditingTask] = useState(null);

    const [sprintForm, setSprintForm] = useState({
        name: "",
        startDate: "",
        endDate: ""
    });

    const [taskForm, setTaskForm] = useState({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: "",
        sprintId: "",
        assignedToId: ""
    });

    const loadBoard = useCallback(async () => {
        try {
            setLoading(true);

            const [
                projectResponse,
                sprintResponse,
                taskResponse,
                userResponse
            ] = await Promise.all([
                api.get(`/projects/${projectId}`),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
            ]);

            const projectData = projectResponse.data;
            const sprintData = Array.isArray(sprintResponse.data)
                ? sprintResponse.data
                : [];

            const taskData = Array.isArray(taskResponse.data)
                ? taskResponse.data
                : [];

            const userData = Array.isArray(userResponse.data)
                ? userResponse.data
                : [];

            setProject(projectData);

            const projectSprints = sprintData.filter(
                (sprint) =>
                    Number(sprint?.project?.id) === projectId
            );

            setSprints(projectSprints);
            setTasks(taskData);
            setUsers(userData);

            if (projectSprints.length > 0) {
                setSelectedSprintId((current) => {
                    const stillExists = projectSprints.some(
                        (sprint) =>
                            Number(sprint.id) === Number(current)
                    );

                    return stillExists
                        ? current
                        : projectSprints[0].id;
                });
            } else {
                setSelectedSprintId(null);
            }
        } catch (error) {
            console.error("Board loading error:", error);

            alert(
                error?.response?.data?.message ||
                "Unable to load project board."
            );
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        loadBoard();
    }, [loadBoard]);

    const selectedSprint = useMemo(() => {
        return sprints.find(
            (sprint) =>
                Number(sprint.id) === Number(selectedSprintId)
        ) || null;
    }, [sprints, selectedSprintId]);

    const sprintTasks = useMemo(() => {
        if (!selectedSprintId) {
            return [];
        }

        return tasks.filter(
            (task) =>
                Number(task?.sprint?.id) ===
                Number(selectedSprintId)
        );
    }, [tasks, selectedSprintId]);

    const boardStats = useMemo(() => {
        const total = sprintTasks.length;

        const done = sprintTasks.filter(
            (task) => task.status === "DONE"
        ).length;

        const inProgress = sprintTasks.filter(
            (task) => task.status === "IN_PROGRESS"
        ).length;

        const review = sprintTasks.filter(
            (task) => task.status === "REVIEW"
        ).length;

        return {
            total,
            done,
            inProgress,
            review,
            progress:
                total === 0
                    ? 0
                    : Math.round((done / total) * 100)
        };
    }, [sprintTasks]);

    const getTasksByStatus = (status) => {
        return sprintTasks.filter(
            (task) => task.status === status
        );
    };

    const getPriorityClass = (priority) => {
        switch (priority) {
            case "HIGH":
                return "priority-high";

            case "MEDIUM":
                return "priority-medium";

            case "LOW":
                return "priority-low";

            default:
                return "priority-medium";
        }
    };

    const getUserName = (userId) => {
        const user = users.find(
            (item) => Number(item.id) === Number(userId)
        );

        return (
            user?.fullName ||
            user?.username ||
            user?.email ||
            "Unassigned"
        );
    };

    const getAssignedUser = (task) => {
        return (
            task?.assignedTo?.fullName ||
            task?.assignedTo?.username ||
            task?.assignedTo?.email ||
            "Unassigned"
        );
    };

    const openCreateSprint = () => {
        setEditingSprint(null);

        setSprintForm({
            name: "",
            startDate: "",
            endDate: ""
        });

        setSprintModal(true);
    };

    const openEditSprint = (sprint) => {
        setEditingSprint(sprint);

        setSprintForm({
            name: sprint.name || "",
            startDate: sprint.startDate || "",
            endDate: sprint.endDate || ""
        });

        setSprintModal(true);
    };

    const saveSprint = async (e) => {
        e.preventDefault();

        if (
            !sprintForm.name.trim() ||
            !sprintForm.startDate ||
            !sprintForm.endDate
        ) {
            alert("Please fill all sprint fields.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                name: sprintForm.name.trim(),
                startDate: sprintForm.startDate,
                endDate: sprintForm.endDate,
                project: {
                    id: projectId
                }
            };

            if (editingSprint) {
                await api.put(
                    `/sprints/${editingSprint.id}`,
                    payload
                );
            } else {
                await api.post("/sprints", payload);
            }

            setSprintModal(false);
            await loadBoard();
        } catch (error) {
            console.error("Sprint save error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to modify sprints."
                    : "Unable to save sprint."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteSprint = async (sprint) => {
        const confirmed = window.confirm(
            `Delete "${sprint.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/sprints/${sprint.id}`);

            await loadBoard();
        } catch (error) {
            console.error("Sprint delete error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to delete sprints."
                    : "Unable to delete sprint."
            );
        }
    };

    const openCreateTask = () => {
        if (!selectedSprintId) {
            alert("Create a sprint first.");
            return;
        }

        setEditingTask(null);

        setTaskForm({
            title: "",
            description: "",
            status: "TODO",
            priority: "MEDIUM",
            dueDate: "",
            sprintId: String(selectedSprintId),
            assignedToId: ""
        });

        setTaskModal(true);
    };

    const openEditTask = (task) => {
        setEditingTask(task);

        setTaskForm({
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            dueDate: task.dueDate || "",
            sprintId: task?.sprint?.id
                ? String(task.sprint.id)
                : String(selectedSprintId || ""),
            assignedToId: task?.assignedTo?.id
                ? String(task.assignedTo.id)
                : ""
        });

        setTaskModal(true);
    };

    const saveTask = async (e) => {
        e.preventDefault();

        if (!taskForm.title.trim()) {
            alert("Please enter a task title.");
            return;
        }

        if (!taskForm.sprintId) {
            alert("Please select a sprint.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                title: taskForm.title.trim(),
                description: taskForm.description.trim(),
                status: taskForm.status,
                priority: taskForm.priority,
                dueDate: taskForm.dueDate || null,
                sprint: {
                    id: Number(taskForm.sprintId)
                },
                assignedTo: taskForm.assignedToId
                    ? {
                          id: Number(taskForm.assignedToId)
                      }
                    : null
            };

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask.id}`,
                    payload
                );
            } else {
                await api.post("/tasks", payload);
            }

            setTaskModal(false);
            await loadBoard();
        } catch (error) {
            console.error("Task save error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to modify tasks."
                    : "Unable to save task."
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteTask = async (task) => {
        const confirmed = window.confirm(
            `Delete "${task.title}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/tasks/${task.id}`);

            await loadBoard();
        } catch (error) {
            console.error("Task delete error:", error);

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to delete tasks."
                    : "Unable to delete task."
            );
        }
    };

    if (loading) {
        return (
            <div className="tasktide-board-loading">
                <div className="board-loading-mark">T</div>
                <h2>Loading workspace...</h2>
                <p>Preparing your sprint board</p>
            </div>
        );
    }

    return (
        <div className="tasktide-board-page">

            {/* HEADER */}

            <div className="board-topbar">

                <div className="board-heading">

                    <button
                        className="board-back-button"
                        onClick={() => navigate("/projects")}
                    >
                        <ArrowLeftOutlined />
                    </button>

                    <div>
                        <div className="board-eyebrow">
                            PROJECT WORKSPACE
                        </div>

                        <h1>
                            {project?.name || "Project Board"}
                        </h1>

                        <p>
                            {project?.description ||
                                "Organise work, track progress and deliver together."}
                        </p>
                    </div>

                </div>

                <div className="board-actions">

                    <button
                        className="board-secondary-button"
                        onClick={loadBoard}
                    >
                        <ReloadOutlined />
                        Refresh
                    </button>

                    <button
                        className="board-primary-button"
                        onClick={openCreateTask}
                    >
                        <PlusOutlined />
                        New Task
                    </button>

                </div>

            </div>


            {/* SPRINT STRIP */}

            <section className="sprint-control">

                <div className="sprint-selector-area">

                    <div className="section-kicker">
                        ACTIVE SPRINT
                    </div>

                    {sprints.length === 0 ? (
                        <div className="empty-sprint-inline">
                            <div>
                                <strong>
                                    No sprint created yet
                                </strong>

                                <span>
                                    Create your first sprint to start planning work.
                                </span>
                            </div>

                            <button
                                className="board-primary-button"
                                onClick={openCreateSprint}
                            >
                                <PlusOutlined />
                                Create Sprint
                            </button>
                        </div>
                    ) : (
                        <div className="sprint-selector-row">

                            <select
                                value={selectedSprintId || ""}
                                onChange={(e) =>
                                    setSelectedSprintId(
                                        e.target.value
                                            ? Number(e.target.value)
                                            : null
                                    )
                                }
                            >
                                {sprints.map((sprint) => (
                                    <option
                                        key={sprint.id}
                                        value={sprint.id}
                                    >
                                        {sprint.name}
                                    </option>
                                ))}
                            </select>

                            {selectedSprint && (
                                <>
                                    <button
                                        className="icon-action-button"
                                        onClick={() =>
                                            openEditSprint(
                                                selectedSprint
                                            )
                                        }
                                        title="Edit sprint"
                                    >
                                        <EditOutlined />
                                    </button>

                                    <button
                                        className="icon-action-button danger"
                                        onClick={() =>
                                            deleteSprint(
                                                selectedSprint
                                            )
                                        }
                                        title="Delete sprint"
                                    >
                                        <DeleteOutlined />
                                    </button>
                                </>
                            )}

                            <button
                                className="new-sprint-button"
                                onClick={openCreateSprint}
                            >
                                <PlusOutlined />
                                New Sprint
                            </button>

                        </div>
                    )}

                </div>


                {selectedSprint && (
                    <div className="sprint-date-info">

                        <CalendarOutlined />

                        <div>
                            <span>SPRINT WINDOW</span>

                            <strong>
                                {selectedSprint.startDate} —{" "}
                                {selectedSprint.endDate}
                            </strong>
                        </div>

                    </div>
                )}

            </section>


            {/* PROGRESS */}

            {selectedSprint && (
                <section className="board-progress-panel">

                    <div className="progress-copy">

                        <span>SPRINT PROGRESS</span>

                        <strong>
                            {boardStats.progress}%
                        </strong>

                    </div>

                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${boardStats.progress}%`
                            }}
                        />
                    </div>

                    <div className="progress-meta">
                        <span>
                            {boardStats.done} completed
                        </span>

                        <span>
                            {boardStats.inProgress} in progress
                        </span>

                        <span>
                            {boardStats.review} in review
                        </span>

                        <span>
                            {boardStats.total} total tasks
                        </span>
                    </div>

                </section>
            )}


            {/* KANBAN */}

            {selectedSprint ? (
                <section className="kanban-wrapper">

                    <div className="kanban-header">

                        <div>
                            <div className="section-kicker">
                                WORKFLOW
                            </div>

                            <h2>
                                {selectedSprint.name}
                            </h2>
                        </div>

                        <span className="task-count-badge">
                            {sprintTasks.length} tasks
                        </span>

                    </div>


                    <div className="kanban-board">

                        {STATUS_COLUMNS.map((column) => {

                            const columnTasks =
                                getTasksByStatus(
                                    column.key
                                );

                            return (
                                <div
                                    className="kanban-column"
                                    key={column.key}
                                >

                                    <div className="kanban-column-header">

                                        <div>
                                            <h3>
                                                {column.title}
                                            </h3>

                                            <p>
                                                {column.description}
                                            </p>
                                        </div>

                                        <span>
                                            {columnTasks.length}
                                        </span>

                                    </div>


                                    <div className="kanban-cards">

                                        {columnTasks.length === 0 ? (
                                            <div className="empty-column">
                                                <span>—</span>
                                                <p>
                                                    Nothing here yet
                                                </p>
                                            </div>
                                        ) : (
                                            columnTasks.map(
                                                (task) => (
                                                    <article
                                                        className="task-card"
                                                        key={task.id}
                                                        onClick={() =>
                                                            navigate(
                                                                `/task/${task.id}`
                                                            )
                                                        }
                                                    >

                                                        <div className="task-card-top">

                                                            <span
                                                                className={`priority-tag ${getPriorityClass(
                                                                    task.priority
                                                                )}`}
                                                            >
                                                                <FlagOutlined />

                                                                {task.priority ||
                                                                    "MEDIUM"}
                                                            </span>

                                                            <div className="task-card-actions">

                                                                <button
                                                                    onClick={(
                                                                        e
                                                                    ) => {
                                                                        e.stopPropagation();
                                                                        openEditTask(
                                                                            task
                                                                        );
                                                                    }}
                                                                    title="Edit task"
                                                                >
                                                                    <EditOutlined />
                                                                </button>

                                                                <button
                                                                    onClick={(
                                                                        e
                                                                    ) => {
                                                                        e.stopPropagation();
                                                                        deleteTask(
                                                                            task
                                                                        );
                                                                    }}
                                                                    title="Delete task"
                                                                >
                                                                    <DeleteOutlined />
                                                                </button>

                                                            </div>

                                                        </div>


                                                        <h4>
                                                            {task.title}
                                                        </h4>


                                                        {task.description && (
                                                            <p className="task-description">
                                                                {task.description}
                                                            </p>
                                                        )}


                                                        <div className="task-card-footer">

                                                            <span>
                                                                <UserOutlined />

                                                                {getAssignedUser(
                                                                    task
                                                                )}
                                                            </span>

                                                            {task.dueDate && (
                                                                <span>
                                                                    <CalendarOutlined />

                                                                    {
                                                                        task.dueDate
                                                                    }
                                                                </span>
                                                            )}

                                                        </div>

                                                    </article>
                                                )
                                            )
                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                </section>
            ) : (
                <div className="board-empty-state">

                    <div className="empty-state-symbol">
                        +
                    </div>

                    <h2>
                        Your sprint workspace is ready
                    </h2>

                    <p>
                        Create a sprint and start adding tasks to build your workflow.
                    </p>

                    <button
                        className="board-primary-button"
                        onClick={openCreateSprint}
                    >
                        <PlusOutlined />
                        Create First Sprint
                    </button>

                </div>
            )}


            {/* SPRINT MODAL */}

            {sprintModal && (
                <div
                    className="tasktide-modal-overlay"
                    onMouseDown={() =>
                        setSprintModal(false)
                    }
                >

                    <div
                        className="tasktide-modal"
                        onMouseDown={(e) =>
                            e.stopPropagation()
                        }
                    >

                        <div className="modal-header">

                            <div>
                                <span>
                                    SPRINT
                                </span>

                                <h2>
                                    {editingSprint
                                        ? "Edit Sprint"
                                        : "Create Sprint"}
                                </h2>
                            </div>

                            <button
                                onClick={() =>
                                    setSprintModal(false)
                                }
                            >
                                ×
                            </button>

                        </div>


                        <form onSubmit={saveSprint}>

                            <label>
                                Sprint Name

                                <input
                                    type="text"
                                    value={
                                        sprintForm.name
                                    }
                                    onChange={(e) =>
                                        setSprintForm({
                                            ...sprintForm,
                                            name: e.target.value
                                        })
                                    }
                                    placeholder="e.g. Sprint 01"
                                />
                            </label>


                            <div className="modal-two-column">

                                <label>
                                    Start Date

                                    <input
                                        type="date"
                                        value={
                                            sprintForm.startDate
                                        }
                                        onChange={(e) =>
                                            setSprintForm({
                                                ...sprintForm,
                                                startDate:
                                                    e.target.value
                                            })
                                        }
                                    />
                                </label>


                                <label>
                                    End Date

                                    <input
                                        type="date"
                                        value={
                                            sprintForm.endDate
                                        }
                                        onChange={(e) =>
                                            setSprintForm({
                                                ...sprintForm,
                                                endDate:
                                                    e.target.value
                                            })
                                        }
                                    />
                                </label>

                            </div>


                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="modal-cancel"
                                    onClick={() =>
                                        setSprintModal(false)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-save"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingSprint
                                        ? "Save Changes"
                                        : "Create Sprint"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}


            {/* TASK MODAL */}

            {taskModal && (
                <div
                    className="tasktide-modal-overlay"
                    onMouseDown={() =>
                        setTaskModal(false)
                    }
                >

                    <div
                        className="tasktide-modal task-modal"
                        onMouseDown={(e) =>
                            e.stopPropagation()
                        }
                    >

                        <div className="modal-header">

                            <div>
                                <span>
                                    TASK
                                </span>

                                <h2>
                                    {editingTask
                                        ? "Edit Task"
                                        : "Create Task"}
                                </h2>
                            </div>

                            <button
                                onClick={() =>
                                    setTaskModal(false)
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
                                    value={
                                        taskForm.title
                                    }
                                    onChange={(e) =>
                                        setTaskForm({
                                            ...taskForm,
                                            title: e.target.value
                                        })
                                    }
                                    placeholder="What needs to be done?"
                                />
                            </label>


                            <label>
                                Description

                                <textarea
                                    value={
                                        taskForm.description
                                    }
                                    onChange={(e) =>
                                        setTaskForm({
                                            ...taskForm,
                                            description:
                                                e.target.value
                                        })
                                    }
                                    placeholder="Add a short description..."
                                    rows="4"
                                />
                            </label>


                            <div className="modal-two-column">

                                <label>
                                    Status

                                    <select
                                        value={
                                            taskForm.status
                                        }
                                        onChange={(e) =>
                                            setTaskForm({
                                                ...taskForm,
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
                                            taskForm.priority
                                        }
                                        onChange={(e) =>
                                            setTaskForm({
                                                ...taskForm,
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


                            <div className="modal-two-column">

                                <label>
                                    Due Date

                                    <input
                                        type="date"
                                        value={
                                            taskForm.dueDate
                                        }
                                        onChange={(e) =>
                                            setTaskForm({
                                                ...taskForm,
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
                                            taskForm.assignedToId
                                        }
                                        onChange={(e) =>
                                            setTaskForm({
                                                ...taskForm,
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
                                                        user.id
                                                    )}
                                                </option>
                                            )
                                        )}
                                    </select>

                                </label>

                            </div>


                            <label>
                                Sprint

                                <select
                                    value={
                                        taskForm.sprintId
                                    }
                                    onChange={(e) =>
                                        setTaskForm({
                                            ...taskForm,
                                            sprintId:
                                                e.target.value
                                        })
                                    }
                                >
                                    {sprints.map(
                                        (sprint) => (
                                            <option
                                                key={
                                                    sprint.id
                                                }
                                                value={
                                                    sprint.id
                                                }
                                            >
                                                {sprint.name}
                                            </option>
                                        )
                                    )}
                                </select>

                            </label>


                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="modal-cancel"
                                    onClick={() =>
                                        setTaskModal(false)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-save"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                        ? "Save Changes"
                                        : "Create Task"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}