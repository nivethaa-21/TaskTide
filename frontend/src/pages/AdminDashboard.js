import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    UserOutlined,
    TeamOutlined,
    ProjectOutlined,
    CheckCircleOutlined,
    ReloadOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    SettingOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/AdminDashboard.css";

const EMPTY_FORM = {
    fullName: "",
    username: "",
    email: "",
    password: "",
    role: "MEMBER"
};

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    const loadAdminData = useCallback(async () => {
        try {
            setLoading(true);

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
                "Admin dashboard error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Unable to load admin data."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAdminData();
    }, [loadAdminData]);

    const filteredUsers = useMemo(() => {
        const query = search
            .trim()
            .toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !query ||
                String(user?.fullName || "")
                    .toLowerCase()
                    .includes(query) ||
                String(user?.username || "")
                    .toLowerCase()
                    .includes(query) ||
                String(user?.email || "")
                    .toLowerCase()
                    .includes(query);

            const matchesRole =
                roleFilter === "ALL" ||
                String(user?.role || "")
                    .toUpperCase() === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const completedTasks = tasks.filter(
        (task) => task?.status === "DONE"
    ).length;

    const activeTasks = tasks.filter(
        (task) =>
            task?.status === "IN_PROGRESS"
    ).length;

    const adminCount = users.filter(
        (user) =>
            String(user?.role || "")
                .toUpperCase() === "ADMIN"
    ).length;

    const managerCount = users.filter(
        (user) =>
            String(user?.role || "")
                .toUpperCase() === "MANAGER"
    ).length;

    const memberCount = users.filter(
        (user) =>
            String(user?.role || "")
                .toUpperCase() === "MEMBER"
    ).length;

    const getInitials = (user) => {
        const name =
            user?.fullName ||
            user?.username ||
            user?.email ||
            "User";

        const parts = name
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        if (parts.length >= 2) {
            return (
                parts[0][0] +
                parts[parts.length - 1][0]
            ).toUpperCase();
        }

        return name
            .substring(0, 2)
            .toUpperCase();
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);

        setForm({
            fullName: user?.fullName || "",
            username: user?.username || "",
            email: user?.email || "",
            password: "",
            role: user?.role || "MEMBER"
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingUser(null);
        setForm(EMPTY_FORM);
    };

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !form.fullName.trim() ||
            !form.username.trim() ||
            !form.email.trim()
        ) {
            alert(
                "Please fill in name, username and email."
            );
            return;
        }

        if (
            !editingUser &&
            !form.password.trim()
        ) {
            alert("Please enter a password.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                fullName:
                    form.fullName.trim(),
                username:
                    form.username.trim(),
                email:
                    form.email.trim(),
                role: form.role
            };

            if (form.password.trim()) {
                payload.password =
                    form.password;
            }

            if (editingUser) {
                await api.put(
                    `/users/${editingUser.id}`,
                    payload
                );

                alert(
                    "User updated successfully."
                );
            } else {
                await api.post(
                    "/users",
                    payload
                );

                alert(
                    "User created successfully."
                );
            }

            closeModal();
            await loadAdminData();
        } catch (error) {
            console.error(
                "User save error:",
                error
            );

            if (
                error?.response?.status ===
                403
            ) {
                alert(
                    "Admin permission is required for this action."
                );
            } else {
                alert(
                    error?.response?.data
                        ?.message ||
                    "Unable to save user."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (user) => {
        const name =
            user?.fullName ||
            user?.username ||
            "this user";

        const confirmed =
            window.confirm(
                `Delete ${name}?`
            );

        if (!confirmed) return;

        try {
            await api.delete(
                `/users/${user.id}`
            );

            alert(
                "User deleted successfully."
            );

            await loadAdminData();
        } catch (error) {
            console.error(
                "User delete error:",
                error
            );

            if (
                error?.response?.status ===
                403
            ) {
                alert(
                    "Admin permission is required to delete users."
                );
            } else {
                alert(
                    error?.response?.data
                        ?.message ||
                    "Unable to delete user."
                );
            }
        }
    };

    const getRoleClass = (role) => {
        return `admin-role-${String(
            role || "MEMBER"
        ).toLowerCase()}`;
    };

    return (
        <div className="tasktide-admin-page">

            {/* HEADER */}

            <div className="admin-header">

                <div>
                    <div className="admin-eyebrow">
                        ADMINISTRATION
                    </div>

                    <h1>
                        Workspace Control
                    </h1>

                    <p>
                        Manage users and monitor
                        the live TaskTide workspace
                        from one place.
                    </p>
                </div>

                <div className="admin-header-actions">

                    <button
                        className="admin-refresh"
                        onClick={
                            loadAdminData
                        }
                        disabled={loading}
                    >
                        <ReloadOutlined />
                        Refresh
                    </button>

                    <button
                        className="admin-add"
                        onClick={
                            openCreateModal
                        }
                    >
                        <PlusOutlined />
                        Add user
                    </button>

                </div>

            </div>


            {/* SYSTEM OVERVIEW */}

            <section className="admin-overview">

                <div className="admin-overview-intro">

                    <div className="admin-control-icon">
                        <SettingOutlined />
                    </div>

                    <div>
                        <span>
                            LIVE WORKSPACE
                        </span>

                        <strong>
                            System overview
                        </strong>
                    </div>

                </div>


                <div className="admin-stat">

                    <ProjectOutlined />

                    <div>
                        <strong>
                            {projects.length}
                        </strong>

                        <span>
                            Projects
                        </span>
                    </div>

                </div>


                <div className="admin-stat">

                    <TeamOutlined />

                    <div>
                        <strong>
                            {users.length}
                        </strong>

                        <span>
                            Users
                        </span>
                    </div>

                </div>


                <div className="admin-stat">

                    <CheckCircleOutlined />

                    <div>
                        <strong>
                            {completedTasks}
                        </strong>

                        <span>
                            Completed
                        </span>
                    </div>

                </div>


                <div className="admin-stat">

                    <UserOutlined />

                    <div>
                        <strong>
                            {activeTasks}
                        </strong>

                        <span>
                            Active tasks
                        </span>
                    </div>

                </div>

            </section>


            {/* ROLE DISTRIBUTION */}

            <section className="admin-role-strip">

                <div>
                    <span>
                        ADMIN
                    </span>

                    <strong>
                        {adminCount}
                    </strong>
                </div>

                <div>
                    <span>
                        MANAGERS
                    </span>

                    <strong>
                        {managerCount}
                    </strong>
                </div>

                <div>
                    <span>
                        MEMBERS
                    </span>

                    <strong>
                        {memberCount}
                    </strong>
                </div>

                <div>
                    <span>
                        SPRINTS
                    </span>

                    <strong>
                        {sprints.length}
                    </strong>
                </div>

                <div>
                    <span>
                        TOTAL TASKS
                    </span>

                    <strong>
                        {tasks.length}
                    </strong>
                </div>

            </section>


            {/* USER MANAGEMENT */}

            <section className="admin-users-panel">

                <div className="admin-panel-header">

                    <div>
                        <span>
                            ACCESS CONTROL
                        </span>

                        <h2>
                            User directory
                        </h2>
                    </div>

                    <strong>
                        {filteredUsers.length}
                    </strong>

                </div>


                <div className="admin-toolbar">

                    <div className="admin-search">

                        <SearchOutlined />

                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />

                    </div>


                    <select
                        value={roleFilter}
                        onChange={(event) =>
                            setRoleFilter(
                                event.target.value
                            )
                        }
                    >
                        <option value="ALL">
                            All roles
                        </option>

                        <option value="ADMIN">
                            Admin
                        </option>

                        <option value="MANAGER">
                            Manager
                        </option>

                        <option value="MEMBER">
                            Member
                        </option>
                    </select>

                </div>


                {loading ? (

                    <div className="admin-loading">

                        <div>
                            T
                        </div>

                        <strong>
                            Loading workspace...
                        </strong>

                        <span>
                            Fetching current
                            administration data.
                        </span>

                    </div>

                ) : filteredUsers.length === 0 ? (

                    <div className="admin-empty">

                        <TeamOutlined />

                        <h3>
                            No users found
                        </h3>

                        <p>
                            Try another search or
                            role filter.
                        </p>

                    </div>

                ) : (

                    <div className="admin-user-list">

                        {filteredUsers.map(
                            (user) => (

                                <div
                                    className="admin-user-row"
                                    key={user.id}
                                >

                                    <div className="admin-user-identity">

                                        <div className="admin-avatar">
                                            {getInitials(
                                                user
                                            )}
                                        </div>

                                        <div>
                                            <strong>
                                                {user?.fullName ||
                                                    user?.username ||
                                                    "Unnamed user"}
                                            </strong>

                                            <span>
                                                @
                                                {user?.username ||
                                                    "unknown"}
                                            </span>
                                        </div>

                                    </div>


                                    <div className="admin-user-email">

                                        <span>
                                            EMAIL
                                        </span>

                                        <strong>
                                            {user?.email ||
                                                "No email"}
                                        </strong>

                                    </div>


                                    <div>

                                        <span className="admin-column-label">
                                            ROLE
                                        </span>

                                        <div
                                            className={`admin-role-badge ${getRoleClass(
                                                user?.role
                                            )}`}
                                        >
                                            {user?.role ||
                                                "MEMBER"}
                                        </div>

                                    </div>


                                    <div className="admin-actions">

                                        <button
                                            onClick={() =>
                                                openEditModal(
                                                    user
                                                )
                                            }
                                            title="Edit user"
                                        >
                                            <EditOutlined />
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleDelete(
                                                    user
                                                )
                                            }
                                            title="Delete user"
                                        >
                                            <DeleteOutlined />
                                        </button>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

            </section>


            {/* MODAL */}

            {modalOpen && (

                <div
                    className="admin-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeModal();
                        }
                    }}
                >

                    <div className="admin-modal">

                        <div className="admin-modal-header">

                            <div>
                                <span>
                                    {editingUser
                                        ? "EDIT USER"
                                        : "CREATE USER"}
                                </span>

                                <h2>
                                    {editingUser
                                        ? "Update account"
                                        : "Add new account"}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={
                                    closeModal
                                }
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="admin-form"
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="admin-form-grid">

                                <div className="admin-field">

                                    <label>
                                        Full name
                                    </label>

                                    <input
                                        name="fullName"
                                        value={
                                            form.fullName
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Enter full name"
                                    />

                                </div>


                                <div className="admin-field">

                                    <label>
                                        Username
                                    </label>

                                    <input
                                        name="username"
                                        value={
                                            form.username
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Enter username"
                                    />

                                </div>


                                <div className="admin-field full">

                                    <label>
                                        Email
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={
                                            form.email
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="name@example.com"
                                    />

                                </div>


                                <div className="admin-field">

                                    <label>
                                        Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={
                                            form.password
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder={
                                            editingUser
                                                ? "Leave blank to keep current"
                                                : "Enter password"
                                        }
                                    />

                                </div>


                                <div className="admin-field">

                                    <label>
                                        Role
                                    </label>

                                    <select
                                        name="role"
                                        value={
                                            form.role
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    >
                                        <option value="MEMBER">
                                            MEMBER
                                        </option>

                                        <option value="MANAGER">
                                            MANAGER
                                        </option>

                                        <option value="ADMIN">
                                            ADMIN
                                        </option>
                                    </select>

                                </div>

                            </div>


                            <div className="admin-modal-actions">

                                <button
                                    type="button"
                                    className="admin-cancel"
                                    onClick={
                                        closeModal
                                    }
                                    disabled={
                                        saving
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-save"
                                    disabled={
                                        saving
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingUser
                                            ? "Update user"
                                            : "Create user"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}