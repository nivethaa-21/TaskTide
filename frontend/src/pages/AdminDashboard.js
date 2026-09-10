import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    UserOutlined,
    ProjectOutlined,
    CheckSquareOutlined,
    ThunderboltOutlined,
    SearchOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    ReloadOutlined,
    SafetyOutlined,
    TeamOutlined,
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


    /* =====================================================
       ROLE NORMALIZER
       ===================================================== */

    const normalizeRole = (role) => {
        return String(role || "")
            .replace("ROLE_", "")
            .toUpperCase();
    };


    /* =====================================================
       LOAD ADMIN DATA
       ===================================================== */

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
                "Admin dashboard loading error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Unable to load administration data."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {
        loadAdminData();
    }, [loadAdminData]);


    /* =====================================================
       SYSTEM COUNTS
       ===================================================== */

    const systemStats = useMemo(() => {

        const admins = users.filter(
            user =>
                normalizeRole(user?.role) === "ADMIN"
        ).length;

        const managers = users.filter(
            user =>
                normalizeRole(user?.role) === "MANAGER"
        ).length;

        const members = users.filter(
            user =>
                normalizeRole(user?.role) === "MEMBER"
        ).length;

        const completedTasks = tasks.filter(
            task =>
                String(task?.status || "")
                    .toUpperCase() === "DONE"
        ).length;

        const activeTasks = tasks.filter(
            task => {
                const status =
                    String(task?.status || "")
                        .toUpperCase();

                return (
                    status === "IN_PROGRESS" ||
                    status === "REVIEW"
                );
            }
        ).length;

        return {
            users: users.length,
            admins,
            managers,
            members,
            projects: projects.length,
            sprints: sprints.length,
            tasks: tasks.length,
            completedTasks,
            activeTasks
        };

    }, [users, projects, sprints, tasks]);


    /* =====================================================
       FILTER USERS
       ===================================================== */

    const filteredUsers = useMemo(() => {

        const query =
            search.trim().toLowerCase();

        return users.filter((user) => {

            const matchesSearch =
                !query ||
                user?.fullName
                    ?.toLowerCase()
                    .includes(query) ||
                user?.username
                    ?.toLowerCase()
                    .includes(query) ||
                user?.email
                    ?.toLowerCase()
                    .includes(query);

            const matchesRole =
                roleFilter === "ALL" ||
                normalizeRole(user?.role) === roleFilter;

            return matchesSearch && matchesRole;

        });

    }, [users, search, roleFilter]);


    /* =====================================================
       CREATE USER
       ===================================================== */

    const openCreateModal = () => {

        setEditingUser(null);

        setForm({
            ...EMPTY_FORM
        });

        setModalOpen(true);
    };


    /* =====================================================
       EDIT USER
       ===================================================== */

    const openEditModal = (user) => {

        setEditingUser(user);

        setForm({
            fullName: user?.fullName || "",
            username: user?.username || "",
            email: user?.email || "",
            password: "",
            role:
                normalizeRole(user?.role) ||
                "MEMBER"
        });

        setModalOpen(true);
    };


    /* =====================================================
       CLOSE MODAL
       ===================================================== */

    const closeModal = () => {

        if (saving) {
            return;
        }

        setModalOpen(false);
        setEditingUser(null);

        setForm({
            ...EMPTY_FORM
        });

    };


    /* =====================================================
       FORM CHANGE
       ===================================================== */

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;

        setForm(current => ({
            ...current,
            [name]: value
        }));

    };


    /* =====================================================
       SAVE USER
       ===================================================== */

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
                fullName: form.fullName.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                role: normalizeRole(form.role)
            };


            if (form.password.trim()) {
                payload.password = form.password;
            }


            if (editingUser) {

                await api.put(
                    `/users/${editingUser.id}`,
                    payload
                );

            } else {

                await api.post(
                    "/users",
                    payload
                );

            }


            closeModal();

            await loadAdminData();

        } catch (error) {

            console.error(
                "Admin user save error:",
                error
            );

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to manage users."
                    : error?.response?.data?.message ||
                      "Unable to save user."
            );

        } finally {

            setSaving(false);

        }

    };


    /* =====================================================
       DELETE USER
       ===================================================== */

    const handleDelete = async (user) => {

        const confirmed = window.confirm(
            `Delete "${user?.fullName || user?.username}"?`
        );

        if (!confirmed) {
            return;
        }


        try {

            await api.delete(
                `/users/${user.id}`
            );

            await loadAdminData();

        } catch (error) {

            console.error(
                "Admin user delete error:",
                error
            );

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to delete users."
                    : error?.response?.data?.message ||
                      "Unable to delete user."
            );

        }

    };


    /* =====================================================
       HELPERS
       ===================================================== */

    const getInitials = (user) => {

        const name =
            user?.fullName ||
            user?.username ||
            "User";

        const parts =
            name.trim().split(/\s+/);

        if (parts.length >= 2) {

            return (
                parts[0][0] +
                parts[parts.length - 1][0]
            ).toUpperCase();

        }

        return name
            .slice(0, 2)
            .toUpperCase();

    };


    const getRoleLabel = (role) => {

        switch (normalizeRole(role)) {

            case "ADMIN":
                return "Administrator";

            case "MANAGER":
                return "Manager";

            case "MEMBER":
                return "Member";

            default:
                return "Member";

        }

    };


    const getRoleClass = (role) => {

        switch (normalizeRole(role)) {

            case "ADMIN":
                return "admin-role";

            case "MANAGER":
                return "manager-role";

            default:
                return "member-role";

        }

    };


    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {

        return (

            <div className="admin-loading">

                <div className="admin-loading-icon">
                    <SettingOutlined />
                </div>

                <h2>
                    Preparing control center...
                </h2>

                <p>
                    Loading workspace administration data
                </p>

            </div>

        );

    }


    /* =====================================================
       ADMIN PAGE
       ===================================================== */

    return (

        <div className="admin-page">


            {/* =================================================
               HEADER
               ================================================= */}

            <section className="admin-header">

                <div>

                    <div className="admin-eyebrow">
                        SYSTEM CONTROL
                    </div>

                    <h1>
                        Administration
                    </h1>

                    <p>
                        Manage access, monitor the workspace
                        and keep the system under control.
                    </p>

                </div>


                <div className="admin-header-actions">

                    <button
                        className="admin-refresh"
                        onClick={loadAdminData}
                    >
                        <ReloadOutlined />
                        Refresh
                    </button>

                    <button
                        className="admin-add"
                        onClick={openCreateModal}
                    >
                        <PlusOutlined />
                        Add User
                    </button>

                </div>

            </section>


            {/* =================================================
               CONTROL BANNER
               ================================================= */}

            <section className="admin-control-banner">

                <div className="control-banner-icon">
                    <SafetyOutlined />
                </div>

                <div className="control-banner-copy">

                    <span>
                        ADMINISTRATOR ACCESS
                    </span>

                    <strong>
                        Workspace control is active
                    </strong>

                    <p>
                        User access and system resources
                        are available from this control center.
                    </p>

                </div>


                <div className="control-banner-status">

                    <span className="status-dot" />

                    Operational

                </div>

            </section>


            {/* =================================================
               SYSTEM METRICS
               ================================================= */}

            <section className="admin-metrics">


                <div className="admin-metric">

                    <div className="metric-icon">
                        <UserOutlined />
                    </div>

                    <div>

                        <span>
                            USERS
                        </span>

                        <strong>
                            {systemStats.users}
                        </strong>

                        <small>
                            {systemStats.admins} admin ·{" "}
                            {systemStats.managers} manager ·{" "}
                            {systemStats.members} member
                        </small>

                    </div>

                </div>


                <div className="admin-metric">

                    <div className="metric-icon">
                        <ProjectOutlined />
                    </div>

                    <div>

                        <span>
                            PROJECTS
                        </span>

                        <strong>
                            {systemStats.projects}
                        </strong>

                        <small>
                            Workspace projects
                        </small>

                    </div>

                </div>


                <div className="admin-metric">

                    <div className="metric-icon">
                        <ThunderboltOutlined />
                    </div>

                    <div>

                        <span>
                            SPRINTS
                        </span>

                        <strong>
                            {systemStats.sprints}
                        </strong>

                        <small>
                            Planning cycles
                        </small>

                    </div>

                </div>


                <div className="admin-metric">

                    <div className="metric-icon">
                        <CheckSquareOutlined />
                    </div>

                    <div>

                        <span>
                            TASKS
                        </span>

                        <strong>
                            {systemStats.tasks}
                        </strong>

                        <small>
                            {systemStats.completedTasks} completed ·{" "}
                            {systemStats.activeTasks} active
                        </small>

                    </div>

                </div>

            </section>


            {/* =================================================
               USER ADMINISTRATION
               ================================================= */}

            <section className="admin-user-section">

                <div className="admin-section-heading">

                    <div>

                        <div className="admin-eyebrow">
                            ACCESS DIRECTORY
                        </div>

                        <h2>
                            User administration
                        </h2>

                    </div>

                    <div className="directory-count">
                        {filteredUsers.length} visible
                    </div>

                </div>


                {/* TOOLBAR */}

                <div className="admin-toolbar">

                    <div className="admin-search">

                        <SearchOutlined />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search users..."
                        />

                    </div>


                    <div className="admin-filters">

                        <button
                            className={
                                roleFilter === "ALL"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setRoleFilter("ALL")
                            }
                        >
                            All
                        </button>

                        <button
                            className={
                                roleFilter === "ADMIN"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setRoleFilter("ADMIN")
                            }
                        >
                            Admin
                        </button>

                        <button
                            className={
                                roleFilter === "MANAGER"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setRoleFilter("MANAGER")
                            }
                        >
                            Manager
                        </button>

                        <button
                            className={
                                roleFilter === "MEMBER"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setRoleFilter("MEMBER")
                            }
                        >
                            Member
                        </button>

                    </div>

                </div>


                {/* USER LIST */}

                {filteredUsers.length === 0 ? (

                    <div className="admin-empty">

                        <UserOutlined />

                        <h3>
                            No users found
                        </h3>

                        <p>
                            Try another search or filter.
                        </p>

                    </div>

                ) : (

                    <div className="admin-user-list">

                        {filteredUsers.map((user) => (

                            <div
                                className="admin-user-row"
                                key={user.id}
                            >

                                <div
                                    className={`admin-avatar ${getRoleClass(
                                        user?.role
                                    )}`}
                                >
                                    {getInitials(user)}
                                </div>


                                <div className="admin-user-info">

                                    <strong>
                                        {user?.fullName ||
                                            user?.username ||
                                            "Unnamed User"}
                                    </strong>

                                    <span>
                                        @{user?.username || "username"}
                                    </span>

                                </div>


                                <div className="admin-user-email">
                                    {user?.email || "No email"}
                                </div>


                                <div
                                    className={`admin-role ${getRoleClass(
                                        user?.role
                                    )}`}
                                >
                                    {getRoleLabel(user?.role)}
                                </div>


                                <div className="admin-user-actions">

                                    <button
                                        onClick={() =>
                                            openEditModal(user)
                                        }
                                        title="Edit user"
                                    >
                                        <EditOutlined />
                                    </button>

                                    <button
                                        className="delete-action"
                                        onClick={() =>
                                            handleDelete(user)
                                        }
                                        title="Delete user"
                                    >
                                        <DeleteOutlined />
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>


            {/* =================================================
               SYSTEM BREAKDOWN
               ================================================= */}

            <section className="admin-bottom-grid">


                <div className="admin-breakdown-panel">

                    <div className="panel-heading">

                        <div>
                            <span>
                                ACCESS STRUCTURE
                            </span>

                            <h3>
                                Role distribution
                            </h3>
                        </div>

                        <TeamOutlined />

                    </div>


                    <div className="role-bars">


                        <div className="role-bar-row">

                            <div className="role-bar-label">
                                <span>
                                    Administrators
                                </span>

                                <strong>
                                    {systemStats.admins}
                                </strong>
                            </div>

                            <div className="role-bar-track">

                                <div
                                    className="role-bar-fill admin-fill"
                                    style={{
                                        width: systemStats.users
                                            ? `${(
                                                systemStats.admins /
                                                systemStats.users
                                            ) * 100}%`
                                            : "0%"
                                    }}
                                />

                            </div>

                        </div>


                        <div className="role-bar-row">

                            <div className="role-bar-label">

                                <span>
                                    Managers
                                </span>

                                <strong>
                                    {systemStats.managers}
                                </strong>

                            </div>

                            <div className="role-bar-track">

                                <div
                                    className="role-bar-fill manager-fill"
                                    style={{
                                        width: systemStats.users
                                            ? `${(
                                                systemStats.managers /
                                                systemStats.users
                                            ) * 100}%`
                                            : "0%"
                                    }}
                                />

                            </div>

                        </div>


                        <div className="role-bar-row">

                            <div className="role-bar-label">

                                <span>
                                    Members
                                </span>

                                <strong>
                                    {systemStats.members}
                                </strong>

                            </div>

                            <div className="role-bar-track">

                                <div
                                    className="role-bar-fill member-fill"
                                    style={{
                                        width: systemStats.users
                                            ? `${(
                                                systemStats.members /
                                                systemStats.users
                                            ) * 100}%`
                                            : "0%"
                                    }}
                                />

                            </div>

                        </div>

                    </div>

                </div>


                <div className="admin-health-panel">

                    <div className="panel-heading">

                        <div>

                            <span>
                                WORKSPACE HEALTH
                            </span>

                            <h3>
                                System snapshot
                            </h3>

                        </div>

                        <SafetyOutlined />

                    </div>


                    <div className="health-list">

                        <div>

                            <span>
                                Projects
                            </span>

                            <strong>
                                {systemStats.projects}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Planning cycles
                            </span>

                            <strong>
                                {systemStats.sprints}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Active work
                            </span>

                            <strong>
                                {systemStats.activeTasks}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Completed work
                            </span>

                            <strong>
                                {systemStats.completedTasks}
                            </strong>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
               MODAL
               ================================================= */}

            {modalOpen && (

                <div
                    className="admin-modal-overlay"
                    onMouseDown={closeModal}
                >

                    <div
                        className="admin-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="admin-modal-header">

                            <div>

                                <span>
                                    ACCESS CONTROL
                                </span>

                                <h2>
                                    {editingUser
                                        ? "Edit user"
                                        : "Add user"}
                                </h2>

                            </div>

                            <button
                                className="admin-modal-close"
                                onClick={closeModal}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            className="admin-form"
                            onSubmit={handleSubmit}
                        >

                            <label>

                                Full Name

                                <input
                                    name="fullName"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                />

                            </label>


                            <div className="admin-form-grid">

                                <label>

                                    Username

                                    <input
                                        name="username"
                                        value={form.username}
                                        onChange={handleChange}
                                        placeholder="username"
                                    />

                                </label>


                                <label>

                                    Role

                                    <select
                                        name="role"
                                        value={form.role}
                                        onChange={handleChange}
                                    >

                                        <option value="MEMBER">
                                            Member
                                        </option>

                                        <option value="MANAGER">
                                            Manager
                                        </option>

                                        <option value="ADMIN">
                                            Administrator
                                        </option>

                                    </select>

                                </label>

                            </div>


                            <label>

                                Email Address

                                <input
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                />

                            </label>


                            <label>

                                {editingUser
                                    ? "New Password (optional)"
                                    : "Password"}

                                <input
                                    name="password"
                                    type="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder={
                                        editingUser
                                            ? "Leave blank to keep current password"
                                            : "Enter password"
                                    }
                                />

                            </label>


                            <div className="admin-form-actions">

                                <button
                                    type="button"
                                    className="admin-cancel"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="admin-save"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingUser
                                            ? "Save Changes"
                                            : "Create User"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );
}