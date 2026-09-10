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
    FlagOutlined,
    MoreOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/SprintBoard.css";

const STATUS_COLUMNS = [
    {
        key: "TODO",
        title: "To Do",
        short: "PLAN"
    },
    {
        key: "IN_PROGRESS",
        title: "In Progress",
        short: "BUILD"
    },
    {
        key: "REVIEW",
        title: "Review",
        short: "CHECK"
    },
    {
        key: "DONE",
        title: "Done",
        short: "SHIP"
    }
];

export default function SprintBoard() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [selectedSprintId, setSelectedSprintId] =
        useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [sprintModalOpen, setSprintModalOpen] =
        useState(false);

    const [taskModalOpen, setTaskModalOpen] =
        useState(false);

    const [editingSprint, setEditingSprint] =
        useState(null);

    const [editingTask, setEditingTask] =
        useState(null);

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
        assignedToId: ""
    });

    /*
     * Load project, sprints, tasks and users.
     */
    const loadBoard = useCallback(async () => {
        try {
            setLoading(true);

            const [
                projectResponse,
                sprintResponse,
                taskResponse,
                userResponse
            ] = await Promise.all([
                api.get(`/projects/${id}`),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
            ]);

            const projectData = projectResponse.data;

            const sprintData = Array.isArray(
                sprintResponse.data
            )
                ? sprintResponse.data
                : [];

            const taskData = Array.isArray(
                taskResponse.data
            )
                ? taskResponse.data
                : [];

            const userData = Array.isArray(
                userResponse.data
            )
                ? userResponse.data
                : [];

            setProject(projectData);

            const projectSprints = sprintData.filter(
                (sprint) =>
                    Number(sprint.project?.id) === Number(id)
            );

            setSprints(projectSprints);
            setTasks(taskData);
            setUsers(userData);

            if (projectSprints.length > 0) {
                setSelectedSprintId(
                    (current) => {
                        const exists =
                            projectSprints.some(
                                (sprint) =>
                                    String(sprint.id) ===
                                    String(current)
                            );

                        return exists
                            ? current
                            : String(
                                  projectSprints[0].id
                              );
                    }
                );
            } else {
                setSelectedSprintId("");
            }

        } catch (error) {
            console.error(
                "Unable to load sprint board:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Unable to load project board."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadBoard();
    }, [loadBoard]);

    /*
     * Current sprint.
     */
    const selectedSprint = useMemo(
        () =>
            sprints.find(
                (sprint) =>
                    String(sprint.id) ===
                    String(selectedSprintId)
            ) || null,
        [sprints, selectedSprintId]
    );

    /*
     * Tasks belonging to selected sprint.
     */
    const sprintTasks = useMemo(() => {
        if (!selectedSprint) return [];

        return tasks.filter(
            (task) =>
                Number(task.sprint?.id) ===
                Number(selectedSprint.id)
        );
    }, [tasks, selectedSprint]);

    /*
     * Board statistics.
     */
    const boardStats = useMemo(() => {
        const total = sprintTasks.length;

        const done = sprintTasks.filter(
            (task) => task.status === "DONE"
        ).length;

        const review = sprintTasks.filter(
            (task) => task.status === "REVIEW"
        ).length;

        const progress = total
            ? Math.round((done / total) * 100)
            : 0;

        return {
            total,
            done,
            review,
            progress
        };
    }, [sprintTasks]);

    /*
     * Sprint modal.
     */
    const openCreateSprint = () => {
        setEditingSprint(null);

        setSprintForm({
            name: "",
            startDate: "",
            endDate: ""
        });

        setSprintModalOpen(true);
    };

    const openEditSprint = () => {
        if (!selectedSprint) return;

        setEditingSprint(selectedSprint);

        setSprintForm({
            name: selectedSprint.name || "",
            startDate: selectedSprint.startDate || "",
            endDate: selectedSprint.endDate || ""
        });

        setSprintModalOpen(true);
    };

    const closeSprintModal = () => {
        setSprintModalOpen(false);
        setEditingSprint(null);
    };

    const handleSprintChange = (e) => {
        const {
            name,
            value
        } = e.target;

        setSprintForm((previous) => ({
            ...previous,
            [name]: value
        }));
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

        if (
            sprintForm.endDate <
            sprintForm.startDate
        ) {
            alert(
                "Sprint end date cannot be before start date."
            );
            return;
        }

        const payload = {
            name: sprintForm.name.trim(),
            startDate: sprintForm.startDate,
            endDate: sprintForm.endDate,
            project: {
                id: Number(id)
            }
        };

        try {
            setSaving(true);

            if (editingSprint) {
                await api.put(
                    `/sprints/${editingSprint.id}`,
                    payload
                );

                alert("Sprint updated successfully.");
            } else {
                await api.post("/sprints", payload);

                alert("Sprint created successfully.");
            }

            closeSprintModal();
            await loadBoard();

        } catch (error) {
            console.error(
                "Sprint save error:",
                error
            );

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to modify sprints."
                );
            } else {
                alert(
                    error.response?.data?.message ||
                    "Unable to save sprint."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const deleteSprint = async () => {
        if (!selectedSprint) return;

        const confirmed = window.confirm(
            `Delete "${selectedSprint.name}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(
                `/sprints/${selectedSprint.id}`
            );

            alert("Sprint deleted successfully.");

            await loadBoard();

        } catch (error) {
            console.error(
                "Sprint delete error:",
                error
            );

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to delete sprints."
                );
            } else {
                alert("Unable to delete sprint.");
            }
        }
    };

    /*
     * Task modal.
     */
    const openCreateTask = (status = "TODO") => {
        if (!selectedSprint) {
            alert("Please create or select a sprint first.");
            return;
        }

        setEditingTask(null);

        setTaskForm({
            title: "",
            description: "",
            status,
            priority: "MEDIUM",
            dueDate: "",
            assignedToId: ""
        });

        setTaskModalOpen(true);
    };

    const openEditTask = (task) => {
        setEditingTask(task);

        setTaskForm({
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            dueDate: task.dueDate || "",
            assignedToId:
                task.assignedTo?.id || ""
        });

        setTaskModalOpen(true);
    };

    const closeTaskModal = () => {
        setTaskModalOpen(false);
        setEditingTask(null);
    };

    const handleTaskChange = (e) => {
        const {
            name,
            value
        } = e.target;

        setTaskForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const saveTask = async (e) => {
        e.preventDefault();

        if (!taskForm.title.trim()) {
            alert("Task title is required.");
            return;
        }

        if (!selectedSprint) {
            alert("Please select a sprint.");
            return;
        }

        const payload = {
            title: taskForm.title.trim(),
            description:
                taskForm.description.trim(),
            status: taskForm.status,
            priority: taskForm.priority,
            dueDate:
                taskForm.dueDate || null,
            sprint: {
                id: Number(selectedSprint.id)
            }
        };

        if (taskForm.assignedToId) {
            payload.assignedTo = {
                id: Number(taskForm.assignedToId)
            };
        }

        try {
            setSaving(true);

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask.id}`,
                    payload
                );

                alert("Task updated successfully.");
            } else {
                await api.post(
                    "/tasks",
                    payload
                );

                alert("Task created successfully.");
            }

            closeTaskModal();
            await loadBoard();

        } catch (error) {
            console.error(
                "Task save error:",
                error
            );

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to modify tasks."
                );
            } else {
                alert(
                    error.response?.data?.message ||
                    "Unable to save task."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const deleteTask = async (task) => {
        const confirmed = window.confirm(
            `Delete "${task.title}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(
                `/tasks/${task.id}`
            );

            alert("Task deleted successfully.");

            await loadBoard();

        } catch (error) {
            console.error(
                "Task delete error:",
                error
            );

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to delete tasks."
                );
            } else {
                alert("Unable to delete task.");
            }
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short"
            }
        );
    };

    const getUserName = (user) => {
        if (!user) return "Unassigned";

        return (
            user.fullName ||
            user.username ||
            user.email ||
            "Assigned"
        );
    };

    if (loading) {
        return (
            <div className="tasktide-board-loading">
                <div className="board-loader" />
                <span>
                    Building your workspace...
                </span>
            </div>
        );
    }

    return (
        <div className="tasktide-board-page">

            {/* TOP HEADER */}

            <header className="board-header">

                <div className="board-heading">

                    <button
                        className="board-back-button"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        <ArrowLeftOutlined />
                    </button>

                    <div>
                        <div className="board-eyebrow">
                            PROJECT WORKSPACE
                        </div>

                        <h1>
                            {project?.name ||
                                "Project Board"}
                        </h1>

                        <p>
                            {project?.description ||
                                "Plan, build, review and deliver."}
                        </p>
                    </div>

                </div>

                <div className="board-header-actions">

                    <button
                        className="board-refresh"
                        onClick={loadBoard}
                    >
                        <ReloadOutlined />
                    </button>

                    <button
                        className="board-new-sprint"
                        onClick={openCreateSprint}
                    >
                        <PlusOutlined />
                        New Sprint
                    </button>

                </div>

            </header>

            {/* SPRINT CONTROL */}

            <section className="board-control">

                <div className="sprint-selector">

                    <span>
                        ACTIVE SPRINT
                    </span>

                    <select
                        value={selectedSprintId}
                        onChange={(e) =>
                            setSelectedSprintId(
                                e.target.value
                            )
                        }
                    >
                        <option value="">
                            Select sprint
                        </option>

                        {sprints.map((sprint) => (
                            <option
                                key={sprint.id}
                                value={sprint.id}
                            >
                                {sprint.name}
                            </option>
                        ))}
                    </select>

                </div>

                {selectedSprint && (
                    <>
                        <div className="sprint-dates">
                            <CalendarOutlined />

                            <span>
                                {formatDate(
                                    selectedSprint.startDate
                                )}
                                {" — "}
                                {formatDate(
                                    selectedSprint.endDate
                                )}
                            </span>
                        </div>

                        <div className="sprint-progress-mini">

                            <div>
                                <span>
                                    {boardStats.done}/
                                    {boardStats.total}
                                </span>

                                <small>
                                    completed
                                </small>
                            </div>

                            <div className="mini-progress">
                                <span
                                    style={{
                                        width: `${boardStats.progress}%`
                                    }}
                                />
                            </div>

                            <strong>
                                {boardStats.progress}%
                            </strong>

                        </div>

                        <button
                            className="sprint-edit"
                            onClick={openEditSprint}
                            title="Edit sprint"
                        >
                            <EditOutlined />
                        </button>

                        <button
                            className="sprint-delete"
                            onClick={deleteSprint}
                            title="Delete sprint"
                        >
                            <DeleteOutlined />
                        </button>
                    </>
                )}

            </section>

            {/* EMPTY SPRINT */}

            {!selectedSprint ? (

                <div className="board-empty">

                    <div className="board-empty-mark">
                        +
                    </div>

                    <h2>
                        No sprint selected
                    </h2>

                    <p>
                        Create a sprint to start organising
                        tasks for this project.
                    </p>

                    <button
                        className="board-new-sprint"
                        onClick={openCreateSprint}
                    >
                        <PlusOutlined />
                        Create First Sprint
                    </button>

                </div>

            ) : (

                <>

                    {/* BOARD */}

                    <section className="kanban-board">

                        {STATUS_COLUMNS.map(
                            (column) => {

                                const columnTasks =
                                    sprintTasks.filter(
                                        (task) =>
                                            task.status ===
                                            column.key
                                    );

                                return (
                                    <div
                                        className="kanban-column"
                                        key={column.key}
                                    >

                                        <div className="kanban-column-header">

                                            <div>

                                                <span className="column-code">
                                                    {column.short}
                                                </span>

                                                <h3>
                                                    {column.title}
                                                </h3>

                                            </div>

                                            <span className="column-count">
                                                {
                                                    columnTasks.length
                                                }
                                            </span>

                                        </div>

                                        <div className="kanban-tasks">

                                            {columnTasks.map(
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
                                                                className={`task-priority ${String(
                                                                    task.priority ||
                                                                        "MEDIUM"
                                                                ).toLowerCase()}`}
                                                            >
                                                                <FlagOutlined />
                                                                {task.priority ||
                                                                    "MEDIUM"}
                                                            </span>

                                                            <div className="task-actions">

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
                                                            {
                                                                task.title
                                                            }
                                                        </h4>

                                                        <p>
                                                            {
                                                                task.description ||
                                                                    "No description provided."
                                                            }
                                                        </p>

                                                        <div className="task-card-footer">

                                                            <span>
                                                                <CalendarOutlined />
                                                                {formatDate(
                                                                    task.dueDate
                                                                )}
                                                            </span>

                                                            <span className="task-assignee">
                                                                <UserOutlined />

                                                                {getUserName(
                                                                    task.assignedTo
                                                                )}
                                                            </span>

                                                        </div>

                                                    </article>
                                                )
                                            )}

                                            <button
                                                className="add-task-inline"
                                                onClick={() =>
                                                    openCreateTask(
                                                        column.key
                                                    )
                                                }
                                            >
                                                <PlusOutlined />
                                                Add task
                                            </button>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </section>

                </>
            )}

            {/* SPRINT MODAL */}

            {sprintModalOpen && (
                <div
                    className="board-modal-overlay"
                    onMouseDown={(e) => {
                        if (
                            e.target.className ===
                            "board-modal-overlay"
                        ) {
                            closeSprintModal();
                        }
                    }}
                >

                    <div className="board-modal">

                        <div className="board-modal-heading">

                            <div>
                                <span>
                                    SPRINT PLANNING
                                </span>

                                <h2>
                                    {editingSprint
                                        ? "Edit Sprint"
                                        : "New Sprint"}
                                </h2>
                            </div>

                            <button
                                onClick={
                                    closeSprintModal
                                }
                                className="modal-close"
                            >
                                ×
                            </button>

                        </div>

                        <form
                            onSubmit={saveSprint}
                        >

                            <label>
                                Sprint Name *
                            </label>

                            <input
                                name="name"
                                value={
                                    sprintForm.name
                                }
                                onChange={
                                    handleSprintChange
                                }
                                placeholder="e.g. Sprint 01"
                            />

                            <div className="modal-form-row">

                                <div>
                                    <label>
                                        Start Date *
                                    </label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        value={
                                            sprintForm.startDate
                                        }
                                        onChange={
                                            handleSprintChange
                                        }
                                    />
                                </div>

                                <div>
                                    <label>
                                        End Date *
                                    </label>

                                    <input
                                        type="date"
                                        name="endDate"
                                        value={
                                            sprintForm.endDate
                                        }
                                        onChange={
                                            handleSprintChange
                                        }
                                    />
                                </div>

                            </div>

                            <div className="modal-buttons">

                                <button
                                    type="button"
                                    onClick={
                                        closeSprintModal
                                    }
                                    className="modal-cancel"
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

            {taskModalOpen && (
                <div
                    className="board-modal-overlay"
                    onMouseDown={(e) => {
                        if (
                            e.target.className ===
                            "board-modal-overlay"
                        ) {
                            closeTaskModal();
                        }
                    }}
                >

                    <div className="board-modal task-modal">

                        <div className="board-modal-heading">

                            <div>
                                <span>
                                    TASK MANAGEMENT
                                </span>

                                <h2>
                                    {editingTask
                                        ? "Edit Task"
                                        : "New Task"}
                                </h2>
                            </div>

                            <button
                                onClick={
                                    closeTaskModal
                                }
                                className="modal-close"
                            >
                                ×
                            </button>

                        </div>

                        <form
                            onSubmit={saveTask}
                        >

                            <label>
                                Task Title *
                            </label>

                            <input
                                name="title"
                                value={
                                    taskForm.title
                                }
                                onChange={
                                    handleTaskChange
                                }
                                placeholder="What needs to be done?"
                            />

                            <label>
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={
                                    taskForm.description
                                }
                                onChange={
                                    handleTaskChange
                                }
                                rows="3"
                                placeholder="Add task details..."
                            />

                            <div className="modal-form-row">

                                <div>

                                    <label>
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        value={
                                            taskForm.status
                                        }
                                        onChange={
                                            handleTaskChange
                                        }
                                    >
                                        {STATUS_COLUMNS.map(
                                            (column) => (
                                                <option
                                                    key={
                                                        column.key
                                                    }
                                                    value={
                                                        column.key
                                                    }
                                                >
                                                    {
                                                        column.title
                                                    }
                                                </option>
                                            )
                                        )}
                                    </select>

                                </div>

                                <div>

                                    <label>
                                        Priority
                                    </label>

                                    <select
                                        name="priority"
                                        value={
                                            taskForm.priority
                                        }
                                        onChange={
                                            handleTaskChange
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

                                </div>

                            </div>

                            <div className="modal-form-row">

                                <div>

                                    <label>
                                        Due Date
                                    </label>

                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={
                                            taskForm.dueDate
                                        }
                                        onChange={
                                            handleTaskChange
                                        }
                                    />

                                </div>

                                <div>

                                    <label>
                                        Assigned To
                                    </label>

                                    <select
                                        name="assignedToId"
                                        value={
                                            taskForm.assignedToId
                                        }
                                        onChange={
                                            handleTaskChange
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

                                </div>

                            </div>

                            <div className="modal-buttons">

                                <button
                                    type="button"
                                    onClick={
                                        closeTaskModal
                                    }
                                    className="modal-cancel"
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