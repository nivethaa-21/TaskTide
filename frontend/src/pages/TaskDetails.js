import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeftOutlined,
    CalendarOutlined,
    CheckCircleOutlined,
    EditOutlined,
    FlagOutlined,
    UserOutlined
} from "@ant-design/icons";
import {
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
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/TaskDetails.css";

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

function formatStatus(status) {
    if (!status) return "Unknown";

    return status
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPriority(priority) {
    if (!priority) return "Unknown";

    return priority.charAt(0) + priority.slice(1).toLowerCase();
}

export default function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editOpen, setEditOpen] = useState(false);

    const [form] = Form.useForm();

    const loadTask = useCallback(async () => {
        try {
            setLoading(true);

            const [taskResponse, usersResponse] = await Promise.all([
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
            console.error("Task loading error:", error);

            if (error?.response?.status === 404) {
                message.error("Task not found.");
            } else if (error?.response?.status === 403) {
                message.error(
                    "You do not have permission to view this task."
                );
            } else {
                message.error(
                    error?.response?.data?.message ||
                    "Unable to load task."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTask();
    }, [loadTask]);

    const openEditModal = () => {
        if (!task) return;

        form.setFieldsValue({
            title: task.title || "",
            description: task.description || "",
            status: task.status || "TODO",
            priority: task.priority || "MEDIUM",
            dueDate: task.dueDate ? dayjs(task.dueDate) : null,
            assignedTo: task.assignedTo?.id
        });

        setEditOpen(true);
    };

    const handleUpdate = async (values) => {
        try {
            setSaving(true);

            const payload = {
                title: values.title,
                description: values.description || "",
                status: values.status,
                priority: values.priority,
                dueDate: values.dueDate.format("YYYY-MM-DD"),
                sprint: {
                    id: Number(task.sprint?.id)
                },
                assignedTo: {
                    id: Number(values.assignedTo)
                }
            };

            const response = await api.put(`/tasks/${id}`, payload);

            setTask(response.data);

            message.success("Task updated successfully.");

            setEditOpen(false);
        } catch (error) {
            console.error("Task update error:", error);

            if (error?.response?.status === 403) {
                message.error(
                    "Only an administrator can update tasks."
                );
            } else {
                message.error(
                    error?.response?.data?.message ||
                    "Unable to update task."
                );
            }
        } finally {
            setSaving(false);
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
            <div className="task-details-empty">
                <div>
                    <h2>Task not found</h2>

                    <p>
                        The task may have been removed or is unavailable.
                    </p>

                    <Button
                        type="primary"
                        onClick={() => navigate(-1)}
                    >
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    const assignedUser =
        task.assignedTo?.fullName ||
        task.assignedTo?.username ||
        task.assignedTo?.email ||
        "Unassigned";

    return (
        <div className="task-details-page">
            <div className="task-details-top">
                <button
                    className="task-back-button"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeftOutlined />
                    Back
                </button>

                <Button
                    icon={<EditOutlined />}
                    onClick={openEditModal}
                >
                    Edit Task
                </Button>
            </div>

            <section className="task-details-card">
                <div className="task-details-heading">
                    <div className="task-details-title-area">
                        <div className="task-details-check">
                            <CheckCircleOutlined />
                        </div>

                        <div>
                            <span className="task-details-label">
                                TASK #{task.id}
                            </span>

                            <h1>{task.title}</h1>
                        </div>
                    </div>

                    <div className="task-status-area">
                        <Tag
                            className={`task-status ${String(
                                task.status
                            ).toLowerCase()}`}
                        >
                            {formatStatus(task.status)}
                        </Tag>
                    </div>
                </div>

                <div className="task-details-main">
                    <div className="task-description-section">
                        <span className="section-label">
                            DESCRIPTION
                        </span>

                        <div className="task-description">
                            {task.description ? (
                                <p>{task.description}</p>
                            ) : (
                                <p className="empty-description">
                                    No description has been added for this task.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="task-info-grid">
                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <FlagOutlined />
                            </div>

                            <div>
                                <span>Priority</span>

                                <strong
                                    className={`priority-${String(
                                        task.priority
                                    ).toLowerCase()}`}
                                >
                                    {formatPriority(task.priority)}
                                </strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <CalendarOutlined />
                            </div>

                            <div>
                                <span>Due date</span>

                                <strong>
                                    {task.dueDate
                                        ? dayjs(task.dueDate).format(
                                            "DD MMM YYYY"
                                        )
                                        : "Not set"}
                                </strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <UserOutlined />
                            </div>

                            <div>
                                <span>Assigned to</span>

                                <strong>{assignedUser}</strong>
                            </div>
                        </div>

                        <div className="task-info-item">
                            <div className="task-info-icon">
                                <CheckCircleOutlined />
                            </div>

                            <div>
                                <span>Sprint</span>

                                <strong>
                                    {task.sprint?.name || "Not assigned"}
                                </strong>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="task-details-footer-card">
                <div>
                    <span>Current status</span>

                    <strong>
                        {formatStatus(task.status)}
                    </strong>
                </div>

                <div className="task-progress-line">
                    <div
                        className={`task-progress-fill ${String(
                            task.status
                        ).toLowerCase()}`}
                    />
                </div>

                <div>
                    <span>Project</span>

                    <strong>
                        {task.sprint?.project?.name ||
                            "Project workspace"}
                    </strong>
                </div>
            </section>

            <Modal
                title="Edit Task"
                open={editOpen}
                onCancel={() => !saving && setEditOpen(false)}
                footer={null}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleUpdate}
                >
                    <Form.Item
                        label="Task title"
                        name="title"
                        rules={[
                            {
                                required: true,
                                message: "Please enter a task title"
                            }
                        ]}
                    >
                        <Input placeholder="Enter task title" />
                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="Describe the task"
                        />
                    </Form.Item>

                    <div className="task-form-row">
                        <Form.Item
                            label="Status"
                            name="status"
                            className="task-form-half"
                            rules={[
                                {
                                    required: true,
                                    message: "Select status"
                                }
                            ]}
                        >
                            <Select options={STATUS_OPTIONS} />
                        </Form.Item>

                        <Form.Item
                            label="Priority"
                            name="priority"
                            className="task-form-half"
                            rules={[
                                {
                                    required: true,
                                    message: "Select priority"
                                }
                            ]}
                        >
                            <Select options={PRIORITY_OPTIONS} />
                        </Form.Item>
                    </div>

                    <Form.Item
                        label="Due date"
                        name="dueDate"
                        rules={[
                            {
                                required: true,
                                message: "Select a due date"
                            }
                        ]}
                    >
                        <DatePicker
                            style={{ width: "100%" }}
                            format="DD MMM YYYY"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Assigned to"
                        name="assignedTo"
                        rules={[
                            {
                                required: true,
                                message: "Select a user"
                            }
                        ]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="Select team member"
                            options={users.map((user) => ({
                                value: user.id,
                                label:
                                    user.fullName ||
                                    user.username ||
                                    user.email ||
                                    `User ${user.id}`
                            }))}
                        />
                    </Form.Item>

                    <div className="task-modal-actions">
                        <Button
                            onClick={() => setEditOpen(false)}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                        >
                            Save Changes
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
}