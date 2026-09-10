import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Button,
    Input,
    Modal,
    Select,
    Spin,
    Tag,
    message
} from "antd";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    ArrowLeftOutlined,
    ReloadOutlined,
    UserOutlined,
    CalendarOutlined,
    CheckCircleOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/SprintBoard.css";

const STATUS_OPTIONS = [
    { value: "TODO", label: "To Do" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "REVIEW", label: "Review" },
    { value: "DONE", label: "Done" }
];

const PRIORITY_OPTIONS = [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" }
];

const EMPTY_SPRINT_FORM = {
    name: "",
    startDate: "",
    endDate: ""
};

const EMPTY_TASK_FORM = {
    title: "",
    description: "",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: "",
    assignedToId: "",
    sprintId: ""
};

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

    const [sprintModalOpen, setSprintModalOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);

    const [editingSprint, setEditingSprint] = useState(null);
    const [editingTask, setEditingTask] = useState(null);

    const [sprintForm, setSprintForm] = useState(
        EMPTY_SPRINT_FORM
    );

    const [taskForm, setTaskForm] = useState(
        EMPTY_TASK_FORM
    );

    /* =========================================================
       LOAD BOARD
       ========================================================= */

    const loadBoard = async () => {
        if (!projectId || Number.isNaN(projectId)) {
            message.error("Invalid project ID");
            return;
        }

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
            setTasks(taskData);
            setUsers(userData);

            /*
             * IMPORTANT FIX
             *
             * Backend may return:
             *
             * {
             *   project: {
             *      id: 1
             *   }
             * }
             *
             * OR a response may contain:
             *
             * {
             *   projectId: 1
             * }
             *
             * Support both formats.
             */
            const projectSprints = sprintData.filter((sprint) => {
                const sprintProjectId =
                    sprint?.project?.id ??
                    sprint?.projectId;

                return Number(sprintProjectId) === projectId;
            });

            setSprints(projectSprints);

            /*
             * Preserve the currently selected sprint if it still exists.
             * Otherwise select the first sprint.
             */
            setSelectedSprintId((currentSelectedId) => {
                const stillExists = projectSprints.some(
                    (sprint) =>
                        Number(sprint.id) ===
                        Number(currentSelectedId)
                );

                if (stillExists) {
                    return currentSelectedId;
                }

                return projectSprints.length > 0
                    ? projectSprints[0].id
                    : null;
            });

        } catch (error) {
            console.error("Failed to load sprint board:", error);

            message.error(
                error?.response?.data?.message ||
                "Unable to load project board"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBoard();
    }, [projectId]);

    /* =========================================================
       SELECTED SPRINT
       ========================================================= */

    const selectedSprint = useMemo(() => {
        return sprints.find(
            (sprint) =>
                Number(sprint.id) ===
                Number(selectedSprintId)
        ) || null;
    }, [sprints, selectedSprintId]);

    /* =========================================================
       SPRINT TASKS
       ========================================================= */

    const sprintTasks = useMemo(() => {
        if (!selectedSprintId) {
            return [];
        }

        return tasks.filter(
            (task) =>
                Number(task?.sprint?.id ?? task?.sprintId) ===
                Number(selectedSprintId)
        );
    }, [tasks, selectedSprintId]);

    /* =========================================================
       BOARD STATISTICS
       ========================================================= */

    const boardStats = useMemo(() => {
        const total = sprintTasks.length;

        const done = sprintTasks.filter(
            (task) =>
                String(task?.status || "").toUpperCase() ===
                "DONE"
        ).length;

        const inProgress = sprintTasks.filter(
            (task) =>
                String(task?.status || "").toUpperCase() ===
                "IN_PROGRESS"
        ).length;

        const review = sprintTasks.filter(
            (task) =>
                String(task?.status || "").toUpperCase() ===
                "REVIEW"
        ).length;

        const todo = sprintTasks.filter(
            (task) =>
                String(task?.status || "").toUpperCase() ===
                "TODO"
        ).length;

        /*
         * Progress is calculated from DONE tasks.
         *
         * Example:
         * 2 completed out of 5 = 40%
         * 3 completed out of 5 = 60%
         */
        const progress =
            total === 0
                ? 0
                : Math.round((done / total) * 100);

        return {
            total,
            done,
            inProgress,
            review,
            todo,
            progress
        };
    }, [sprintTasks]);

    /* =========================================================
       TASK COLUMNS
       ========================================================= */

    const tasksByStatus = useMemo(() => {
        return {
            TODO: sprintTasks.filter(
                (task) =>
                    String(task?.status || "").toUpperCase() ===
                    "TODO"
            ),

            IN_PROGRESS: sprintTasks.filter(
                (task) =>
                    String(task?.status || "").toUpperCase() ===
                    "IN_PROGRESS"
            ),

            REVIEW: sprintTasks.filter(
                (task) =>
                    String(task?.status || "").toUpperCase() ===
                    "REVIEW"
            ),

            DONE: sprintTasks.filter(
                (task) =>
                    String(task?.status || "").toUpperCase() ===
                    "DONE"
            )
        };
    }, [sprintTasks]);

    /* =========================================================
       USER NAME
       ========================================================= */

    const getUserName = (user) => {
        if (!user) {
            return "Unassigned";
        }

        return (
            user.fullName ||
            user.username ||
            user.email ||
            "Unknown User"
        );
    };

    const getAssignedUserName = (task) => {
        const assignedUserId =
            task?.assignedTo?.id ??
            task?.assignedToId;

        if (!assignedUserId) {
            return "Unassigned";
        }

        const user = users.find(
            (item) =>
                Number(item.id) === Number(assignedUserId)
        );

        return getUserName(user);
    };

    /* =========================================================
       SPRINT MODAL
       ========================================================= */

    const openCreateSprint = () => {
        setEditingSprint(null);

        setSprintForm({
            ...EMPTY_SPRINT_FORM
        });

        setSprintModalOpen(true);
    };

    const openEditSprint = (sprint) => {
        setEditingSprint(sprint);

        setSprintForm({
            name: sprint?.name || "",
            startDate: sprint?.startDate || "",
            endDate: sprint?.endDate || ""
        });

        setSprintModalOpen(true);
    };

    const closeSprintModal = () => {
        if (saving) {
            return;
        }

        setSprintModalOpen(false);
        setEditingSprint(null);

        setSprintForm({
            ...EMPTY_SPRINT_FORM
        });
    };

    const handleSprintChange = (field, value) => {
        setSprintForm((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    const handleSaveSprint = async () => {
        if (!sprintForm.name.trim()) {
            message.warning("Enter a sprint name");
            return;
        }

        if (!sprintForm.startDate) {
            message.warning("Select a start date");
            return;
        }

        if (!sprintForm.endDate) {
            message.warning("Select an end date");
            return;
        }

        if (sprintForm.endDate < sprintForm.startDate) {
            message.warning(
                "End date cannot be before start date"
            );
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

                message.success("Sprint updated successfully");
            } else {
                await api.post(
                    "/sprints",
                    payload
                );

                message.success("Sprint created successfully");
            }

            closeSprintModal();

            await loadBoard();

        } catch (error) {
            console.error("Failed to save sprint:", error);

            message.error(
                error?.response?.data?.message ||
                "Unable to save sprint"
            );
        } finally {
            setSaving(false);
        }
    };

    /* =========================================================
       DELETE SPRINT
       ========================================================= */

    const handleDeleteSprint = (sprint) => {
        Modal.confirm({
            title: "Delete this sprint?",
            content:
                "This will permanently delete the sprint.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",

            onOk: async () => {
                try {
                    await api.delete(
                        `/sprints/${sprint.id}`
                    );

                    message.success(
                        "Sprint deleted successfully"
                    );

                    await loadBoard();

                } catch (error) {
                    console.error(
                        "Failed to delete sprint:",
                        error
                    );

                    message.error(
                        error?.response?.data?.message ||
                        "Unable to delete sprint"
                    );
                }
            }
        });
    };

    /* =========================================================
       TASK MODAL
       ========================================================= */

    const openCreateTask = () => {
        if (!selectedSprintId) {
            message.warning(
                "Create or select a sprint first"
            );
            return;
        }

        setEditingTask(null);

        setTaskForm({
            ...EMPTY_TASK_FORM,
            sprintId: String(selectedSprintId)
        });

        setTaskModalOpen(true);
    };

    const openEditTask = (task) => {
        setEditingTask(task);

        setTaskForm({
            title: task?.title || "",
            description: task?.description || "",
            status: task?.status || "TODO",
            priority: task?.priority || "MEDIUM",
            dueDate: task?.dueDate || "",

            assignedToId:
                task?.assignedTo?.id ??
                task?.assignedToId ??
                "",

            sprintId:
                task?.sprint?.id ??
                task?.sprintId ??
                selectedSprintId ??
                ""
        });

        setTaskModalOpen(true);
    };

    const closeTaskModal = () => {
        if (saving) {
            return;
        }

        setTaskModalOpen(false);
        setEditingTask(null);

        setTaskForm({
            ...EMPTY_TASK_FORM
        });
    };

    const handleTaskChange = (field, value) => {
        setTaskForm((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    const handleSaveTask = async () => {
        if (!taskForm.title.trim()) {
            message.warning("Enter a task title");
            return;
        }

        if (!taskForm.sprintId) {
            message.warning("Select a sprint");
            return;
        }

        try {
            setSaving(true);

            const assignedToId =
                taskForm.assignedToId
                    ? Number(taskForm.assignedToId)
                    : null;

            const payload = {
                title: taskForm.title.trim(),
                description:
                    taskForm.description.trim(),

                status: taskForm.status,

                priority: taskForm.priority,

                dueDate:
                    taskForm.dueDate ||
                    null,

                sprint: {
                    id: Number(taskForm.sprintId)
                },

                assignedTo:
                    assignedToId
                        ? {
                            id: assignedToId
                        }
                        : null
            };

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask.id}`,
                    payload
                );

                message.success(
                    "Task updated successfully"
                );
            } else {
                await api.post(
                    "/tasks",
                    payload
                );

                message.success(
                    "Task created successfully"
                );
            }

            closeTaskModal();

            await loadBoard();

        } catch (error) {
            console.error(
                "Failed to save task:",
                error
            );

            message.error(
                error?.response?.data?.message ||
                "Unable to save task"
            );
        } finally {
            setSaving(false);
        }
    };

    /* =========================================================
       DELETE TASK
       ========================================================= */

    const handleDeleteTask = (task) => {
        Modal.confirm({
            title: "Delete this task?",
            content:
                "This action cannot be undone.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",

            onOk: async () => {
                try {
                    await api.delete(
                        `/tasks/${task.id}`
                    );

                    message.success(
                        "Task deleted successfully"
                    );

                    await loadBoard();

                } catch (error) {
                    console.error(
                        "Failed to delete task:",
                        error
                    );

                    message.error(
                        error?.response?.data?.message ||
                        "Unable to delete task"
                    );
                }
            }
        });
    };

    /* =========================================================
       LOADING
       ========================================================= */

    if (loading) {
        return (
            <div className="sprint-board-loading">
                <Spin size="large" />
                <p>Loading project board...</p>
            </div>
        );
    }

    /* =========================================================
       RENDER
       ========================================================= */

    return (
        <div className="sprint-board-page">

            {/* =================================================
                HEADER
               ================================================= */}

            <div className="sprint-board-header">

                <div className="sprint-board-heading">

                    <button
                        className="sprint-back-button"
                        onClick={() => navigate("/projects")}
                    >
                        <ArrowLeftOutlined />
                    </button>

                    <div>
                        <div className="sprint-eyebrow">
                            PROJECT DELIVERY
                        </div>

                        <h1>
                            {project?.name ||
                                "Project Board"}
                        </h1>

                        <p>
                            {project?.description ||
                                "Plan, track and deliver project work."}
                        </p>
                    </div>

                </div>

                <div className="sprint-board-actions">

                    <Button
                        icon={<ReloadOutlined />}
                        onClick={loadBoard}
                    >
                        Refresh
                    </Button>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreateSprint}
                    >
                        New Sprint
                    </Button>

                </div>

            </div>

            {/* =================================================
                SPRINT SELECTOR
               ================================================= */}

            <div className="sprint-control-panel">

                <div className="sprint-selector-block">

                    <span className="control-label">
                        CURRENT SPRINT
                    </span>

                    {sprints.length > 0 ? (
                        <Select
                            value={selectedSprintId}
                            onChange={setSelectedSprintId}
                            className="sprint-selector"
                            options={sprints.map(
                                (sprint) => ({
                                    value: sprint.id,
                                    label: sprint.name
                                })
                            )}
                        />
                    ) : (
                        <div className="no-sprint-message">
                            No sprints created yet.
                        </div>
                    )}

                </div>

                {selectedSprint && (
                    <div className="sprint-date-block">

                        <CalendarOutlined />

                        <span>
                            {selectedSprint.startDate}
                            {" → "}
                            {selectedSprint.endDate}
                        </span>

                    </div>
                )}

                <div className="sprint-control-actions">

                    {selectedSprint && (
                        <>
                            <Button
                                icon={<EditOutlined />}
                                onClick={() =>
                                    openEditSprint(
                                        selectedSprint
                                    )
                                }
                            >
                                Edit
                            </Button>

                            <Button
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() =>
                                    handleDeleteSprint(
                                        selectedSprint
                                    )
                                }
                            >
                                Delete
                            </Button>
                        </>
                    )}

                </div>

            </div>

            {/* =================================================
                PROGRESS
               ================================================= */}

            {selectedSprint && (
                <div className="sprint-progress-section">

                    <div className="progress-header">

                        <div>
                            <span className="progress-label">
                                SPRINT PROGRESS
                            </span>

                            <strong>
                                {boardStats.progress}%
                            </strong>
                        </div>

                        <span>
                            {boardStats.done} of{" "}
                            {boardStats.total} tasks completed
                        </span>

                    </div>

                    <div className="progress-track">

                        <div
                            className="progress-fill"
                            style={{
                                width: `${boardStats.progress}%`
                            }}
                        />

                    </div>

                    <div className="sprint-mini-stats">

                        <div>
                            <span>To Do</span>
                            <strong>
                                {boardStats.todo}
                            </strong>
                        </div>

                        <div>
                            <span>In Progress</span>
                            <strong>
                                {boardStats.inProgress}
                            </strong>
                        </div>

                        <div>
                            <span>Review</span>
                            <strong>
                                {boardStats.review}
                            </strong>
                        </div>

                        <div>
                            <span>Done</span>
                            <strong>
                                {boardStats.done}
                            </strong>
                        </div>

                    </div>

                </div>
            )}

            {/* =================================================
                KANBAN
               ================================================= */}

            {selectedSprint ? (

                <div className="kanban-board">

                    {STATUS_OPTIONS.map(
                        (statusOption) => {

                            const columnTasks =
                                tasksByStatus[
                                    statusOption.value
                                ] || [];

                            return (
                                <div
                                    key={statusOption.value}
                                    className="kanban-column"
                                >

                                    <div className="kanban-column-header">

                                        <div>
                                            <span>
                                                {statusOption.label}
                                            </span>

                                            <strong>
                                                {columnTasks.length}
                                            </strong>
                                        </div>

                                        {statusOption.value ===
                                            "TODO" && (
                                                <button
                                                    className="column-add-button"
                                                    onClick={
                                                        openCreateTask
                                                    }
                                                >
                                                    <PlusOutlined />
                                                </button>
                                            )}

                                    </div>

                                    <div className="kanban-column-body">

                                        {columnTasks.length ===
                                        0 ? (
                                            <div className="kanban-empty">
                                                No tasks
                                            </div>
                                        ) : (
                                            columnTasks.map(
                                                (task) => (
                                                    <div
                                                        className="task-card"
                                                        key={
                                                            task.id
                                                        }
                                                    >

                                                        <div className="task-card-top">

                                                            <Tag
                                                                className={`priority-tag priority-${String(
                                                                    task?.priority ||
                                                                    "MEDIUM"
                                                                ).toLowerCase()}`}
                                                            >
                                                                {task?.priority ||
                                                                    "MEDIUM"}
                                                            </Tag>

                                                            <div className="task-card-actions">

                                                                <button
                                                                    onClick={() =>
                                                                        openEditTask(
                                                                            task
                                                                        )
                                                                    }
                                                                    title="Edit task"
                                                                >
                                                                    <EditOutlined />
                                                                </button>

                                                                <button
                                                                    onClick={() =>
                                                                        handleDeleteTask(
                                                                            task
                                                                        )
                                                                    }
                                                                    title="Delete task"
                                                                >
                                                                    <DeleteOutlined />
                                                                </button>

                                                            </div>

                                                        </div>

                                                        <h3
                                                            onClick={() =>
                                                                navigate(
                                                                    `/task/${task.id}`
                                                                )
                                                            }
                                                        >
                                                            {task.title}
                                                        </h3>

                                                        {task.description && (
                                                            <p>
                                                                {task.description}
                                                            </p>
                                                        )}

                                                        <div className="task-card-footer">

                                                            <span>
                                                                <UserOutlined />

                                                                {getAssignedUserName(
                                                                    task
                                                                )}
                                                            </span>

                                                            {task.dueDate && (
                                                                <span>
                                                                    <CalendarOutlined />

                                                                    {task.dueDate}
                                                                </span>
                                                            )}

                                                        </div>

                                                    </div>
                                                )
                                            )
                                        )}

                                    </div>

                                </div>
                            );
                        }
                    )}

                </div>

            ) : (

                <div className="sprint-empty-state">

                    <div className="sprint-empty-icon">
                        <CheckCircleOutlined />
                    </div>

                    <h2>
                        No sprint selected
                    </h2>

                    <p>
                        Create your first sprint to start
                        planning project work.
                    </p>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openCreateSprint}
                    >
                        Create Sprint
                    </Button>

                </div>

            )}

            {/* =================================================
                SPRINT MODAL
               ================================================= */}

            <Modal
                title={
                    editingSprint
                        ? "Edit Sprint"
                        : "Create Sprint"
                }
                open={sprintModalOpen}
                onCancel={closeSprintModal}
                onOk={handleSaveSprint}
                okText={
                    editingSprint
                        ? "Save Changes"
                        : "Create Sprint"
                }
                confirmLoading={saving}
                destroyOnClose
            >

                <div className="sprint-form">

                    <label>
                        Sprint Name
                    </label>

                    <Input
                        placeholder="Example: Sprint 2 - Product Management"
                        value={sprintForm.name}
                        onChange={(event) =>
                            handleSprintChange(
                                "name",
                                event.target.value
                            )
                        }
                    />

                    <label>
                        Start Date
                    </label>

                    <Input
                        type="date"
                        value={sprintForm.startDate}
                        onChange={(event) =>
                            handleSprintChange(
                                "startDate",
                                event.target.value
                            )
                        }
                    />

                    <label>
                        End Date
                    </label>

                    <Input
                        type="date"
                        value={sprintForm.endDate}
                        onChange={(event) =>
                            handleSprintChange(
                                "endDate",
                                event.target.value
                            )
                        }
                    />

                </div>

            </Modal>

            {/* =================================================
                TASK MODAL
               ================================================= */}

            <Modal
                title={
                    editingTask
                        ? "Edit Task"
                        : "Create Task"
                }
                open={taskModalOpen}
                onCancel={closeTaskModal}
                onOk={handleSaveTask}
                okText={
                    editingTask
                        ? "Save Changes"
                        : "Create Task"
                }
                confirmLoading={saving}
                width={650}
                destroyOnClose
            >

                <div className="task-form">

                    <label>
                        Task Title
                    </label>

                    <Input
                        placeholder="Example: Create product database"
                        value={taskForm.title}
                        onChange={(event) =>
                            handleTaskChange(
                                "title",
                                event.target.value
                            )
                        }
                    />

                    <label>
                        Description
                    </label>

                    <Input.TextArea
                        rows={4}
                        placeholder="Describe the work..."
                        value={taskForm.description}
                        onChange={(event) =>
                            handleTaskChange(
                                "description",
                                event.target.value
                            )
                        }
                    />

                    <div className="task-form-grid">

                        <div>

                            <label>
                                Status
                            </label>

                            <Select
                                value={taskForm.status}
                                onChange={(value) =>
                                    handleTaskChange(
                                        "status",
                                        value
                                    )
                                }
                                options={
                                    STATUS_OPTIONS
                                }
                                style={{
                                    width: "100%"
                                }}
                            />

                        </div>

                        <div>

                            <label>
                                Priority
                            </label>

                            <Select
                                value={taskForm.priority}
                                onChange={(value) =>
                                    handleTaskChange(
                                        "priority",
                                        value
                                    )
                                }
                                options={
                                    PRIORITY_OPTIONS
                                }
                                style={{
                                    width: "100%"
                                }}
                            />

                        </div>

                    </div>

                    <div className="task-form-grid">

                        <div>

                            <label>
                                Due Date
                            </label>

                            <Input
                                type="date"
                                value={
                                    taskForm.dueDate
                                }
                                onChange={(event) =>
                                    handleTaskChange(
                                        "dueDate",
                                        event.target.value
                                    )
                                }
                            />

                        </div>

                        <div>

                            <label>
                                Sprint
                            </label>

                            <Select
                                value={
                                    taskForm.sprintId ||
                                    undefined
                                }
                                onChange={(value) =>
                                    handleTaskChange(
                                        "sprintId",
                                        value
                                    )
                                }
                                options={sprints.map(
                                    (sprint) => ({
                                        value: String(
                                            sprint.id
                                        ),
                                        label:
                                            sprint.name
                                    })
                                )}
                                style={{
                                    width: "100%"
                                }
                            />

                        </div>

                    </div>

                    <label>
                        Assign To
                    </label>

                    <Select
                        allowClear
                        placeholder="Select a team member"
                        value={
                            taskForm.assignedToId ||
                            undefined
                        }
                        onChange={(value) =>
                            handleTaskChange(
                                "assignedToId",
                                value || ""
                            )
                        }
                        options={users.map(
                            (user) => ({
                                value: user.id,
                                label: getUserName(
                                    user
                                )
                            })
                        )}
                        style={{
                            width: "100%"
                        }}
                    />

                </div>

            </Modal>

        </div>
    );
}