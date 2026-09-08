import React, { useEffect, useMemo, useState } from "react";
import {
    Button,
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
    ReloadOutlined,
    SearchOutlined,
    TeamOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/TeamManagement.css";

const ROLE_OPTIONS = [
    {
        value: "ROLE_ADMIN",
        label: "Admin"
    },
    {
        value: "ROLE_MANAGER",
        label: "Manager"
    },
    {
        value: "ROLE_MEMBER",
        label: "Member"
    }
];

export default function TeamManagement() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form] = Form.useForm();

    const loadUsers = async (refresh = false) => {
        if (refresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const response = await api.get("/users");

            setUsers(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );
        } catch (error) {
            console.error("Failed to load users:", error);

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to view team members."
                );
            } else {
                message.error(
                    "Unable to load team members."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const getName = (user) => {
        return (
            user.fullName ||
            user.username ||
            user.name ||
            user.email ||
            "Unnamed User"
        );
    };

    const getInitials = (user) => {
        const name = getName(user).trim();

        if (!name) {
            return "U";
        }

        const parts = name.split(" ");

        if (parts.length === 1) {
            return parts[0]
                .substring(0, 2)
                .toUpperCase();
        }

        return (
            parts[0][0] +
            parts[parts.length - 1][0]
        ).toUpperCase();
    };

    const getRole = (user) => {
        return (
            user.role ||
            user.roles?.[0] ||
            "ROLE_MEMBER"
        );
    };

    const getRoleLabel = (role) => {
        const cleanRole = String(role)
            .replace("ROLE_", "");

        return (
            cleanRole.charAt(0) +
            cleanRole.slice(1).toLowerCase()
        );
    };

    const filteredUsers = useMemo(() => {
        const keyword = search
            .trim()
            .toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !keyword ||
                getName(user)
                    .toLowerCase()
                    .includes(keyword) ||
                String(user.email || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(user.username || "")
                    .toLowerCase()
                    .includes(keyword);

            const matchesRole =
                roleFilter === "ALL" ||
                getRole(user) === roleFilter;

            return (
                matchesSearch &&
                matchesRole
            );
        });
    }, [users, search, roleFilter]);

    const adminCount = users.filter(
        (user) =>
            getRole(user) === "ROLE_ADMIN"
    ).length;

    const managerCount = users.filter(
        (user) =>
            getRole(user) === "ROLE_MANAGER"
    ).length;

    const memberCount = users.filter(
        (user) =>
            getRole(user) === "ROLE_MEMBER"
    ).length;

    const openCreateModal = () => {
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
            password: "",
            role: getRole(user)
        });

        setModalOpen(true);
    };

    const handleSave = async (values) => {
        setSaving(true);

        try {
            if (editingUser) {
                const payload = {
                    username: values.username,
                    fullName: values.fullName,
                    email: values.email,
                    password:
                        values.password ||
                        editingUser.password ||
                        "",
                    role: values.role
                };

                await api.put(
                    `/users/${editingUser.id}`,
                    payload
                );

                message.success(
                    "Team member updated successfully."
                );
            } else {
                const payload = {
                    username: values.username,
                    fullName: values.fullName,
                    email: values.email,
                    password: values.password,
                    role: values.role
                };

                await api.post(
                    "/users",
                    payload
                );

                message.success(
                    "Team member added successfully."
                );
            }

            setModalOpen(false);
            form.resetFields();

            await loadUsers();
        } catch (error) {
            console.error(
                "Save user error:",
                error
            );

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to modify team members."
                );
            } else if (
                error.response?.status === 400
            ) {
                message.error(
                    "Please check the entered information."
                );
            } else {
                message.error(
                    "Unable to save team member."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (user) => {
        Modal.confirm({
            title: "Remove team member?",
            content: `Remove ${getName(
                user
            )} from TaskTide?`,
            okText: "Remove",
            okType: "danger",
            cancelText: "Cancel",

            async onOk() {
                try {
                    await api.delete(
                        `/users/${user.id}`
                    );

                    message.success(
                        "Team member removed."
                    );

                    await loadUsers();
                } catch (error) {
                    console.error(
                        "Delete user error:",
                        error
                    );

                    if (
                        error.response?.status ===
                        403
                    ) {
                        message.error(
                            "You do not have permission to remove team members."
                        );
                    } else {
                        message.error(
                            "Unable to remove team member."
                        );
                    }
                }
            }
        });
    };

    if (loading) {
        return (
            <div className="team-loading">
                <Spin size="large" />
                <p>Loading team workspace...</p>
            </div>
        );
    }

    return (
        <div className="team-page">

            <div className="team-header">

                <div>
                    <Button
                        type="text"
                        icon={
                            <ArrowLeftOutlined />
                        }
                        className="team-back-button"
                        onClick={() =>
                            navigate(
                                "/dashboard"
                            )
                        }
                    >
                        Dashboard
                    </Button>

                    <span className="team-eyebrow">
                        PEOPLE & COLLABORATION
                    </span>

                    <h1>Team Management</h1>

                    <p>
                        Manage the people who
                        plan, build and deliver
                        your projects.
                    </p>
                </div>

                <div className="team-header-actions">
                    <Button
                        icon={
                            <ReloadOutlined />
                        }
                        loading={refreshing}
                        onClick={() =>
                            loadUsers(true)
                        }
                    >
                        Refresh
                    </Button>

                    <Button
                        type="primary"
                        icon={
                            <PlusOutlined />
                        }
                        className="add-member-button"
                        onClick={
                            openCreateModal
                        }
                    >
                        Add Member
                    </Button>
                </div>

            </div>

            <div className="team-summary">

                <div className="team-summary-card">
                    <div className="team-summary-icon">
                        <TeamOutlined />
                    </div>

                    <div>
                        <span>
                            TOTAL PEOPLE
                        </span>

                        <strong>
                            {users.length}
                        </strong>
                    </div>
                </div>

                <div className="team-summary-card">
                    <div className="team-summary-icon">
                        <span>A</span>
                    </div>

                    <div>
                        <span>
                            ADMINS
                        </span>

                        <strong>
                            {adminCount}
                        </strong>
                    </div>
                </div>

                <div className="team-summary-card">
                    <div className="team-summary-icon">
                        <span>M</span>
                    </div>

                    <div>
                        <span>
                            MANAGERS
                        </span>

                        <strong>
                            {managerCount}
                        </strong>
                    </div>
                </div>

                <div className="team-summary-card">
                    <div className="team-summary-icon">
                        <span>T</span>
                    </div>

                    <div>
                        <span>
                            MEMBERS
                        </span>

                        <strong>
                            {memberCount}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="team-toolbar">

                <div className="team-search">
                    <SearchOutlined />

                    <Input
                        bordered={false}
                        placeholder="Search by name, username or email..."
                        value={search}
                        onChange={(event) =>
                            setSearch(
                                event.target.value
                            )
                        }
                    />
                </div>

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

            <div className="team-list">

                <div className="team-list-heading">
                    <div>
                        <span>
                            TEAM DIRECTORY
                        </span>

                        <h2>
                            {filteredUsers.length}{" "}
                            people
                        </h2>
                    </div>
                </div>

                {filteredUsers.length === 0 ? (
                    <div className="team-empty">
                        <TeamOutlined />

                        <strong>
                            No team members found
                        </strong>

                        <p>
                            Try changing your
                            search or role filter.
                        </p>
                    </div>
                ) : (
                    <div className="member-grid">

                        {filteredUsers.map(
                            (user) => {
                                const role =
                                    getRole(user);

                                return (
                                    <div
                                        className="member-card"
                                        key={
                                            user.id
                                        }
                                    >

                                        <div className="member-card-top">

                                            <div className="member-avatar">
                                                {
                                                    getInitials(
                                                        user
                                                    )
                                                }
                                            </div>

                                            <Tag
                                                className={`member-role role-${role
                                                    .replace(
                                                        "ROLE_",
                                                        ""
                                                    )
                                                    .toLowerCase()}`}
                                            >
                                                {getRoleLabel(
                                                    role
                                                )}
                                            </Tag>

                                        </div>

                                        <div className="member-info">

                                            <h3>
                                                {getName(
                                                    user
                                                )}
                                            </h3>

                                            <span>
                                                {user.username
                                                    ? `@${user.username}`
                                                    : "TaskTide member"}
                                            </span>

                                            <p>
                                                {user.email ||
                                                    "No email available"}
                                            </p>

                                        </div>

                                        <div className="member-actions">

                                            <Button
                                                icon={
                                                    <EditOutlined />
                                                }
                                                onClick={() =>
                                                    openEditModal(
                                                        user
                                                    )
                                                }
                                            >
                                                Edit
                                            </Button>

                                            <Button
                                                danger
                                                icon={
                                                    <DeleteOutlined />
                                                }
                                                onClick={() =>
                                                    handleDelete(
                                                        user
                                                    )
                                                }
                                            >
                                                Remove
                                            </Button>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>
                )}

            </div>

            <Modal
                title={
                    editingUser
                        ? "Edit Team Member"
                        : "Add Team Member"
                }
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                }}
                footer={null}
                destroyOnClose
                width={580}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSave}
                >

                    <div className="team-form-grid">

                        <Form.Item
                            name="fullName"
                            label="Full name"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please enter the full name."
                                }
                            ]}
                        >
                            <Input
                                placeholder="Enter full name"
                            />
                        </Form.Item>

                        <Form.Item
                            name="username"
                            label="Username"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please enter a username."
                                }
                            ]}
                        >
                            <Input
                                placeholder="Enter username"
                            />
                        </Form.Item>

                    </div>

                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter an email."
                            },
                            {
                                type: "email",
                                message:
                                    "Please enter a valid email."
                            }
                        ]}
                    >
                        <Input
                            placeholder="name@example.com"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label={
                            editingUser
                                ? "New password"
                                : "Password"
                        }
                        rules={
                            editingUser
                                ? []
                                : [
                                      {
                                          required: true,
                                          message:
                                              "Please enter a password."
                                      },
                                      {
                                          min: 6,
                                          message:
                                              "Password must be at least 6 characters."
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
                        name="role"
                        label="Role"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please select a role."
                            }
                        ]}
                    >
                        <Select
                            options={
                                ROLE_OPTIONS
                            }
                        />
                    </Form.Item>

                    <div className="team-form-actions">

                        <Button
                            onClick={() => {
                                setModalOpen(
                                    false
                                );
                                form.resetFields();
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                            className="save-member-button"
                        >
                            {editingUser
                                ? "Save Changes"
                                : "Add Member"}
                        </Button>

                    </div>

                </Form>
            </Modal>

        </div>
    );
}