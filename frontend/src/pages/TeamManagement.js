import React, { useEffect, useMemo, useState } from "react";
import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined,
    UserOutlined,
    UserSwitchOutlined
} from "@ant-design/icons";
import { Button, Input, Modal, Select, Spin, Empty, message } from "antd";

import api from "../services/api";
import "../styles/TeamManagement.css";

const normalizeRole = (role) =>
    String(role || "")
        .replace("ROLE_", "")
        .toUpperCase();

export default function TeamManagement() {

    const [teams, setTeams] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: "",
        managerId: "",
        memberIds: []
    });

    const loadData = async () => {

        setLoading(true);

        try {

            const [teamResponse, userResponse] = await Promise.all([
                api.get("/teams"),
                api.get("/users")
            ]);

            setTeams(Array.isArray(teamResponse.data) ? teamResponse.data : []);
            setUsers(Array.isArray(userResponse.data) ? userResponse.data : []);

        } catch (error) {

            console.error(error);

            message.error(
                error?.response?.data?.message ||
                "Unable to load team workspace."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const managers = useMemo(
        () =>
            users.filter(
                (user) => normalizeRole(user.role) === "MANAGER"
            ),
        [users]
    );

    const members = useMemo(
        () =>
            users.filter(
                (user) => normalizeRole(user.role) === "MEMBER"
            ),
        [users]
    );

    const filteredTeams = useMemo(() => {

        const query = search.trim().toLowerCase();

        if (!query) {
            return teams;
        }

        return teams.filter((team) =>
            `${team.name || ""} ${team.description || ""}`
                .toLowerCase()
                .includes(query)
        );

    }, [teams, search]);

    const openCreate = () => {

        setEditingTeam(null);

        setForm({
            name: "",
            description: "",
            managerId: "",
            memberIds: []
        });

        setModalOpen(true);
    };

    const openEdit = (team) => {

        setEditingTeam(team);

        setForm({
            name: team.name || "",
            description: team.description || "",
            managerId: "",
            memberIds: []
        });

        setModalOpen(true);
    };

    const handleSave = async () => {

        if (!form.name.trim()) {
            message.warning("Please enter a team name.");
            return;
        }

        setSaving(true);

        try {

            const payload = {
                name: form.name.trim(),
                description: form.description.trim()
            };

            if (editingTeam) {

                await api.put(
                    `/teams/${editingTeam.id}`,
                    payload
                );

                message.success("Team updated successfully.");

            } else {

                await api.post("/teams", payload);

                message.success("Team created successfully.");
            }

            setModalOpen(false);

            await loadData();

        } catch (error) {

            console.error(error);

            message.error(
                error?.response?.data?.message ||
                "Unable to save team."
            );

        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (team) => {

        Modal.confirm({
            title: "Delete this team?",
            content: `The "${team.name}" team will be removed.`,
            okText: "Delete",
            okType: "danger",
            cancelText: "Cancel",

            onOk: async () => {

                try {

                    await api.delete(`/teams/${team.id}`);

                    message.success("Team deleted successfully.");

                    await loadData();

                } catch (error) {

                    console.error(error);

                    message.error(
                        error?.response?.data?.message ||
                        "Unable to delete team."
                    );
                }
            }
        });
    };

    const getUserName = (user) =>
        user?.fullName ||
        user?.username ||
        "Workspace member";

    const getInitials = (name) =>
        String(name || "TM")
            .split(" ")
            .map((part) => part.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase();

    return (
        <div className="team-page">

            {/* HEADER */}

            <section className="team-header">

                <div>

                    <div className="team-eyebrow">
                        <TeamOutlined />
                        TEAM MANAGEMENT
                    </div>

                    <h1>Teams that move the work.</h1>

                    <p>
                        Organize your workspace into focused delivery groups.
                    </p>

                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openCreate}
                    className="team-create-button"
                >
                    Create team
                </Button>

            </section>


            {/* WORKSPACE SUMMARY */}

            <section className="team-summary">

                <div className="team-summary-main">

                    <span className="summary-label">
                        DELIVERY STRUCTURE
                    </span>

                    <strong>
                        {teams.length} {teams.length === 1 ? "team" : "teams"}
                    </strong>

                    <span>
                        {users.length} people available across the workspace
                    </span>

                </div>

                <div className="team-summary-side">

                    <div>
                        <UserSwitchOutlined />
                        <span>
                            {managers.length} managers
                        </span>
                    </div>

                    <div>
                        <UserOutlined />
                        <span>
                            {members.length} members
                        </span>
                    </div>

                </div>

            </section>


            {/* TOOLBAR */}

            <section className="team-toolbar">

                <Input
                    prefix={<SearchOutlined />}
                    placeholder="Search teams..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    allowClear
                    className="team-search"
                />

                <Button
                    icon={<ReloadOutlined />}
                    onClick={loadData}
                    loading={loading}
                >
                    Refresh
                </Button>

            </section>


            {/* TEAM AREA */}

            {loading ? (

                <div className="team-loading">
                    <Spin size="large" />
                    <span>Loading teams...</span>
                </div>

            ) : filteredTeams.length === 0 ? (

                <div className="team-empty">

                    <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                            search
                                ? "No teams match your search."
                                : "No teams have been created yet."
                        }
                    />

                    {!search && (
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openCreate}
                        >
                            Create your first team
                        </Button>
                    )}

                </div>

            ) : (

                <section className="team-grid">

                    {filteredTeams.map((team, index) => (

                        <article
                            className="team-card"
                            key={team.id}
                        >

                            {/* TEAM TOP */}

                            <div className="team-card-top">

                                <div className="team-number">
                                    {String(index + 1).padStart(2, "0")}
                                </div>

                                <div className="team-card-actions">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openEdit(team)
                                        }
                                        title="Edit team"
                                    >
                                        <EditOutlined />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDelete(team)
                                        }
                                        title="Delete team"
                                    >
                                        <DeleteOutlined />
                                    </button>

                                </div>

                            </div>


                            {/* TEAM IDENTITY */}

                            <div className="team-identity">

                                <div className="team-icon">
                                    <TeamOutlined />
                                </div>

                                <div>

                                    <h2>
                                        {team.name}
                                    </h2>

                                    <p>
                                        {team.description ||
                                            "Delivery team"}
                                    </p>

                                </div>

                            </div>


                            {/* TEAM STRUCTURE */}

                            <div className="team-structure">

                                <div className="structure-block">

                                    <span className="structure-label">
                                        <UserSwitchOutlined />
                                        TEAM MANAGER
                                    </span>

                                    <div className="person-placeholder">

                                        <div className="person-avatar">
                                            M
                                        </div>

                                        <div>
                                            <strong>
                                                Manager assignment
                                            </strong>

                                            <small>
                                                Available in workspace
                                            </small>
                                        </div>

                                    </div>

                                </div>


                                <div className="structure-divider" />


                                <div className="structure-block">

                                    <span className="structure-label">
                                        <UserOutlined />
                                        TEAM MEMBERS
                                    </span>

                                    <div className="member-preview">

                                        {members.slice(0, 4).map((user) => (

                                            <div
                                                className="member-avatar"
                                                key={user.id}
                                                title={getUserName(user)}
                                            >
                                                {getInitials(
                                                    getUserName(user)
                                                )}
                                            </div>

                                        ))}

                                        {members.length === 0 && (
                                            <span className="no-members">
                                                No members available
                                            </span>
                                        )}

                                    </div>

                                    {members.length > 0 && (
                                        <small>
                                            {members.length} workspace members available
                                        </small>
                                    )}

                                </div>

                            </div>


                            {/* TEAM FOOTER */}

                            <div className="team-card-footer">

                                <span>
                                    Team workspace
                                </span>

                                <span className="team-status">
                                    ACTIVE
                                </span>

                            </div>

                        </article>

                    ))}

                </section>
            )}


            {/* CREATE / EDIT MODAL */}

            <Modal
                open={modalOpen}
                title={
                    editingTeam
                        ? "Edit team"
                        : "Create a new team"
                }
                onCancel={() => setModalOpen(false)}
                onOk={handleSave}
                okText={
                    editingTeam
                        ? "Save changes"
                        : "Create team"
                }
                confirmLoading={saving}
                centered
            >

                <div className="team-form">

                    <label>
                        Team name
                    </label>

                    <Input
                        placeholder="Example: Frontend Team"
                        value={form.name}
                        onChange={(event) =>
                            setForm({
                                ...form,
                                name: event.target.value
                            })
                        }
                    />


                    <label>
                        Description
                    </label>

                    <Input.TextArea
                        rows={4}
                        placeholder="What does this team work on?"
                        value={form.description}
                        onChange={(event) =>
                            setForm({
                                ...form,
                                description: event.target.value
                            })
                        }
                    />


                    <div className="future-assignment-note">

                        <UserSwitchOutlined />

                        <div>

                            <strong>
                                Manager & member assignment
                            </strong>

                            <p>
                                The current backend stores team name and
                                description only. Assignment can be connected
                                after adding the team-member relationship.
                            </p>

                        </div>

                    </div>

                </div>

            </Modal>

        </div>
    );
}