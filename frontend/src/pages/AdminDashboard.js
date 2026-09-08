import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    UserAddOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined,
    ProjectOutlined,
    CheckSquareOutlined,
    SafetyOutlined,
    ArrowLeftOutlined
} from "@ant-design/icons";
import {
    Button,
    Empty,
    Form,
    Input,
    Modal,
    Select,
    Spin,
    Table,
    Tag,
    message
} from "antd";

import api from "../services/api";
import "../styles/AdminDashboard.css";

const ROLE_OPTIONS = [
    { value: "ROLE_ADMIN", label: "Admin" },
    { value: "ROLE_MANAGER", label: "Manager" },
    { value: "ROLE_MEMBER", label: "Member" }
];

function getRoleLabel(role) {
    const value = Array.isArray(role) ? role[0] : role;

    if (!value) return "Member";

    return value
        .replace("ROLE_", "")
        .toLowerCase()
        .replace(/^./, (letter) => letter.toUpperCase());
}

function getRoleValue(role) {
    if (Array.isArray(role)) {
        return role[0] || "ROLE_MEMBER";
    }

    return role || "ROLE_MEMBER";
}

function getUserName(user) {
    return (
        user.fullName ||
        user.username ||
        user.email ||
        "Unnamed User"
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [searchText, setSearchText] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form] = Form.useForm();

    const loadAdminData = async (showMessage = false) => {
        try {
            if (showMessage) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const [
                usersResponse,
                projectsResponse,
                sprintsResponse,
                tasksResponse
            ] = await Promise.all([
                api.get("/users"),
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks")
            ]);

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );

            if (showMessage) {
                message.success("Admin data refreshed");
            }
        } catch (error) {
            console.error("Admin dashboard loading error:", error);

            const status = error?.response?.status;

            if (status === 403) {
                message.error(
                    "You do not have permission to access admin data."
                );
            } else {
                message.error(
                    error?.response?.data?.message ||
                    "Unable to load admin data."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadAdminData();
    }, []);

    const statistics = useMemo(() => {
        let adminCount = 0;
        let managerCount = 0;
        let memberCount = 0;

        users.forEach((user) => {
            const role = getRoleValue(user.role);

            if (role === "ROLE_ADMIN") {
                adminCount += 1;
            } else if (role === "ROLE_MANAGER") {
                managerCount += 1;
            } else {
                memberCount += 1;
            }
        });

        const completedTasks = tasks.filter(
            (task) => task.status === "DONE"
        ).length;

        return {
            users: users.length,
            admins: adminCount,
            managers: managerCount,
            members: memberCount,
            projects: projects.length,
            sprints: sprints.length,
            tasks: tasks.length,
            completedTasks
        };
    }, [users, projects, sprints, tasks]);

    const filteredUsers = useMemo(() => {
        const search = searchText.trim().toLowerCase();

        return users.filter((user) => {
            const role = getRoleValue(user.role);

            const matchesRole =
                roleFilter === "ALL" || role === roleFilter;

            const matchesSearch =
                !search ||
                String(user.fullName || "")
                    .toLowerCase()
                    .includes(search) ||
                String(user.username || "")
                    .toLowerCase()
                    .includes(search) ||
                String(user.email || "")
                    .toLowerCase()
                    .includes(search);

            return matchesRole && matchesSearch;
        });
    }, [users, searchText, roleFilter]);

    const openAddModal = () => {
        setEditingUser(null);

        form.resetFields();

        form.setFieldsValue({
            role: "ROLE_MEMBER"
        });

        setModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);

        form.setFieldsValue({
            username: user.username || "",
            fullName: user.fullName || "",
            email: user.email || "",
            role: getRoleValue(user.role)
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingUser(null);
        form.resetFields();
    };

    const handleSaveUser = async (values) => {
        try {
            setSaving(true);

            const payload = {
                username: values.username,
                fullName: values.fullName,
                email: values.email,
                role: values.role
            };

            if (!editingUser) {
                payload.password = values.password;
                await api.post("/users", payload);
                message.success("User created successfully");
            } else {
                /*
                 * Keep the existing password unless a new one
                 * is explicitly entered.
                 */
                if (values.password) {
                    payload.password = values.password;
                }

                await api.put(`/users/${editingUser.id}`, payload);
                message.success("User updated successfully");
            }

            setModalOpen(false);
            setEditingUser(null);
            form.resetFields();

            await loadAdminData();
        } catch (error) {
            console.error("User save error:", error);

            if (error?.response?.status === 403) {
                message.error(
                    "Only an administrator can modify users."
                );
            } else {
                message.error(
                    error?.response?.data?.message ||
                    "Unable to save user."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUser = (user) => {
        Modal.confirm({
            title: "Remove this user?",
            content: `This will permanently remove ${getUserName(user)} from the system.`,
            okText: "Remove",
            cancelText: "Cancel",
            okButtonProps: {
                danger: true
            },
            onOk: async () => {
                try {
                    await api.delete(`/users/${user.id}`);

                    message.success("User removed successfully");

                    await loadAdminData();
                } catch (error) {
                    console.error("User deletion error:", error);

                    if (error?.response?.status === 403) {
                        message.error(
                            "Only an administrator can remove users."
                        );
                    } else {
                        message.error(
                            error?.response?.data?.message ||
                            "Unable to remove user."
                        );
                    }
                }
            }
        });
    };

    const columns = [
        {
            title: "User",
            key: "user",
            render: (_, user) => (
                <div className="admin-user-cell">
                    <div className="admin-avatar">
                        {getUserName(user).charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{getUserName(user)}</strong>

                        <span>
                            @{user.username || "user"}
                        </span>
                    </div>
                </div>
            )
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
            render: (email) => (
                <span className="admin-email">
                    {email || "—"}
                </span>
            )
        },
        {
            title: "Role",
            key: "role",
            render: (_, user) => {
                const role = getRoleValue(user.role);

                return (
                    <Tag className={`role-tag ${role.toLowerCase()}`}>
                        {getRoleLabel(role)}
                    </Tag>
                );
            }
        },
        {
            title: "Actions",
            key: "actions",
            width: 150,
            render: (_, user) => (
                <div className="admin-actions">
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(user)}
                    >
                        Edit
                    </Button>

                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteUser(user)}
                    />
                </div>
            )
        }
    ];

    return (
        <div className="admin-page">
            <section className="admin-header">
                <div>
                    <button
                        className="admin-back"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeftOutlined />
                        Dashboard
                    </button>

                    <div className="admin-heading-row">
                        <div className="admin-heading-icon">
                            <SafetyOutlined />
                        </div>

                        <div>
                            <h1>Administration</h1>
                            <p>
                                Manage workspace users and monitor system activity.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="admin-header-actions">
                    <Button
                        icon={<ReloadOutlined />}
                        loading={refreshing}
                        onClick={() => loadAdminData(true)}
                    >
                        Refresh
                    </Button>

                    <Button
                        type="primary"
                        icon={<UserAddOutlined />}
                        onClick={openAddModal}
                    >
                        Add User
                    </Button>
                </div>
            </section>

            <section className="admin-stat-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <TeamOutlined />
                    </div>

                    <div>
                        <span>Total Users</span>
                        <strong>{statistics.users}</strong>
                        <small>
                            {statistics.members} members
                        </small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <SafetyOutlined />
                    </div>

                    <div>
                        <span>Administrators</span>
                        <strong>{statistics.admins}</strong>
                        <small>
                            {statistics.managers} managers
                        </small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <ProjectOutlined />
                    </div>

                    <div>
                        <span>Projects</span>
                        <strong>{statistics.projects}</strong>
                        <small>
                            {statistics.sprints} sprints
                        </small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <CheckSquareOutlined />
                    </div>

                    <div>
                        <span>Tasks</span>
                        <strong>{statistics.tasks}</strong>
                        <small>
                            {statistics.completedTasks} completed
                        </small>
                    </div>
                </div>
            </section>

            <section className="admin-panel">
                <div className="admin-panel-header">
                    <div>
                        <h2>Workspace users</h2>
                        <p>
                            Search, filter and manage registered users.
                        </p>
                    </div>

                    <span className="admin-result-count">
                        {filteredUsers.length} users
                    </span>
                </div>

                <div className="admin-filters">
                    <Input
                        value={searchText}
                        onChange={(event) =>
                            setSearchText(event.target.value)
                        }
                        placeholder="Search by name, username or email"
                        allowClear
                    />

                    <Select
                        value={roleFilter}
                        onChange={setRoleFilter}
                        options={[
                            {
                                value: "ALL",
                                label: "All roles"
                            },
                            ...ROLE_OPTIONS
                        ]}
                    />
                </div>

                {loading ? (
                    <div className="admin-loading">
                        <Spin size="large" />
                        <span>Loading administration data...</span>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="admin-empty">
                        <Empty
                            description={
                                users.length === 0
                                    ? "No users found"
                                    : "No users match your filters"
                            }
                        />
                    </div>
                ) : (
                    <Table
                        rowKey={(user) => user.id}
                        columns={columns}
                        dataSource={filteredUsers}
                        pagination={{
                            pageSize: 7,
                            showSizeChanger: false
                        }}
                    />
                )}
            </section>

            <Modal
                title={
                    editingUser
                        ? "Edit User"
                        : "Add New User"
                }
                open={modalOpen}
                onCancel={closeModal}
                footer={null}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSaveUser}
                >
                    <Form.Item
                        label="Full name"
                        name="fullName"
                        rules={[
                            {
                                required: true,
                                message: "Please enter the full name"
                            }
                        ]}
                    >
                        <Input placeholder="Enter full name" />
                    </Form.Item>

                    <Form.Item
                        label="Username"
                        name="username"
                        rules={[
                            {
                                required: true,
                                message: "Please enter a username"
                            }
                        ]}
                    >
                        <Input placeholder="Enter username" />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            {
                                required: true,
                                message: "Please enter an email"
                            },
                            {
                                type: "email",
                                message: "Please enter a valid email"
                            }
                        ]}
                    >
                        <Input placeholder="Enter email address" />
                    </Form.Item>

                    <Form.Item
                        label={
                            editingUser
                                ? "New password (optional)"
                                : "Password"
                        }
                        name="password"
                        rules={
                            editingUser
                                ? []
                                : [
                                    {
                                        required: true,
                                        message: "Please enter a password"
                                    },
                                    {
                                        min: 6,
                                        message:
                                            "Password must contain at least 6 characters"
                                    }
                                ]
                        }
                    >
                        <Input.Password
                            placeholder={
                                editingUser
                                    ? "Leave blank to keep current password"
                                    : "Enter password"
                            }
                        />
                    </Form.Item>

                    <Form.Item
                        label="Role"
                        name="role"
                        rules={[
                            {
                                required: true,
                                message: "Please select a role"
                            }
                        ]}
                    >
                        <Select options={ROLE_OPTIONS} />
                    </Form.Item>

                    <div className="admin-modal-actions">
                        <Button onClick={closeModal}>
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                        >
                            {editingUser
                                ? "Save Changes"
                                : "Create User"}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
}