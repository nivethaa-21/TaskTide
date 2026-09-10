import React, { useEffect, useMemo, useState } from "react";
import {
    UserOutlined,
    TeamOutlined,
    ProjectOutlined,
    CheckSquareOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    ReloadOutlined,
    SafetyOutlined
} from "@ant-design/icons";
import {
    Button,
    Input,
    Modal,
    Select,
    Form,
    message,
    Popconfirm,
    Tag,
    Empty
} from "antd";

import api from "../services/api";
import "../styles/AdminDashboard.css";

const normalizeRole = (role) =>
    String(role || "")
        .replace("ROLE_", "")
        .toUpperCase();

const getUserName = (user) =>
    user?.fullName ||
    user?.username ||
    "Unnamed user";

export default function AdminDashboardView() {

    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(false);

    const [searchText, setSearchText] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const [form] = Form.useForm();

    /*
     * ---------------------------------------------------------
     * LOAD ADMINISTRATION DATA
     * ---------------------------------------------------------
     */

    const loadAdministration = async () => {

        setLoading(true);

        try {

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

        } catch (error) {

            console.error(
                "Administration loading error:",
                error
            );

            message.error(
                error.response?.data?.message ||
                "Unable to load administration data."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAdministration();
    }, []);


    /*
     * ---------------------------------------------------------
     * USER COUNTS
     * ---------------------------------------------------------
     */

    const adminCount = useMemo(
        () =>
            users.filter(
                user =>
                    normalizeRole(user.role) === "ADMIN"
            ).length,
        [users]
    );

    const managerCount = useMemo(
        () =>
            users.filter(
                user =>
                    normalizeRole(user.role) === "MANAGER"
            ).length,
        [users]
    );

    const memberCount = useMemo(
        () =>
            users.filter(
                user =>
                    normalizeRole(user.role) === "MEMBER"
            ).length,
        [users]
    );


    /*
     * ---------------------------------------------------------
     * FILTER USERS
     * ---------------------------------------------------------
     */

    const filteredUsers = useMemo(() => {

        const search = searchText
            .trim()
            .toLowerCase();

        return users.filter(user => {

            const role = normalizeRole(user.role);

            const name = String(
                user.fullName || ""
            ).toLowerCase();

            const username = String(
                user.username || ""
            ).toLowerCase();

            const email = String(
                user.email || ""
            ).toLowerCase();

            const matchesSearch =
                !search ||
                name.includes(search) ||
                username.includes(search) ||
                email.includes(search);

            const matchesRole =
                roleFilter === "ALL" ||
                role === roleFilter;

            return matchesSearch && matchesRole;
        });

    }, [users, searchText, roleFilter]);


    /*
     * ---------------------------------------------------------
     * OPEN CREATE MODAL
     * ---------------------------------------------------------
     */

    const openCreateModal = () => {

        setEditingUser(null);

        form.resetFields();

        form.setFieldsValue({
            role: "MEMBER"
        });

        setModalOpen(true);
    };


    /*
     * ---------------------------------------------------------
     * OPEN EDIT MODAL
     * ---------------------------------------------------------
     */

    const openEditModal = (user) => {

        setEditingUser(user);

        form.setFieldsValue({
            fullName: user.fullName || "",
            username: user.username || "",
            email: user.email || "",
            password: "",
            role: normalizeRole(user.role) || "MEMBER"
        });

        setModalOpen(true);
    };


    /*
     * ---------------------------------------------------------
     * SAVE USER
     * ---------------------------------------------------------
     */

    const handleSaveUser = async () => {

        try {

            const values = await form.validateFields();

            if (editingUser) {

                /*
                 * Backend expects a complete User object
                 * during update.
                 *
                 * If password is left empty, retain the
                 * existing password.
                 */

                const payload = {
                    username:
                        values.username.trim(),

                    password:
                        values.password?.trim() ||
                        editingUser.password,

                    fullName:
                        values.fullName.trim(),

                    email:
                        values.email.trim(),

                    role:
                        `ROLE_${values.role}`
                };

                await api.put(
                    `/users/${editingUser.id}`,
                    payload
                );

                message.success(
                    "User updated successfully."
                );

            } else {

                const payload = {
                    username:
                        values.username.trim(),

                    password:
                        values.password.trim(),

                    fullName:
                        values.fullName.trim(),

                    email:
                        values.email.trim(),

                    role:
                        `ROLE_${values.role}`
                };

                await api.post(
                    "/users",
                    payload
                );

                message.success(
                    "User created successfully."
                );
            }

            setModalOpen(false);
            setEditingUser(null);
            form.resetFields();

            await loadAdministration();

        } catch (error) {

            if (error?.errorFields) {
                return;
            }

            console.error(
                "User save error:",
                error
            );

            message.error(
                error.response?.data?.message ||
                "Unable to save user."
            );
        }
    };


    /*
     * ---------------------------------------------------------
     * DELETE USER
     * ---------------------------------------------------------
     */

    const handleDeleteUser = async (user) => {

        try {

            await api.delete(
                `/users/${user.id}`
            );

            message.success(
                `${getUserName(user)} deleted successfully.`
            );

            await loadAdministration();

        } catch (error) {

            console.error(
                "User deletion error:",
                error
            );

            message.error(
                error.response?.data?.message ||
                "Unable to delete user."
            );
        }
    };


    /*
     * ---------------------------------------------------------
     * ROLE TAG
     * ---------------------------------------------------------
     */

    const renderRole = (role) => {

        const normalized = normalizeRole(role);

        return (
            <span
                className={`admin-role-tag role-${normalized.toLowerCase()}`}
            >
                {normalized || "MEMBER"}
            </span>
        );
    };


    /*
     * ---------------------------------------------------------
     * PAGE
     * ---------------------------------------------------------
     */

    return (
        <div className="admin-page">

            {/* =================================================
                HEADER
            ================================================= */}

            <section className="admin-page-header">

                <div>

                    <div className="admin-page-eyebrow">
                        <SafetyOutlined />
                        ADMINISTRATION
                    </div>

                    <h1>
                        Workspace Control
                    </h1>

                    <p>
                        Manage users, roles and workspace access
                        from one place.
                    </p>

                </div>

                <div className="admin-header-actions">

                    <Button
                        className="admin-refresh"
                        icon={<ReloadOutlined spin={loading} />}
                        onClick={loadAdministration}
                        disabled={loading}
                    >
                        Refresh
                    </Button>

                    <Button
                        type="primary"
                        className="admin-add-user"
                        icon={<PlusOutlined />}
                        onClick={openCreateModal}
                    >
                        Add User
                    </Button>

                </div>

            </section>


            {/* =================================================
                WORKSPACE COUNTS
            ================================================= */}

            <section className="admin-summary">

                <div className="admin-summary-card">

                    <div className="summary-icon">
                        <UserOutlined />
                    </div>

                    <div>
                        <span>TOTAL USERS</span>
                        <strong>
                            {users.length}
                        </strong>
                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="summary-icon">
                        <SafetyOutlined />
                    </div>

                    <div>
                        <span>ADMINISTRATORS</span>
                        <strong>
                            {adminCount}
                        </strong>
                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="summary-icon">
                        <TeamOutlined />
                    </div>

                    <div>
                        <span>MANAGERS</span>
                        <strong>
                            {managerCount}
                        </strong>
                    </div>

                </div>


                <div className="admin-summary-card">

                    <div className="summary-icon">
                        <UserOutlined />
                    </div>

                    <div>
                        <span>MEMBERS</span>
                        <strong>
                            {memberCount}
                        </strong>
                    </div>

                </div>

            </section>


            {/* =================================================
                WORKSPACE RESOURCES
            ================================================= */}

            <section className="admin-resource-strip">

                <div>
                    <ProjectOutlined />
                    <span>Projects</span>
                    <strong>{projects.length}</strong>
                </div>

                <div>
                    <CheckSquareOutlined />
                    <span>Tasks</span>
                    <strong>{tasks.length}</strong>
                </div>

                <div>
                    <TeamOutlined />
                    <span>Sprints</span>
                    <strong>{sprints.length}</strong>
                </div>

            </section>


            {/* =================================================
                USER MANAGEMENT
            ================================================= */}

            <section className="admin-users-panel">

                <div className="admin-users-heading">

                    <div>
                        <span>
                            ACCESS MANAGEMENT
                        </span>

                        <h2>
                            Users
                        </h2>
                    </div>

                    <div className="admin-user-count">
                        {filteredUsers.length} shown
                    </div>

                </div>


                {/* FILTERS */}

                <div className="admin-user-filters">

                    <Input
                        className="admin-search"
                        prefix={<SearchOutlined />}
                        placeholder="Search name, username or email"
                        value={searchText}
                        onChange={event =>
                            setSearchText(
                                event.target.value
                            )
                        }
                        allowClear
                    />

                    <Select
                        className="admin-role-filter"
                        value={roleFilter}
                        onChange={setRoleFilter}
                        options={[
                            {
                                value: "ALL",
                                label: "All roles"
                            },
                            {
                                value: "ADMIN",
                                label: "Administrators"
                            },
                            {
                                value: "MANAGER",
                                label: "Managers"
                            },
                            {
                                value: "MEMBER",
                                label: "Members"
                            }
                        ]}
                    />

                </div>


                {/* USER LIST */}

                {filteredUsers.length === 0 ? (

                    <div className="admin-empty">

                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description={
                                searchText ||
                                roleFilter !== "ALL"
                                    ? "No users match the current filters."
                                    : "No users found."
                            }
                        />

                    </div>

                ) : (

                    <div className="admin-user-list">

                        {filteredUsers.map(user => (

                            <div
                                className="admin-user-row"
                                key={user.id}
                            >

                                <div className="admin-user-identity">

                                    <div className="admin-user-avatar">
                                        {getUserName(user)
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div>

                                        <strong>
                                            {getUserName(user)}
                                        </strong>

                                        <span>
                                            @{user.username}
                                        </span>

                                    </div>

                                </div>


                                <div className="admin-user-email">
                                    {user.email || "No email"}
                                </div>


                                <div className="admin-user-role">
                                    {renderRole(user.role)}
                                </div>


                                <div className="admin-user-actions">

                                    <Button
                                        className="admin-edit-button"
                                        icon={<EditOutlined />}
                                        onClick={() =>
                                            openEditModal(user)
                                        }
                                    >
                                        Edit
                                    </Button>

                                    <Popconfirm
                                        title="Delete this user?"
                                        description="This action cannot be undone."
                                        okText="Delete"
                                        cancelText="Cancel"
                                        okButtonProps={{
                                            danger: true
                                        }}
                                        onConfirm={() =>
                                            handleDeleteUser(user)
                                        }
                                    >

                                        <Button
                                            danger
                                            className="admin-delete-button"
                                            icon={<DeleteOutlined />}
                                        >
                                            Delete
                                        </Button>

                                    </Popconfirm>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>


            {/* =================================================
                USER MODAL
            ================================================= */}

            <Modal
                open={modalOpen}
                title={
                    editingUser
                        ? "Edit User"
                        : "Create User"
                }
                onCancel={() => {
                    setModalOpen(false);
                    setEditingUser(null);
                    form.resetFields();
                }}
                onOk={handleSaveUser}
                okText={
                    editingUser
                        ? "Save Changes"
                        : "Create User"
                }
                centered
                destroyOnHidden
                className="admin-user-modal"
            >

                <Form
                    form={form}
                    layout="vertical"
                    requiredMark={false}
                >

                    <Form.Item
                        label="Full name"
                        name="fullName"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Enter the user's full name."
                            }
                        ]}
                    >
                        <Input
                            placeholder="Enter full name"
                        />
                    </Form.Item>


                    <Form.Item
                        label="Username"
                        name="username"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Enter a username."
                            }
                        ]}
                    >
                        <Input
                            placeholder="Enter username"
                        />
                    </Form.Item>


                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Enter an email address."
                            },
                            {
                                type: "email",
                                message:
                                    "Enter a valid email address."
                            }
                        ]}
                    >
                        <Input
                            placeholder="Enter email"
                        />
                    </Form.Item>


                    <Form.Item
                        label={
                            editingUser
                                ? "Password"
                                : "Password"
                        }
                        name="password"
                        rules={
                            editingUser
                                ? []
                                : [
                                    {
                                        required: true,
                                        message:
                                            "Enter a password."
                                    }
                                ]
                        }
                    >
                        <Input.Password
                            placeholder={
                                editingUser
                                    ? "Leave empty to keep current password"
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
                                message:
                                    "Select a role."
                            }
                        ]}
                    >

                        <Select
                            options={[
                                {
                                    value: "ADMIN",
                                    label: "Administrator"
                                },
                                {
                                    value: "MANAGER",
                                    label: "Manager"
                                },
                                {
                                    value: "MEMBER",
                                    label: "Member"
                                }
                            ]}
                        />

                    </Form.Item>

                </Form>

            </Modal>

        </div>
    );
}