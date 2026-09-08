import React, { useCallback, useEffect, useState } from "react";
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
    CalendarOutlined,
    UserOutlined,
    ProjectOutlined,
    FlagOutlined
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/TaskDetails.css";

const { TextArea } = Input;

const STATUS_OPTIONS = [
    {
        value: "TODO",
        label: "To Do"
    },
    {
        value: "IN_PROGRESS",
        label: "In Progress"
    },
    {
        value: "REVIEW",
        label: "Review"
    },
    {
        value: "DONE",
        label: "Done"
    }
];

const PRIORITY_OPTIONS = [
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

export default function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editModalOpen, setEditModalOpen] = useState(false);

    const [form] = Form.useForm();

    /*
     * Load task details
     */
    const loadTask = useCallback(async () => {
        setLoading(true);

        try {
            const [taskResponse, usersResponse] =
                await Promise.all([
                    api.get(`/tasks/${id}`),
                    api.get("/users")
                ]);

            setTask(taskResponse.data);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );
        } catch (error) {
            console.error(
                "Failed to load task:",
                error
            );

            if (error.response?.status === 404) {
                message.error("Task not found.");
            } else if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to view this task."
                );
            } else {
                message.error(
                    "Unable to load task details."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTask();
    }, [loadTask]);

    /*
     * Open edit modal
     */
    const openEditModal = () => {
        if (!task) {
            return;
        }

        form.setFieldsValue({
            title: task.title,
            description: task.description || "",
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate
                ? dayjs(task.dueDate)
                : null,
            assignedTo: task.assignedTo?.id
                ? Number(task.assignedTo.id)
                : undefined
        });

        setEditModalOpen(true);
    };

    /*
     * Save task
     */
    const handleUpdate = async (values) => {
        if (!task) {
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
                    id: Number(task.sprint?.id)
                },
                assignedTo: {
                    id: Number(values.assignedTo)
                }
            };

            await api.put(`/tasks/${id}`, payload);

            message.success(
                "Task updated successfully."
            );

            setEditModalOpen(false);

            await loadTask();
        } catch (error) {
            console.error(
                "Task update error:",
                error
            );

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to update this task."
                );
            } else {
                message.error(
                    "Unable to update the task."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    /*
     * Delete task
     */
    const handleDelete = () => {
        Modal.confirm({
            title: "Delete this task?",
            content:
                "This task will be permanently removed.",
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",

            async onOk() {
                try {
                    await api.delete(`/tasks/${id}`);

                    message.success(
                        "Task deleted successfully."
                    );

                    navigate(
                        task?.sprint?.project?.id
                            ? `/board/${task.sprint.project.id}`
                            : "/projects"
                    );
                } catch (error) {
                    console.error(
                        "Task delete error:",
                        error
                    );

                    if (
                        error.response?.status === 403
                    ) {
                        message.error(
                            "You do not have permission to delete this task."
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
     * Get user display name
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
     * Status label
     */
    const getStatusLabel = (status) => {
        const item = STATUS_OPTIONS.find(
            (option) => option.value === status
        );

        return item ? item.label : status;
    };

    /*
     * Priority class
     */
    const getPriorityClass = (priority) => {
        switch (priority) {
            case "HIGH":
                return "task-detail-priority-high";

            case "LOW":
                return "task-detail-priority-low";

            default:
                return "task-detail-priority-medium";
        }
    };

    if (loading) {
        return (
            <div className="task-details-loading">
                <Spin size="large" />
                <p>Loading task...</p>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="task-details-not-found">
                <Alert
                    type="error"
                    showIcon
                    message="Task not found"
                    description="The requested task could not be loaded."
                />

                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={() =>
                        navigate("/projects")
                    }
                >
                    Back to Projects
                </Button>
            </div>
        );
    }

    return (
        <div className="task-details-page">

            {/* Top navigation */}
            <div className="task-details-topbar">
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    className="task-back-button"
                    onClick={() => {
                        if (
                            task.sprint?.project?.id
                        ) {
                            navigate(
                                `/board/${task.sprint.project.id}`
                            );
                        } else {
                            navigate("/projects");
                        }
                    }}
                >
                    Back to Board
                </Button>

                <div className="task-detail-actions">
                    <Button
                        icon={<EditOutlined />}
                        onClick={openEditModal}
                    >
                        Edit Task
                    </Button>

                    <Button
                        danger
                        icon={<DeleteOutlined />}
                        onClick={handleDelete}
                    >
                        Delete
                    </Button>
                </div>
            </div>

            {/* Main content */}
            <div className="task-details-layout">

                {/* Main task information */}
                <section className="task-main-card">

                    <div className="task-detail-heading">

                        <div className="task-detail-label">
                            TASK DETAILS
                        </div>

                        <h1>{task.title}</h1>

                        <div className="task-detail-tags">
                            <Tag
                                className={`task-detail-priority ${getPriorityClass(
                                    task.priority
                                )}`}
                            >
                                <FlagOutlined />
                                {task.priority}
                            </Tag>

                            <Tag className="task-detail-status">
                                {getStatusLabel(
                                    task.status
                                )}
                            </Tag>
                        </div>
                    </div>

                    <div className="task-description-section">

                        <h2>Description</h2>

                        {task.description ? (
                            <p>
                                {task.description}
                            </p>
                        ) : (
                            <div className="empty-description">
                                No description has been
                                added for this task.
                            </div>
                        )}
                    </div>

                    {/* Task progress */}
                    <div className="task-status-section">

                        <div className="section-title-row">
                            <h2>Current status</h2>

                            <span>
                                {getStatusLabel(
                                    task.status
                                )}
                            </span>
                        </div>

                        <div className="status-progress">

                            {STATUS_OPTIONS.map(
                                (status, index) => {
                                    const currentIndex =
                                        STATUS_OPTIONS.findIndex(
                                            (item) =>
                                                item.value ===
                                                task.status
                                        );

                                    const active =
                                        index <=
                                        currentIndex;

                                    return (
                                        <React.Fragment
                                            key={
                                                status.value
                                            }
                                        >
                                            <div
                                                className={`status-step ${
                                                    active
                                                        ? "active"
                                                        : ""
                                                }`}
                                            >
                                                <span>
                                                    {index +
                                                        1}
                                                </span>

                                                <label>
                                                    {
                                                        status.label
                                                    }
                                                </label>
                                            </div>

                                            {index <
                                                STATUS_OPTIONS.length -
                                                    1 && (
                                                <div
                                                    className={`status-line ${
                                                        index <
                                                        currentIndex
                                                            ? "active"
                                                            : ""
                                                    }`}
                                                />
                                            )}
                                        </React.Fragment>
                                    );
                                }
                            )}

                        </div>
                    </div>
                </section>

                {/* Side information */}
                <aside className="task-info-card">

                    <div className="task-info-header">
                        <span>WORK ITEM</span>
                        <strong>
                            #{task.id}
                        </strong>
                    </div>

                    <div className="task-info-list">

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <UserOutlined />
                            </div>

                            <div>
                                <span>
                                    ASSIGNED TO
                                </span>

                                <strong>
                                    {getUserName(
                                        task.assignedTo
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <CalendarOutlined />
                            </div>

                            <div>
                                <span>
                                    DUE DATE
                                </span>

                                <strong>
                                    {task.dueDate
                                        ? dayjs(
                                              task.dueDate
                                          ).format(
                                              "DD MMM YYYY"
                                          )
                                        : "No due date"}
                                </strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <ProjectOutlined />
                            </div>

                            <div>
                                <span>
                                    PROJECT
                                </span>

                                <strong>
                                    {task.sprint
                                        ?.project
                                        ?.name ||
                                        "Project"}
                                </strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <FlagOutlined />
                            </div>

                            <div>
                                <span>
                                    SPRINT
                                </span>

                                <strong>
                                    {task.sprint
                                        ?.name ||
                                        "Sprint"}
                                </strong>
                            </div>
                        </div>

                    </div>

                    <div className="task-info-footer">

                        <span>
                            TASK STATUS
                        </span>

                        <div className="detail-status-badge">
                            {getStatusLabel(
                                task.status
                            )}
                        </div>

                    </div>

                </aside>

            </div>

            {/* Edit modal */}
            <Modal
                title="Edit Task"
                open={editModalOpen}
                onCancel={() =>
                    setEditModalOpen(false)
                }
                footer={null}
                destroyOnClose
                width={620}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleUpdate}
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
                            placeholder="Task title"
                            maxLength={150}
                        />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                    >
                        <TextArea
                            rows={4}
                            placeholder="Describe the task..."
                            maxLength={1000}
                        />
                    </Form.Item>

                    <div className="task-edit-grid">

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
                                options={
                                    STATUS_OPTIONS
                                }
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
                                options={
                                    PRIORITY_OPTIONS
                                }
                            />
                        </Form.Item>

                    </div>

                    <div className="task-edit-grid">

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
                            label="Assigned to"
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

                    <div className="task-edit-actions">

                        <Button
                            onClick={() =>
                                setEditModalOpen(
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
                            className="task-save-button"
                        >
                            Save Changes
                        </Button>

                    </div>

                </Form>
            </Modal>

        </div>
    );
}