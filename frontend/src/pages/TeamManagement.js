import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    UserOutlined,
    TeamOutlined,
    MailOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/TeamManagement.css";


const EMPTY_FORM = {
    fullName: "",
    username: "",
    email: "",
    password: "",
    role: "MEMBER"
};


export default function TeamManagement() {

    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);


    /* =====================================================
       NORMALIZE ROLE
       Supports both:
       ADMIN
       ROLE_ADMIN

       MANAGER
       ROLE_MANAGER

       MEMBER
       ROLE_MEMBER
       ===================================================== */

    const normalizeRole = (role) => {
        return String(role || "")
            .replace("ROLE_", "")
            .toUpperCase();
    };


    /* =====================================================
       LOAD TEAM MEMBERS
       ===================================================== */

    const loadUsers = useCallback(async () => {

        try {

            setLoading(true);

            const response = await api.get("/users");

            setUsers(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error(
                "Team loading error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Unable to load team members."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {
        loadUsers();
    }, [loadUsers]);


    /* =====================================================
       FILTER MEMBERS
       ===================================================== */

    const filteredUsers = useMemo(() => {

        const query = search.trim().toLowerCase();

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
       TEAM STATISTICS

       This is the important corrected section.

       Example:

       ADMIN + MEMBER

       Total   = 2
       Admins  = 1
       Members = 1
       ===================================================== */

    const teamStats = useMemo(() => {

        const total = users.length;

        const admins = users.filter(
            (user) =>
                normalizeRole(user?.role) === "ADMIN"
        ).length;

        const managers = users.filter(
            (user) =>
                normalizeRole(user?.role) === "MANAGER"
        ).length;

        const members = users.filter(
            (user) =>
                normalizeRole(user?.role) === "MEMBER"
        ).length;

        return {
            total,
            admins,
            managers,
            members
        };

    }, [users]);


    /* =====================================================
       OPEN CREATE MODAL
       ===================================================== */

    const openCreateModal = () => {

        setEditingUser(null);

        setForm({
            ...EMPTY_FORM
        });

        setModalOpen(true);
    };


    /* =====================================================
       OPEN EDIT MODAL
       ===================================================== */

    const openEditModal = (user) => {

        setEditingUser(user);

        setForm({
            fullName: user?.fullName || "",
            username: user?.username || "",
            email: user?.email || "",
            password: "",
            role: normalizeRole(user?.role) || "MEMBER"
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

        setForm((current) => ({
            ...current,
            [name]: value
        }));

    };


    /* =====================================================
       CREATE / UPDATE MEMBER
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

            await loadUsers();

        } catch (error) {

            console.error(
                "Team member save error:",
                error
            );

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to manage team members."
                    : error?.response?.data?.message ||
                      "Unable to save team member."
            );

        } finally {

            setSaving(false);

        }

    };


    /* =====================================================
       DELETE MEMBER
       ===================================================== */

    const handleDelete = async (user) => {

        const confirmed = window.confirm(
            `Remove "${user?.fullName || user?.username}" from the workspace?`
        );

        if (!confirmed) {
            return;
        }


        try {

            await api.delete(
                `/users/${user.id}`
            );

            await loadUsers();

        } catch (error) {

            console.error(
                "Team member delete error:",
                error
            );

            alert(
                error?.response?.status === 403
                    ? "You do not have permission to remove team members."
                    : error?.response?.data?.message ||
                      "Unable to remove team member."
            );

        }

    };


    /* =====================================================
       INITIALS
       ===================================================== */

    const getInitials = (user) => {

        const name =
            user?.fullName ||
            user?.username ||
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
            .slice(0, 2)
            .toUpperCase();

    };


    /* =====================================================
       DISPLAY NAME
       ===================================================== */

    const getDisplayName = (user) => {

        return (
            user?.fullName ||
            user?.username ||
            user?.email ||
            "Unnamed member"
        );

    };


    /* =====================================================
       ROLE LABEL
       ===================================================== */

    const getRoleLabel = (role) => {

        const normalizedRole =
            normalizeRole(role);


        switch (normalizedRole) {

            case "ADMIN":
                return "Administrator";

            case "MANAGER":
                return "Manager";

            case "MEMBER":
                return "Member";

            default:
                return role || "Member";

        }

    };


    /* =====================================================
       ROLE CSS CLASS
       ===================================================== */

    const getRoleClass = (role) => {

        const normalizedRole =
            normalizeRole(role);


        switch (normalizedRole) {

            case "ADMIN":
                return "team-role-admin";

            case "MANAGER":
                return "team-role-manager";

            case "MEMBER":
                return "team-role-member";

            default:
                return "team-role-member";

        }

    };


    /* =====================================================
       LOADING
       ===================================================== */

    if (loading) {

        return (

            <div className="team-loading">

                <div className="team-loading-symbol">
                    <TeamOutlined />
                </div>

                <h2>
                    Gathering your people...
                </h2>

                <p>
                    Preparing the workspace roster
                </p>

            </div>

        );

    }


    /* =====================================================
       PAGE
       ===================================================== */

    return (

        <div className="team-page">


            {/* =================================================
               INTRO
               ================================================= */}

            <section className="team-intro">

                <div className="team-intro-copy">

                    <div className="team-eyebrow">
                        WORKSPACE PEOPLE
                    </div>

                    <h1>
                        People behind the work.
                    </h1>

                    <p>
                        Keep your project team organised,
                        connected and ready to move work forward.
                    </p>

                </div>


                <div className="team-intro-action">

                    <button
                        className="team-refresh-button"
                        onClick={loadUsers}
                    >
                        <ReloadOutlined />
                        Refresh
                    </button>


                    <button
                        className="team-primary-button"
                        onClick={openCreateModal}
                    >
                        <PlusOutlined />
                        Add Member
                    </button>

                </div>

            </section>


            {/* =================================================
               TEAM SNAPSHOT
               ================================================= */}

            <section className="team-snapshot">

                <div className="team-snapshot-main">

                    <div className="snapshot-icon">
                        <TeamOutlined />
                    </div>

                    <div>

                        <span className="snapshot-label">
                            WORKSPACE ROSTER
                        </span>

                        <strong>
                            {teamStats.total}
                        </strong>

                        <p>
                            people currently in your workspace
                        </p>

                    </div>

                </div>


                <div className="snapshot-breakdown">


                    {/* ADMIN */}

                    <div className="snapshot-item">

                        <span className="snapshot-dot admin-dot" />

                        <div>

                            <strong>
                                {teamStats.admins}
                            </strong>

                            <span>
                                Admins
                            </span>

                        </div>

                    </div>


                    {/* MANAGER */}

                    <div className="snapshot-item">

                        <span className="snapshot-dot manager-dot" />

                        <div>

                            <strong>
                                {teamStats.managers}
                            </strong>

                            <span>
                                Managers
                            </span>

                        </div>

                    </div>


                    {/* MEMBER */}

                    <div className="snapshot-item">

                        <span className="snapshot-dot member-dot" />

                        <div>

                            <strong>
                                {teamStats.members}
                            </strong>

                            <span>
                                Members
                            </span>

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
               SEARCH / FILTER
               ================================================= */}

            <section className="team-toolbar">

                <div className="team-search">

                    <SearchOutlined />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search people by name, username or email..."
                    />

                </div>


                <div className="team-role-filters">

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
                        Everyone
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
                        Managers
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
                        Members
                    </button>

                </div>

            </section>


            {/* =================================================
               PEOPLE SECTION
               ================================================= */}

            <section className="people-section">

                <div className="people-section-heading">

                    <div>

                        <span className="team-eyebrow">
                            TEAM ROSTER
                        </span>

                        <h2>
                            Your people
                        </h2>

                    </div>


                    <span className="people-result-count">

                        {filteredUsers.length}

                        {" "}

                        {filteredUsers.length === 1
                            ? "person"
                            : "people"}

                    </span>

                </div>


                {filteredUsers.length === 0 ? (

                    <div className="team-empty">

                        <div className="team-empty-icon">
                            <UserOutlined />
                        </div>

                        <h3>
                            No people found
                        </h3>

                        <p>
                            Try changing your search or role filter.
                        </p>

                    </div>

                ) : (

                    <div className="people-list">

                        {filteredUsers.map((user) => (

                            <article
                                className="person-row"
                                key={user.id}
                            >


                                {/* AVATAR */}

                                <div
                                    className={`person-avatar ${getRoleClass(
                                        user?.role
                                    )}`}
                                >
                                    {getInitials(user)}
                                </div>


                                {/* DETAILS */}

                                <div className="person-main">

                                    <div className="person-name-line">

                                        <h3>
                                            {getDisplayName(user)}
                                        </h3>


                                        <span
                                            className={`team-role-badge ${getRoleClass(
                                                user?.role
                                            )}`}
                                        >
                                            {getRoleLabel(
                                                user?.role
                                            )}
                                        </span>

                                    </div>


                                    <div className="person-meta">

                                        <span>
                                            @
                                            {user?.username ||
                                                "username"}
                                        </span>


                                        <span className="meta-separator">
                                            •
                                        </span>


                                        <span>

                                            <MailOutlined />

                                            {user?.email ||
                                                "No email"}

                                        </span>

                                    </div>

                                </div>


                                {/* ACTIONS */}

                                <div className="person-actions">

                                    <button
                                        className="person-edit"
                                        onClick={() =>
                                            openEditModal(user)
                                        }
                                        title="Edit member"
                                    >
                                        <EditOutlined />
                                    </button>


                                    <button
                                        className="person-delete"
                                        onClick={() =>
                                            handleDelete(user)
                                        }
                                        title="Remove member"
                                    >
                                        <DeleteOutlined />
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </section>


            {/* =================================================
               MODAL
               ================================================= */}

            {modalOpen && (

                <div
                    className="team-modal-overlay"
                    onMouseDown={closeModal}
                >

                    <div
                        className="team-modal"
                        onMouseDown={(event) =>
                            event.stopPropagation()
                        }
                    >


                        {/* MODAL HEADER */}

                        <div className="team-modal-header">

                            <div>

                                <span>
                                    WORKSPACE MEMBER
                                </span>

                                <h2>

                                    {editingUser
                                        ? "Edit member"
                                        : "Add a new member"}

                                </h2>

                            </div>


                            <button
                                className="team-modal-close"
                                onClick={closeModal}
                            >
                                ×
                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            onSubmit={handleSubmit}
                            className="team-form"
                        >


                            {/* FULL NAME */}

                            <label>

                                Full Name

                                <input
                                    name="fullName"
                                    type="text"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                />

                            </label>


                            {/* USERNAME + ROLE */}

                            <div className="team-form-grid">

                                <label>

                                    Username

                                    <input
                                        name="username"
                                        type="text"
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


                            {/* EMAIL */}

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


                            {/* PASSWORD */}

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


                            {/* ACTIONS */}

                            <div className="team-form-actions">

                                <button
                                    type="button"
                                    className="team-modal-cancel"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="team-modal-save"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Saving..."
                                        : editingUser
                                            ? "Save Changes"
                                            : "Add Member"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );
}