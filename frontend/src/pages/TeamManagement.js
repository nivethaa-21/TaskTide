import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    UserOutlined,
    SearchOutlined,
    ReloadOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined,
    SafetyOutlined,
    CrownOutlined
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
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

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
            console.error("Team loading error:", error);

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

    const filteredUsers = useMemo(() => {
        const value = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !value ||
                String(user?.fullName || "")
                    .toLowerCase()
                    .includes(value) ||
                String(user?.username || "")
                    .toLowerCase()
                    .includes(value) ||
                String(user?.email || "")
                    .toLowerCase()
                    .includes(value);

            const matchesRole =
                roleFilter === "ALL" ||
                String(user?.role || "")
                    .toUpperCase() === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const adminCount = users.filter(
        (user) =>
            String(user?.role || "").toUpperCase() ===
            "ADMIN"
    ).length;

    const managerCount = users.filter(
        (user) =>
            String(user?.role || "").toUpperCase() ===
            "MANAGER"
    ).length;

    const memberCount = users.filter(
        (user) =>
            String(user?.role || "").toUpperCase() ===
            "MEMBER"
    ).length;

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
        const { name, value } = event.target;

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

        if (!editingUser && !form.password.trim()) {
            alert("Please enter a password.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                fullName: form.fullName.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                role: form.role
            };

            if (form.password.trim()) {
                payload.password = form.password;
            }

            if (editingUser) {
                await api.put(
                    `/users/${editingUser.id}`,
                    payload
                );

                alert("Team member updated successfully.");
            } else {
                await api.post("/users", payload);

                alert("Team member created successfully.");
            }

            closeModal();
            await loadUsers();
        } catch (error) {
            console.error("Team save error:", error);

            if (error?.response?.status === 403) {
                alert(
                    "You do not have permission to perform this action."
                );
            } else {
                alert(
                    error?.response?.data?.message ||
                    "Unable to save team member."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Delete ${user?.fullName || user?.username || "this user"}?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/users/${user.id}`);

            alert("Team member deleted successfully.");

            await loadUsers();
        } catch (error) {
            console.error("Team delete error:", error);

            if (error?.response?.status === 403) {
                alert(
                    "You do not have permission to delete users."
                );
            } else {
                alert(
                    error?.response?.data?.message ||
                    "Unable to delete team member."
                );
            }
        }
    };

    const getInitials = (user) => {
        const name =
            user?.fullName ||
            user?.username ||
            user?.email ||
            "U";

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

        return name.substring(0, 2).toUpperCase();
    };

    const getRoleClass = (role) => {
        const value = String(role || "MEMBER")
            .toLowerCase();

        return `role-${value}`;
    };

    return (
        <div className="tasktide-team-page">

            {/* HEADER */}

            <div className="team-page-header">

                <div className="team-heading">

                    <div className="team-eyebrow">
                        WORKSPACE PEOPLE
                    </div>

                    <h1>
                        Team Management
                    </h1>

                    <p>
                        Manage the people who plan,
                        build and deliver work in
                        your TaskTide workspace.
                    </p>

                </div>

                <div className="team-header-actions">

                    <button
                        className="team-refresh-button"
                        onClick={loadUsers}
                        disabled={loading}
                    >
                        <ReloadOutlined />
                        Refresh
                    </button>

                    <button
                        className="team-add-button"
                        onClick={openCreateModal}
                    >
                        <PlusOutlined />
                        Add member
                    </button>

                </div>

            </div>


            {/* ROLE SUMMARY */}

            <section className="team-summary">

                <div className="team-summary-intro">
                    <TeamOutlined />

                    <div>
                        <strong>
                            Your workspace
                        </strong>

                        <span>
                            {users.length} people
                            currently registered
                        </span>
                    </div>
                </div>


                <div className="team-role-summary">

                    <button
                        className={
                            roleFilter === "ALL"
                                ? "summary-role active"
                                : "summary-role"
                        }
                        onClick={() =>
                            setRoleFilter("ALL")
                        }
                    >
                        <strong>
                            {users.length}
                        </strong>

                        <span>
                            All
                        </span>
                    </button>


                    <button
                        className={
                            roleFilter === "ADMIN"
                                ? "summary-role active"
                                : "summary-role"
                        }
                        onClick={() =>
                            setRoleFilter("ADMIN")
                        }
                    >
                        <CrownOutlined />

                        <strong>
                            {adminCount}
                        </strong>

                        <span>
                            Admin
                        </span>
                    </button>


                    <button
                        className={
                            roleFilter === "MANAGER"
                                ? "summary-role active"
                                : "summary-role"
                        }
                        onClick={() =>
                            setRoleFilter("MANAGER")
                        }
                    >
                        <SafetyOutlined />

                        <strong>
                            {managerCount}
                        </strong>

                        <span>
                            Managers
                        </span>
                    </button>


                    <button
                        className={
                            roleFilter === "MEMBER"
                                ? "summary-role active"
                                : "summary-role"
                        }
                        onClick={() =>
                            setRoleFilter("MEMBER")
                        }
                    >
                        <UserOutlined />

                        <strong>
                            {memberCount}
                        </strong>

                        <span>
                            Members
                        </span>
                    </button>

                </div>

            </section>


            {/* TOOLBAR */}

            <section className="team-toolbar">

                <div className="team-search">

                    <SearchOutlined />

                    <input
                        type="text"
                        placeholder="Search by name, username or email..."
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

            </section>


            {/* MEMBERS */}

            <section className="team-members-section">

                <div className="team-section-heading">

                    <div>
                        <span>
                            DIRECTORY
                        </span>

                        <h2>
                            Team members
                        </h2>
                    </div>

                    <strong>
                        {filteredUsers.length}
                    </strong>

                </div>


                {loading ? (

                    <div className="team-loading">

                        <div className="team-loading-mark">
                            T
                        </div>

                        <strong>
                            Loading team...
                        </strong>

                        <span>
                            Getting the latest workspace members.
                        </span>

                    </div>

                ) : filteredUsers.length === 0 ? (

                    <div className="team-empty">

                        <div className="team-empty-icon">
                            <TeamOutlined />
                        </div>

                        <h3>
                            No members found
                        </h3>

                        <p>
                            Try changing your search or
                            role filter.
                        </p>

                    </div>

                ) : (

                    <div className="team-member-list">

                        {filteredUsers.map((user) => (

                            <article
                                className="team-member-card"
                                key={user.id}
                            >

                                <div className="member-identity">

                                    <div className="member-avatar">
                                        {getInitials(user)}
                                    </div>

                                    <div className="member-name-block">

                                        <h3>
                                            {user?.fullName ||
                                                user?.username ||
                                                "Unnamed user"}
                                        </h3>

                                        <span>
                                            @{user?.username ||
                                                "unknown"}
                                        </span>

                                    </div>

                                </div>


                                <div className="member-email">

                                    <span>
                                        EMAIL
                                    </span>

                                    <strong>
                                        {user?.email ||
                                            "No email"}
                                    </strong>

                                </div>


                                <div className="member-role">

                                    <span>
                                        ROLE
                                    </span>

                                    <div
                                        className={`role-badge ${getRoleClass(
                                            user?.role
                                        )}`}
                                    >
                                        {user?.role ||
                                            "MEMBER"}
                                    </div>

                                </div>


                                <div className="member-actions">

                                    <button
                                        className="member-edit"
                                        onClick={() =>
                                            openEditModal(
                                                user
                                            )
                                        }
                                        title="Edit member"
                                    >
                                        <EditOutlined />
                                    </button>

                                    <button
                                        className="member-delete"
                                        onClick={() =>
                                            handleDelete(
                                                user
                                            )
                                        }
                                        title="Delete member"
                                    >
                                        <DeleteOutlined />
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </section>


            {/* MODAL */}

            {modalOpen && (

                <div
                    className="team-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeModal();
                        }
                    }}
                >

                    <div className="team-modal">

                        <div className="team-modal-header">

                            <div>

                                <span>
                                    {editingUser
                                        ? "EDIT MEMBER"
                                        : "NEW MEMBER"}
                                </span>

                                <h2>
                                    {editingUser
                                        ? "Update team member"
                                        : "Add team member"}
                                </h2>

                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                            >
                                ×
                            </button>

                        </div>


                        <form
                            onSubmit={handleSubmit}
                            className="team-form"
                        >

                            <div className="team-form-grid">

                                <div className="team-form-field">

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


                                <div className="team-form-field">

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


                                <div className="team-form-field full">

                                    <label>
                                        Email address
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


                                <div className="team-form-field">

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


                                <div className="team-form-field">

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


                            <div className="team-modal-actions">

                                <button
                                    type="button"
                                    className="team-cancel"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="team-save"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingUser
                                            ? "Update member"
                                            : "Create member"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}