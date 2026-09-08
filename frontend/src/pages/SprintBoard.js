import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Alert,
    Button,
    DatePicker,
    Form,
    Input,
    Modal,
    Select,
    Spin,
    Tag,
    message
} from "antd";
import {
    ArrowLeftOutlined,
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    SearchOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/SprintBoard.css";

const { TextArea } = Input;

const STATUS_COLUMNS = [
    {
        key: "TODO",
        title: "To Do"
    },
    {
        key: "IN_PROGRESS",
        title: "In Progress"
    },
    {
        key: "REVIEW",
        title: "Review"
    },
    {
        key: "DONE",
        title: "Done"
    }
];

const PRIORITIES = [
    {
        value: "LOW",
        label: "Low"
    },
    {
        value: "MEDIUM",
        label: "Medium"
    },
    {
        value: "HIGH",
        label: "High"
    }
];

export default function SprintBoard() {
    const { id: projectId } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [sprints, setSprints] = useState([]);
    const [sprint, setSprint] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [searchText, setSearchText] = useState("");

    const [sprintModalOpen, setSprintModalOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);

    const [editingSprint, setEditingSprint] = useState(null);
    const [editingTask, setEditingTask] = useState(null);

    const [sprintForm] = Form.useForm();
    const [taskForm] = Form.useForm();

    /*
     * Load project, sprints, tasks and users.
     *
     * useCallback is used so loadData can safely be included
     * in useEffect dependencies without causing repeated requests.
     */
    const loadData = useCallback(async () => {
        setLoading(true);

        try {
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

            const allUsers = Array.isArray(usersResponse.data)
                ? usersResponse.data
                : [];

            setTasks(allTasks);
            setUsers(allUsers);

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
        } catch (error) {
            console.error("Failed to load sprint board:", error);

            if (error.response?.status === 404) {
                message.error("Project not found.");
            } else if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to access this board."
                );
            } else {
                message.error(
                    "Unable to load the sprint board."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    /*
     * Tasks belonging to the selected sprint.
     */
    const sprintTasks = useMemo(() => {
        if (!sprint) {
            return [];
        }

        return tasks.filter(
            (task) =>
                String(task.sprint?.id) ===
                String(sprint.id)
        );
    }, [tasks, sprint]);

    /*
     * Search tasks.
     */
    const filteredTasks = useMemo(() => {
        const value = searchText.trim().toLowerCase();

        if (!value) {
            return sprintTasks;
        }

        return sprintTasks.filter((task) => {
            const title = task.title?.toLowerCase() || "";
            const description =
                task.description?.toLowerCase() || "";

            return (
                title.includes(value) ||
                description.includes(value)
            );
        });
    }, [sprintTasks, searchText]);

    /*
     * Board progress.
     */
    const progress = useMemo(() => {
        if (sprintTasks.length === 0) {
            return 0;
        }

        const completed = sprintTasks.filter(
            (task) => task.status === "DONE"
        ).length;

        return Math.round(
            (completed / sprintTasks.length) * 100
        );
    }, [sprintTasks]);

    const completedCount = sprintTasks.filter(
        (task) => task.status === "DONE"
    ).length;

    /*
     * Open sprint creation/edit modal.
     */
    const openSprintModal = (selectedSprint = null) => {
        setEditingSprint(selectedSprint);

        if (selectedSprint) {
            sprintForm.setFieldsValue({
                name: selectedSprint.name,
                startDate: selectedSprint.startDate
                    ? dayjs(selectedSprint.startDate)
                    : null,
                endDate: selectedSprint.endDate
                    ? dayjs(selectedSprint.endDate)
                    : null
            });
        } else {
            sprintForm.resetFields();
        }

        setSprintModalOpen(true);
    };

    /*
     * Save sprint.
     */
    const handleSprintSubmit = async (values) => {
        setSaving(true);

        try {
            const payload = {
                name: values.name,
                startDate:
                    values.startDate.format("YYYY-MM-DD"),
                endDate:
                    values.endDate.format("YYYY-MM-DD"),
                project: {
                    id: Number(projectId)
                }
            };

            if (editingSprint) {
                await api.put(
                    `/sprints/${editingSprint.id}`,
                    payload
                );

                message.success("Sprint updated successfully.");
            } else {
                await api.post("/sprints", payload);

                message.success("Sprint created successfully.");
            }

            setSprintModalOpen(false);
            setEditingSprint(null);
            sprintForm.resetFields();

            await loadData();
        } catch (error) {
            console.error("Sprint save error:", error);

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to modify sprints."
                );
            } else {
                message.error(
                    "Unable to save the sprint."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    /*
     * Delete sprint.
     */
    const handleDeleteSprint = (selectedSprint) => {
        Modal.confirm({
            title: "Delete this sprint?",
            content:
                "This action cannot be undone. Make sure the sprint does not contain important tasks.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",
            async onOk() {
                try {
                    await api.delete(
                        `/sprints/${selectedSprint.id}`
                    );

                    message.success(
                        "Sprint deleted successfully."
                    );

                    await loadData();
                } catch (error) {
                    console.error(
                        "Sprint delete error:",
                        error
                    );

                    if (error.response?.status === 403) {
                        message.error(
                            "You do not have permission to delete sprints."
                        );
                    } else {
                        message.error(
                            "Unable to delete the sprint."
                        );
                    }
                }
            }
        });
    };

    /*
     * Open task creation/edit modal.
     */
    const openTaskModal = (selectedTask = null) => {
        if (!sprint) {
            message.warning(
                "Create or select a sprint first."
            );
            return;
        }

        setEditingTask(selectedTask);

        if (selectedTask) {
            taskForm.setFieldsValue({
                title: selectedTask.title,
                description:
                    selectedTask.description || "",
                status: selectedTask.status,
                priority: selectedTask.priority,
                dueDate: selectedTask.dueDate
                    ? dayjs(selectedTask.dueDate)
                    : null,
                assignedTo: selectedTask.assignedTo?.id
                    ? Number(selectedTask.assignedTo.id)
                    : undefined
            });
        } else {
            taskForm.resetFields();

            taskForm.setFieldsValue({
                status: "TODO",
                priority: "MEDIUM"
            });
        }

        setTaskModalOpen(true);
    };

    /*
     * Save task.
     */
    const handleTaskSubmit = async (values) => {
        if (!sprint) {
            message.warning(
                "Please select a sprint first."
            );
            return;
        }

        setSaving(true);

        try {
            const payload = {
                title: values.title,
                description: values.description || "",
                status: values.status,
                priority: values.priority,
                dueDate:
                    values.dueDate.format("YYYY-MM-DD"),
                sprint: {
                    id: Number(sprint.id)
                },
                assignedTo: {
                    id: Number(values.assignedTo)
                }
            };

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask.id}`,
                    payload
                );

                message.success(
                    "Task updated successfully."
                );
            } else {
                await api.post("/tasks", payload);

                message.success(
                    "Task created successfully."
                );
            }

            setTaskModalOpen(false);
            setEditingTask(null);
            taskForm.resetFields();

            await loadData();
        } catch (error) {
            console.error("Task save error:", error);

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to modify tasks."
                );
            } else {
                message.error(
                    "Unable to save the task."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    /*
     * Delete task.
     */
    const handleDeleteTask = (task) => {
        Modal.confirm({
            title: "Delete this task?",
            content:
                "The task will be permanently removed.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",
            async onOk() {
                try {
                    await api.delete(`/tasks/${task.id}`);

                    message.success(
                        "Task deleted successfully."
                    );

                    await loadData();
                } catch (error) {
                    console.error(
                        "Task delete error:",
                        error
                    );

                    if (error.response?.status === 403) {
                        message.error(
                            "You do not have permission to delete tasks."
                        );
                    } else {
                        message.error(
                            "Unable to delete the task."
                        );
                    }
                }
            }
        });
    };

    /*
     * Open task details page.
     */
    const openTaskDetails = (task) => {
        navigate(`/task/${task.id}`);
    };

    /*
     * Display user name.
     */
    const getUserName = (user) => {
        if (!user) {
            return "Unassigned";
        }

        return (
            user.fullName ||
            user.username ||
            user.name ||
            user.email ||
            "User"
        );
    };

    /*
     * Priority tag.
     */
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

    /*
     * Task card.
     */
    const renderTask = (task) => {
        const assignedUser = task.assignedTo;

        return (
            <div
                className="sprint-task-card"
                key={task.id}
                onClick={() => openTaskDetails(task)}
            >
                <div className="task-card-top">
                    <Tag
                        className={`task-priority ${getPriorityClass(
                            task.priority
                        )}`}
                    >
                        {task.priority || "MEDIUM"}
                    </Tag>

                    <div
                        className="task-actions"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <Button
                            type="text"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() =>
                                openTaskModal(task)
                            }
                        />

                        <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() =>
                                handleDeleteTask(task)
                            }
                        />
                    </div>
                </div>

                <h3>{task.title}</h3>

                {task.description && (
                    <p className="task-description">
                        {task.description}
                    </p>
                )}

                <div className="task-card-bottom">
                    <div className="task-assignee">
                        <span className="assignee-avatar">
                            {getUserName(
                                assignedUser
                            )
                                .charAt(0)
                                .toUpperCase()}
                        </span>

                        <span>
                            {getUserName(
                                assignedUser
                            )}
                        </span>
                    </div>

                    {task.dueDate && (
                        <span className="task-due-date">
                            {dayjs(task.dueDate).format(
                                "DD MMM"
                            )}
                        </span>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="sprint-loading">
                <Spin size="large" />
                <p>Loading sprint board...</p>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="sprint-not-found">
                <Alert
                    type="error"
                    message="Project not found"
                    description="The requested project could not be loaded."
                    showIcon
                />

                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate("/projects")}
                >
                    Back to Projects
                </Button>
            </div>
        );
    }

    return (
        <div className="sprint-board-page">
            {/* Header */}
            <div className="sprint-board-header">
                <div className="sprint-header-left">
                    <Button
                        className="back-button"
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={() =>
                            navigate("/projects")
                        }
                    >
                        Projects
                    </Button>

                    <div className="project-heading">
                        <span className="heading-eyebrow">
                            PROJECT BOARD
                        </span>

                        <h1>{project.name}</h1>

                        {project.description && (
                            <p>
                                {project.description}
                            </p>
                        )}
                    </div>
                </div>

                <div className="sprint-header-actions">
                    <Button
                        icon={<EditOutlined />}
                        disabled={!sprint}
                        onClick={() =>
                            openSprintModal(sprint)
                        }
                    >
                        Edit Sprint
                    </Button>

                    <Button
                        danger
                        icon={<DeleteOutlined />}
                        disabled={!sprint}
                        onClick={() =>
                            handleDeleteSprint(sprint)
                        }
                    >
                        Delete Sprint
                    </Button>

                    <Button
                        className="primary-rose-button"
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() =>
                            openTaskModal()
                        }
                        disabled={!sprint}
                    >
                        Add Task
                    </Button>
                </div>
            </div>

            {/* Sprint selector */}
            <div className="sprint-control-panel">
                <div className="sprint-selector-area">
                    <span className="control-label">
                        CURRENT SPRINT
                    </span>

                    {sprints.length > 0 ? (
                        <Select
                            className="sprint-select"
                            value={sprint?.id}
                            onChange={(value) => {
                                const selected =
                                    sprints.find(
                                        (item) =>
                                            String(
                                                item.id
                                            ) ===
                                            String(value)
                                    );

                                setSprint(
                                    selected || null
                                );
                            }}
                            options={sprints.map(
                                (item) => ({
                                    value: item.id,
                                    label: item.name
                                })
                            )}
                        />
                    ) : (
                        <span className="no-sprint-label">
                            No sprint created
                        </span>
                    )}

                    <Button
                        className="new-sprint-button"
                        icon={<PlusOutlined />}
                        onClick={() =>
                            openSprintModal()
                        }
                    >
                        New Sprint
                    </Button>
                </div>

                {sprint && (
                    <div className="sprint-dates">
                        <span>
                            {dayjs(
                                sprint.startDate
                            ).format("DD MMM YYYY")}
                        </span>

                        <span className="date-separator">
                            →
                        </span>

                        <span>
                            {dayjs(
                                sprint.endDate
                            ).format("DD MMM YYYY")}
                        </span>
                    </div>
                )}
            </div>

            {/* No sprint */}
            {!sprint ? (
                <div className="no-sprint-state">
                    <div className="no-sprint-icon">
                        +
                    </div>

                    <h2>Start your first sprint</h2>

                    <p>
                        Create a sprint for{" "}
                        <strong>
                            {project.name}
                        </strong>{" "}
                        to begin planning and tracking
                        your team's work.
                    </p>

                    <Button
                        type="primary"
                        className="primary-rose-button"
                        icon={<PlusOutlined />}
                        onClick={() =>
                            openSprintModal()
                        }
                    >
                        Create First Sprint
                    </Button>
                </div>
            ) : (
                <>
                    {/* Summary */}
                    <div className="sprint-summary">
                        <div className="summary-card">
                            <span>SPRINT</span>
                            <strong>
                                {sprint.name}
                            </strong>
                        </div>

                        <div className="summary-card">
                            <span>TASKS</span>
                            <strong>
                                {sprintTasks.length}
                            </strong>
                        </div>

                        <div className="summary-card">
                            <span>COMPLETED</span>
                            <strong>
                                {completedCount}
                            </strong>
                        </div>

                        <div className="summary-card progress-card">
                            <div className="progress-heading">
                                <span>
                                    PROGRESS
                                </span>
                                <strong>
                                    {progress}%
                                </strong>
                            </div>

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

                    {/* Toolbar */}
                    <div className="board-toolbar">
                        <div>
                            <h2>
                                Sprint workflow
                            </h2>

                            <span>
                                Move from planning
                                to delivery.
                            </span>
                        </div>

                        <Input
                            className="task-search"
                            prefix={
                                <SearchOutlined />
                            }
                            placeholder="Search tasks..."
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(
                                    event.target.value
                                )
                            }
                            allowClear
                        />
                    </div>

                    {/* Kanban board */}
                    <div className="kanban-board">
                        {STATUS_COLUMNS.map(
                            (column) => {
                                const columnTasks =
                                    filteredTasks.filter(
                                        (task) =>
                                            task.status ===
                                            column.key
                                    );

                                return (
                                    <div
                                        className="kanban-column"
                                        key={column.key}
                                    >
                                        <div className="column-header">
                                            <div>
                                                <span className="column-dot" />
                                                <h3>
                                                    {
                                                        column.title
                                                    }
                                                </h3>
                                            </div>

                                            <span className="column-count">
                                                {
                                                    columnTasks.length
                                                }
                                            </span>
                                        </div>

                                        <div className="column-content">
                                            {columnTasks.length >
                                            0 ? (
                                                columnTasks.map(
                                                    (
                                                        task
                                                    ) =>
                                                        renderTask(
                                                            task
                                                        )
                                                )
                                            ) : (
                                                <div className="column-empty">
                                                    <span>
                                                        No tasks
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                </>
            )}

            {/* Sprint modal */}
            <Modal
                title={
                    editingSprint
                        ? "Edit Sprint"
                        : "Create Sprint"
                }
                open={sprintModalOpen}
                onCancel={() => {
                    setSprintModalOpen(false);
                    setEditingSprint(null);
                    sprintForm.resetFields();
                }}
                footer={null}
                destroyOnClose
            >
                <Form
                    form={sprintForm}
                    layout="vertical"
                    onFinish={handleSprintSubmit}
                >
                    <Form.Item
                        name="name"
                        label="Sprint name"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter a sprint name."
                            }
                        ]}
                    >
                        <Input
                            placeholder="e.g. Sprint 01"
                            maxLength={100}
                        />
                    </Form.Item>

                    <div className="date-form-row">
                        <Form.Item
                            name="startDate"
                            label="Start date"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a start date."
                                }
                            ]}
                        >
                            <DatePicker
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="endDate"
                            label="End date"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select an end date."
                                }
                            ]}
                        >
                            <DatePicker
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>
                    </div>

                    <div className="modal-actions">
                        <Button
                            onClick={() =>
                                setSprintModalOpen(
                                    false
                                )
                            }
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                            className="primary-rose-button"
                        >
                            {editingSprint
                                ? "Save Changes"
                                : "Create Sprint"}
                        </Button>
                    </div>
                </Form>
            </Modal>

            {/* Task modal */}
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
                destroyOnClose
                width={620}
            >
                <Form
                    form={taskForm}
                    layout="vertical"
                    onFinish={handleTaskSubmit}
                >
                    <Form.Item
                        name="title"
                        label="Task title"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter a task title."
                            }
                        ]}
                    >
                        <Input
                            placeholder="What needs to be done?"
                            maxLength={150}
                        />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                    >
                        <TextArea
                            rows={4}
                            placeholder="Add a short description..."
                            maxLength={1000}
                        />
                    </Form.Item>

                    <div className="task-form-grid">
                        <Form.Item
                            name="status"
                            label="Status"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a status."
                                }
                            ]}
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
                            name="priority"
                            label="Priority"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a priority."
                                }
                            ]}
                        >
                            <Select
                                options={PRIORITIES}
                            />
                        </Form.Item>
                    </div>

                    <div className="task-form-grid">
                        <Form.Item
                            name="dueDate"
                            label="Due date"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a due date."
                                }
                            ]}
                        >
                            <DatePicker
                                style={{
                                    width: "100%"
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="assignedTo"
                            label="Assign to"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a member."
                                }
                            ]}
                        >
                            <Select
                                showSearch
                                optionFilterProp="label"
                                placeholder="Select member"
                                options={users.map(
                                    (user) => ({
                                        value: user.id,
                                        label: getUserName(
                                            user
                                        )
                                    })
                                )}
                            />
                        </Form.Item>
                    </div>

                    <div className="modal-actions">
                        <Button
                            onClick={() =>
                                setTaskModalOpen(
                                    false
                                )
                            }
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                            className="primary-rose-button"
                        >
                            {editingTask
                                ? "Save Changes"
                                : "Create Task"}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
}