import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeftOutlined,
    CalendarOutlined,
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    SearchOutlined,
    UserOutlined
} from "@ant-design/icons";
import {
    Button,
    DatePicker,
    Form,
    Input,
    Modal,
    Popconfirm,
    Select,
    Spin,
    message
} from "antd";
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/SprintBoard.css";

const { TextArea } = Input;

const STATUS_COLUMNS = [
    { key: "TODO", title: "To Do", description: "Ready to start" },
    { key: "IN_PROGRESS", title: "In Progress", description: "Currently working" },
    { key: "REVIEW", title: "Review", description: "Needs attention" },
    { key: "DONE", title: "Done", description: "Completed work" }
];

const PRIORITIES = [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" }
];

function getPriorityClass(priority) {
    return String(priority || "").toLowerCase();
}

function formatDate(date) {
    if (!date) return "No date";
    return dayjs(date).format("DD MMM");
}

export default function SprintBoard() {
    // IMPORTANT:
    // This ID is the PROJECT ID coming from ProjectList.js
    const { id: projectId } = useParams();

    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [sprints, setSprints] = useState([]);
    const [sprint, setSprint] = useState(null);

    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [taskLoading, setTaskLoading] = useState(false);

    const [search, setSearch] = useState("");

    const [sprintModalOpen, setSprintModalOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);

    const [editingSprint, setEditingSprint] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [sprintForm] = Form.useForm();
    const [taskForm] = Form.useForm();

    /* ---------------- LOAD PROJECT + SPRINTS + TASKS ---------------- */

    const loadData = async () => {
        try {
            setLoading(true);

            const [
                projectResponse,
                sprintsResponse,
                tasksResponse,
                usersResponse
            ] = await Promise.all([
                api.get(`/projects/${projectId}`),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
            ]);

            const currentProject = projectResponse.data;

            setProject(currentProject);

            const allSprints = Array.isArray(sprintsResponse.data)
                ? sprintsResponse.data
                : [];

            const projectSprints = allSprints.filter(
                (item) =>
                    String(item.project?.id) === String(projectId)
            );

            setSprints(projectSprints);

            const allTasks = Array.isArray(tasksResponse.data)
                ? tasksResponse.data
                : [];

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

            /*
             * Keep currently selected sprint if it still exists.
             * Otherwise select the first sprint.
             */
            setSprint((previousSprint) => {
                if (previousSprint) {
                    const stillExists = projectSprints.find(
                        (item) =>
                            String(item.id) ===
                            String(previousSprint.id)
                    );

                    if (stillExists) {
                        return stillExists;
                    }
                }

                return projectSprints.length > 0
                    ? projectSprints[0]
                    : null;
            });

            /*
             * Initially show tasks after selecting sprint.
             * We calculate this again below whenever sprint changes.
             */
            setTasks(allTasks);

        } catch (error) {
            console.error(error);
            message.error("Unable to load project board.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [projectId]);

    /* ---------------- FILTER TASKS FOR SELECTED SPRINT ---------------- */

    const sprintTasks = useMemo(() => {
        if (!sprint) return [];

        return tasks.filter(
            (task) =>
                String(task.sprint?.id) === String(sprint.id)
        );
    }, [tasks, sprint]);

    const filteredTasks = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) {
            return sprintTasks;
        }

        return sprintTasks.filter((task) => {
            return (
                task.title?.toLowerCase().includes(value) ||
                task.description?.toLowerCase().includes(value) ||
                task.priority?.toLowerCase().includes(value) ||
                task.assignedTo?.username
                    ?.toLowerCase()
                    .includes(value) ||
                task.assignedTo?.fullName
                    ?.toLowerCase()
                    .includes(value)
            );
        });
    }, [sprintTasks, search]);

    /* ---------------- GROUP TASKS ---------------- */

    const groupedTasks = useMemo(() => {
        const groups = {};

        STATUS_COLUMNS.forEach((column) => {
            groups[column.key] = [];
        });

        filteredTasks.forEach((task) => {
            if (groups[task.status]) {
                groups[task.status].push(task);
            }
        });

        return groups;
    }, [filteredTasks]);

    /* ---------------- SPRINT SELECTION ---------------- */

    const selectSprint = (selectedId) => {
        const selected = sprints.find(
            (item) => String(item.id) === String(selectedId)
        );

        if (selected) {
            setSprint(selected);
            setSearch("");
        }
    };

    /* ---------------- CREATE SPRINT ---------------- */

    const openCreateSprint = () => {
        setEditingSprint(false);

        sprintForm.resetFields();

        sprintForm.setFieldsValue({
            startDate: dayjs(),
            endDate: dayjs().add(14, "day")
        });

        setSprintModalOpen(true);
    };

    /* ---------------- EDIT SPRINT ---------------- */

    const openSprintEdit = () => {
        if (!sprint) return;

        setEditingSprint(true);

        sprintForm.setFieldsValue({
            name: sprint.name,
            startDate: sprint.startDate
                ? dayjs(sprint.startDate)
                : null,
            endDate: sprint.endDate
                ? dayjs(sprint.endDate)
                : null
        });

        setSprintModalOpen(true);
    };

    /* ---------------- SAVE SPRINT ---------------- */

    const handleSprintSubmit = async (values) => {
        try {
            const payload = {
                name: values.name,
                startDate: values.startDate.format("YYYY-MM-DD"),
                endDate: values.endDate.format("YYYY-MM-DD"),
                project: {
                    id: Number(projectId)
                }
            };

            if (editingSprint && sprint) {
                await api.put(`/sprints/${sprint.id}`, payload);
                message.success("Sprint updated successfully.");
            } else {
                await api.post("/sprints", payload);
                message.success("Sprint created successfully.");
            }

            setSprintModalOpen(false);
            sprintForm.resetFields();

            await loadData();

        } catch (error) {
            console.error(error);
            message.error("Unable to save sprint.");
        }
    };

    /* ---------------- DELETE SPRINT ---------------- */

    const handleSprintDelete = async () => {
        if (!sprint) return;

        try {
            await api.delete(`/sprints/${sprint.id}`);

            message.success("Sprint deleted successfully.");

            setSprint(null);

            await loadData();

        } catch (error) {
            console.error(error);
            message.error("Unable to delete sprint.");
        }
    };

    /* ---------------- CREATE TASK ---------------- */

    const openCreateTask = () => {
        if (!sprint) {
            message.warning("Create a sprint first.");
            return;
        }

        setEditingTask(null);

        taskForm.resetFields();

        taskForm.setFieldsValue({
            status: "TODO",
            priority: "MEDIUM"
        });

        setTaskModalOpen(true);
    };

    /* ---------------- EDIT TASK ---------------- */

    const openEditTask = (task) => {
        setEditingTask(task);

        taskForm.setFieldsValue({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate
                ? dayjs(task.dueDate)
                : null,
            assignedTo: task.assignedTo?.id
        });

        setTaskModalOpen(true);
    };

    /* ---------------- SAVE TASK ---------------- */

    const handleTaskSubmit = async (values) => {
        if (!sprint) return;

        try {
            setTaskLoading(true);

            const payload = {
                title: values.title,
                description: values.description || "",
                status: values.status,
                priority: values.priority,
                dueDate: values.dueDate.format("YYYY-MM-DD"),

                sprint: {
                    id: Number(sprint.id)
                },

                assignedTo: {
                    id: values.assignedTo
                }
            };

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask.id}`,
                    payload
                );

                message.success("Task updated successfully.");
            } else {
                await api.post("/tasks", payload);

                message.success("Task created successfully.");
            }

            setTaskModalOpen(false);
            setEditingTask(null);
            taskForm.resetFields();

            await loadData();

        } catch (error) {
            console.error(error);

            if (error.response?.status === 403) {
                message.error(
                    "Only an administrator can modify tasks."
                );
            } else {
                message.error("Unable to save task.");
            }
        } finally {
            setTaskLoading(false);
        }
    };

    /* ---------------- DELETE TASK ---------------- */

    const handleTaskDelete = async (taskId) => {
        try {
            await api.delete(`/tasks/${taskId}`);

            message.success("Task deleted successfully.");

            await loadData();

        } catch (error) {
            console.error(error);

            if (error.response?.status === 403) {
                message.error(
                    "Only an administrator can delete tasks."
                );
            } else {
                message.error("Unable to delete task.");
            }
        }
    };

    /* ---------------- LOADING ---------------- */

    if (loading) {
        return (
            <div className="board-loading">
                <Spin size="large" />
                <span>Loading project board...</span>
            </div>
        );
    }

    /* ---------------- PROJECT NOT FOUND ---------------- */

    if (!project) {
        return (
            <div className="board-empty">
                <h2>Project not found</h2>

                <Button
                    onClick={() => navigate("/projects")}
                >
                    Back to Projects
                </Button>
            </div>
        );
    }

    const completedCount = sprintTasks.filter(
        (task) => task.status === "DONE"
    ).length;

    const progress =
        sprintTasks.length > 0
            ? Math.round(
                (completedCount / sprintTasks.length) * 100
            )
            : 0;

    return (
        <div className="sprint-board-page">

            {/* HEADER */}

            <section className="board-header">

                <div className="board-heading">

                    <button
                        className="board-back"
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        <ArrowLeftOutlined />
                    </button>

                    <div>

                        <div className="board-eyebrow">
                            {project.name}
                        </div>

                        <h1>
                            {sprint
                                ? sprint.name
                                : "Sprint Board"}
                        </h1>

                        {sprint && (
                            <div className="board-dates">
                                <CalendarOutlined />

                                {formatDate(
                                    sprint.startDate
                                )}

                                <span>—</span>

                                {formatDate(
                                    sprint.endDate
                                )}
                            </div>
                        )}

                    </div>

                </div>

                <div className="board-actions">

                    {sprint && (
                        <>
                            <Button
                                className="board-secondary-button"
                                icon={<EditOutlined />}
                                onClick={openSprintEdit}
                            >
                                Edit Sprint
                            </Button>

                            <Popconfirm
                                title="Delete this sprint?"
                                description="This action cannot be undone."
                                okText="Delete"
                                cancelText="Cancel"
                                onConfirm={handleSprintDelete}
                            >
                                <Button
                                    className="board-delete-button"
                                    icon={<DeleteOutlined />}
                                >
                                    Delete
                                </Button>
                            </Popconfirm>
                        </>
                    )}

                    <Button
                        className="board-primary-button"
                        icon={<PlusOutlined />}
                        onClick={
                            sprint
                                ? openCreateTask
                                : openCreateSprint
                        }
                    >
                        {sprint
                            ? "Add Task"
                            : "Create Sprint"}
                    </Button>

                </div>

            </section>

            {/* SPRINT SELECTOR */}

            <section className="sprint-selector">

                <div className="sprint-selector-left">

                    <span className="selector-label">
                        SPRINT
                    </span>

                    {sprints.length > 0 ? (
                        <Select
                            value={sprint?.id}
                            onChange={selectSprint}
                            className="sprint-select"
                            options={sprints.map(
                                (item) => ({
                                    value: item.id,
                                    label: item.name
                                })
                            )}
                        />
                    ) : (
                        <span className="no-sprints">
                            No sprints created yet
                        </span>
                    )}

                </div>

                <button
                    className="new-sprint-button"
                    onClick={openCreateSprint}
                >
                    <PlusOutlined />
                    New Sprint
                </button>

            </section>

            {!sprint ? (

                <section className="no-sprint-state">

                    <div className="no-sprint-icon">
                        <CalendarOutlined />
                    </div>

                    <h2>No sprint for this project</h2>

                    <p>
                        Create your first sprint to start
                        organising project work.
                    </p>

                    <Button
                        className="board-primary-button"
                        icon={<PlusOutlined />}
                        onClick={openCreateSprint}
                    >
                        Create First Sprint
                    </Button>

                </section>

            ) : (

                <>

                    {/* SUMMARY */}

                    <section className="board-summary">

                        <div className="summary-main">

                            <span>
                                SPRINT PROGRESS
                            </span>

                            <div className="progress-row">

                                <strong>
                                    {progress}%
                                </strong>

                                <div className="progress-track">

                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: `${progress}%`
                                        }}
                                    />

                                </div>

                            </div>

                        </div>

                        <div className="summary-stat">
                            <span>Total tasks</span>
                            <strong>
                                {sprintTasks.length}
                            </strong>
                        </div>

                        <div className="summary-stat">
                            <span>Completed</span>
                            <strong>
                                {completedCount}
                            </strong>
                        </div>

                        <div className="summary-stat">
                            <span>Remaining</span>
                            <strong>
                                {sprintTasks.length -
                                    completedCount}
                            </strong>
                        </div>

                    </section>

                    {/* TOOLBAR */}

                    <section className="board-toolbar">

                        <div>
                            <h2>Work board</h2>

                            <p>
                                Organise the work and keep
                                the sprint moving.
                            </p>
                        </div>

                        <div className="board-search">

                            <SearchOutlined />

                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(
                                        event.target.value
                                    )
                                }
                            />

                        </div>

                    </section>

                    {/* KANBAN */}

                    <section className="kanban-board">

                        {STATUS_COLUMNS.map(
                            (column) => {

                                const columnTasks =
                                    groupedTasks[
                                        column.key
                                    ] || [];

                                return (
                                    <div
                                        className="kanban-column"
                                        key={column.key}
                                    >

                                        <div className="column-header">

                                            <div>

                                                <h3>
                                                    {
                                                        column.title
                                                    }
                                                </h3>

                                                <span>
                                                    {
                                                        column.description
                                                    }
                                                </span>

                                            </div>

                                            <div className="column-count">
                                                {
                                                    columnTasks.length
                                                }
                                            </div>

                                        </div>

                                        <div className="column-tasks">

                                            {columnTasks.length ===
                                            0 ? (
                                                <div className="empty-column">
                                                    <span>
                                                        No tasks here
                                                    </span>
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

                                                            <div className="task-top">

                                                                <span
                                                                    className={`priority-dot ${getPriorityClass(
                                                                        task.priority
                                                                    )}`}
                                                                />

                                                                <span
                                                                    className={`priority-label ${getPriorityClass(
                                                                        task.priority
                                                                    )}`}
                                                                >
                                                                    {
                                                                        task.priority
                                                                    }
                                                                </span>

                                                                <div className="task-card-actions">

                                                                    <button
                                                                        type="button"
                                                                        onClick={(
                                                                            event
                                                                        ) => {
                                                                            event.stopPropagation();
                                                                            openEditTask(
                                                                                task
                                                                            );
                                                                        }}
                                                                    >
                                                                        <EditOutlined />
                                                                    </button>

                                                                    <Popconfirm
                                                                        title="Delete this task?"
                                                                        okText="Delete"
                                                                        cancelText="Cancel"
                                                                        onConfirm={() =>
                                                                            handleTaskDelete(
                                                                                task.id
                                                                            )
                                                                        }
                                                                    >
                                                                        <button
                                                                            type="button"
                                                                            onClick={(
                                                                                event
                                                                            ) =>
                                                                                event.stopPropagation()
                                                                            }
                                                                        >
                                                                            <DeleteOutlined />
                                                                        </button>
                                                                    </Popconfirm>

                                                                </div>

                                                            </div>

                                                            <h4>
                                                                {
                                                                    task.title
                                                                }
                                                            </h4>

                                                            {task.description && (
                                                                <p className="task-description">
                                                                    {
                                                                        task.description
                                                                    }
                                                                </p>
                                                            )}

                                                            <div className="task-footer">

                                                                <span className="task-assignee">

                                                                    <UserOutlined />

                                                                    {
                                                                        task
                                                                            .assignedTo
                                                                            ?.fullName ||
                                                                            task
                                                                                .assignedTo
                                                                                ?.username ||
                                                                            "Unassigned"
                                                                    }

                                                                </span>

                                                                <span className="task-due">
                                                                    {
                                                                        formatDate(
                                                                            task.dueDate
                                                                        )
                                                                    }
                                                                </span>

                                                            </div>

                                                        </article>

                                                    )
                                                )
                                            )}

                                        </div>

                                        {column.key ===
                                            "TODO" && (
                                            <button
                                                className="column-add"
                                                onClick={
                                                    openCreateTask
                                                }
                                            >
                                                <PlusOutlined />
                                                Add task
                                            </button>
                                        )}

                                    </div>
                                );
                            }
                        )}

                    </section>

                </>
            )}

            {/* SPRINT MODAL */}

            <Modal
                title={
                    editingSprint
                        ? "Edit Sprint"
                        : "Create Sprint"
                }
                open={sprintModalOpen}
                onCancel={() =>
                    setSprintModalOpen(false)
                }
                footer={null}
                centered
            >

                <Form
                    form={sprintForm}
                    layout="vertical"
                    onFinish={handleSprintSubmit}
                    className="board-form"
                >

                    <Form.Item
                        label="Sprint name"
                        name="name"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter sprint name."
                            }
                        ]}
                    >
                        <Input placeholder="Sprint 01" />
                    </Form.Item>

                    <div className="date-grid">

                        <Form.Item
                            label="Start date"
                            name="startDate"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Select start date."
                                }
                            ]}
                        >
                            <DatePicker
                                format="DD MMM YYYY"
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            label="End date"
                            name="endDate"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Select end date."
                                }
                            ]}
                        >
                            <DatePicker
                                format="DD MMM YYYY"
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>

                    </div>

                    <Button
                        htmlType="submit"
                        type="primary"
                        block
                        className="modal-primary-button"
                    >
                        {editingSprint
                            ? "Save Changes"
                            : "Create Sprint"}
                    </Button>

                </Form>

            </Modal>

            {/* TASK MODAL */}

            <Modal
                title={
                    editingTask
                        ? "Edit Task"
                        : "Create Task"
                }
                open={taskModalOpen}
                onCancel={() => {
                    setTaskModalOpen(false);
                    setEditingTask(null);
                    taskForm.resetFields();
                }}
                footer={null}
                centered
                width={560}
            >

                <Form
                    form={taskForm}
                    layout="vertical"
                    onFinish={handleTaskSubmit}
                    className="board-form"
                >

                    <Form.Item
                        label="Task title"
                        name="title"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter task title."
                            }
                        ]}
                    >
                        <Input placeholder="What needs to be done?" />
                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                    >
                        <TextArea
                            rows={3}
                            placeholder="Add a short description..."
                        />
                    </Form.Item>

                    <div className="form-three-grid">

                        <Form.Item
                            label="Status"
                            name="status"
                        >
                            <Select
                                options={STATUS_COLUMNS.map(
                                    (item) => ({
                                        value: item.key,
                                        label: item.title
                                    })
                                )}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Priority"
                            name="priority"
                        >
                            <Select
                                options={PRIORITIES}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Due date"
                            name="dueDate"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Select due date."
                                }
                            ]}
                        >
                            <DatePicker
                                format="DD MMM YYYY"
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>

                    </div>

                    <Form.Item
                        label="Assign to"
                        name="assignedTo"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Select a team member."
                            }
                        ]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="Choose a member"
                            options={users.map(
                                (user) => ({
                                    value: user.id,
                                    label:
                                        user.fullName ||
                                        user.username ||
                                        user.email
                                })
                            )}
                        />
                    </Form.Item>

                    <Button
                        htmlType="submit"
                        type="primary"
                        block
                        loading={taskLoading}
                        className="modal-primary-button"
                    >
                        {editingTask
                            ? "Save Task"
                            : "Create Task"}
                    </Button>

                </Form>

            </Modal>

        </div>
    );
}