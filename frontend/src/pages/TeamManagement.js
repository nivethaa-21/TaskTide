import React, { useEffect, useMemo, useState } from "react";
import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined,
    UserAddOutlined,
    UserDeleteOutlined
} from "@ant-design/icons";
import {
    Button,
    Input,
    Modal,
    Spin,
    Empty,
    Select,
    message,
    Tag
} from "antd";

import api from "../services/api";
import "../styles/TeamManagement.css";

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
        description: ""
    });

    const [memberModalOpen, setMemberModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState(null);

    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("MEMBER");

    const [teamMembers, setTeamMembers] = useState([]);
    const [membersLoading, setMembersLoading] = useState(false);

    // --------------------------------------------------
    // LOAD TEAMS
    // --------------------------------------------------

    const loadTeams = async () => {

        try {

            setLoading(true);

            const response = await api.get("/teams");

            setTeams(Array.isArray(response.data) ? response.data : []);

        } catch (error) {

            console.error("Unable to load teams:", error);

            message.error("Unable to load teams.");

        } finally {

            setLoading(false);
        }
    };

    // --------------------------------------------------
    // LOAD USERS
    // --------------------------------------------------

    const loadUsers = async () => {

        try {

            const response = await api.get("/users");

            setUsers(Array.isArray(response.data) ? response.data : []);

        } catch (error) {

            console.error("Unable to load users:", error);

            message.error("Unable to load users.");
        }
    };

    useEffect(() => {

        loadTeams();
        loadUsers();

    }, []);

    // --------------------------------------------------
    // SEARCH
    // --------------------------------------------------

    const filteredTeams = useMemo(() => {

        const value = search.trim().toLowerCase();

        if (!value) {
            return teams;
        }

        return teams.filter((team) =>
            `${team.name || ""} ${team.description || ""}`
                .toLowerCase()
                .includes(value)
        );

    }, [teams, search]);

    // --------------------------------------------------
    // CREATE TEAM
    // --------------------------------------------------

    const openCreate = () => {

        setEditingTeam(null);

        setForm({
            name: "",
            description: ""
        });

        setModalOpen(true);
    };

    // --------------------------------------------------
    // EDIT TEAM
    // --------------------------------------------------

    const openEdit = (team) => {

        setEditingTeam(team);

        setForm({
            name: team.name || "",
            description: team.description || ""
        });

        setModalOpen(true);
    };

    // --------------------------------------------------
    // SAVE TEAM
    // --------------------------------------------------

    const handleSave = async () => {

        if (!form.name.trim()) {

            message.warning("Please enter a team name.");

            return;
        }

        try {

            setSaving(true);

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

            await loadTeams();

        } catch (error) {

            console.error("Unable to save team:", error);

            message.error("Unable to save team.");

        } finally {

            setSaving(false);
        }
    };

    // --------------------------------------------------
    // DELETE TEAM
    // --------------------------------------------------

    const handleDelete = (team) => {

        Modal.confirm({

            title: "Delete this team?",

            content:
                `The team "${team.name}" will be permanently removed.`,

            okText: "Delete",

            okType: "danger",

            cancelText: "Cancel",

            onOk: async () => {

                try {

                    await api.delete(`/teams/${team.id}`);

                    message.success("Team deleted successfully.");

                    await loadTeams();

                } catch (error) {

                    console.error("Unable to delete team:", error);

                    message.error("Unable to delete team.");
                }
            }
        });
    };

    // --------------------------------------------------
    // OPEN MEMBER MANAGER
    // --------------------------------------------------

    const openMemberManager = async (team) => {

        setSelectedTeam(team);

        setSelectedUser(null);

        setSelectedRole("MEMBER");

        setMemberModalOpen(true);

        await loadTeamMembers(team.id);
    };

    // --------------------------------------------------
    // LOAD TEAM MEMBERS
    // --------------------------------------------------

    const loadTeamMembers = async (teamId) => {

        try {

            setMembersLoading(true);

            const response = await api.get(
                `/team-members/team/${teamId}`
            );

            setTeamMembers(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error(
                "Unable to load team members:",
                error
            );

            message.error("Unable to load team members.");

        } finally {

            setMembersLoading(false);
        }
    };

    // --------------------------------------------------
    // ADD MEMBER
    // --------------------------------------------------

    const handleAddMember = async () => {

        if (!selectedUser || !selectedTeam) {

            message.warning("Select a user first.");

            return;
        }

        try {

            const payload = {

                team: {
                    id: selectedTeam.id
                },

                user: {
                    id: selectedUser
                },

                memberRole: selectedRole
            };

            await api.post(
                "/team-members",
                payload
            );

            message.success("Member added successfully.");

            setSelectedUser(null);

            await loadTeamMembers(selectedTeam.id);

        } catch (error) {

            console.error(
                "Unable to add team member:",
                error
            );

            message.error("Unable to add team member.");
        }
    };

    // --------------------------------------------------
    // DELETE MEMBER
    // --------------------------------------------------

    const handleDeleteMember = async (member) => {

        try {

            await api.delete(
                `/team-members/${member.id}`
            );

            message.success("Member removed.");

            await loadTeamMembers(selectedTeam.id);

        } catch (error) {

            console.error(
                "Unable to remove member:",
                error
            );

            message.error("Unable to remove member.");
        }
    };

    // --------------------------------------------------
    // AVAILABLE USERS
    // --------------------------------------------------

    const availableUsers = users.filter((user) => {

        return !teamMembers.some(
            (member) => member.userId === user.id
        );

    });

    const teamLead = teamMembers.find(
        (member) => member.memberRole === "LEAD"
    );

    const regularMembers = teamMembers.filter(
        (member) => member.memberRole !== "LEAD"
    );

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <div className="team-page">

            <div className="team-page-header">

                <div>

                    <div className="team-eyebrow">
                        WORKSPACE STRUCTURE
                    </div>

                    <h1>Teams</h1>

                    <p>
                        Organise people around focused delivery groups.
                    </p>

                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openCreate}
                >
                    New Team
                </Button>

            </div>

            <div className="team-toolbar">

                <Input
                    prefix={<SearchOutlined />}
                    placeholder="Search teams..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    allowClear
                />

                <Button
                    icon={<ReloadOutlined />}
                    onClick={loadTeams}
                >
                    Refresh
                </Button>

            </div>

            {loading ? (

                <div className="team-loading">
                    <Spin size="large" />
                </div>

            ) : filteredTeams.length === 0 ? (

                <Empty
                    description={
                        search
                            ? "No teams match your search"
                            : "No teams created yet"
                    }
                />

            ) : (

                <div className="team-grid">

                    {filteredTeams.map((team, index) => (

                        <div
                            className="team-card"
                            key={team.id}
                        >

                            <div className="team-card-number">
                                {String(index + 1).padStart(2, "0")}
                            </div>

                            <div className="team-card-icon">
                                <TeamOutlined />
                            </div>

                            <div className="team-card-content">

                                <h3>{team.name}</h3>

                                <p>
                                    {team.description ||
                                        "No description provided."}
                                </p>

                                <div className="team-members-preview">

                                    <span>
                                        {teamLead
                                            ? ""
                                            : ""}
                                    </span>

                                </div>

                            </div>

                            <div className="team-card-actions">

                                <Button
                                    type="text"
                                    icon={<UserAddOutlined />}
                                    onClick={() =>
                                        openMemberManager(team)
                                    }
                                >
                                    Members
                                </Button>

                                <Button
                                    type="text"
                                    icon={<EditOutlined />}
                                    onClick={() =>
                                        openEdit(team)
                                    }
                                />

                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() =>
                                        handleDelete(team)
                                    }
                                />

                            </div>

                        </div>

                    ))}

                </div>
            )}

            {/* CREATE / EDIT TEAM */}

            <Modal
                title={
                    editingTeam
                        ? "Edit Team"
                        : "Create Team"
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleSave}
                okText={
                    editingTeam
                        ? "Save Changes"
                        : "Create Team"
                }
                confirmLoading={saving}
            >

                <div className="team-form">

                    <label>Team Name</label>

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

                    <label>Description</label>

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

                </div>

            </Modal>

            {/* TEAM MEMBERS */}

            <Modal
                title={
                    selectedTeam
                        ? `${selectedTeam.name} — People`
                        : "Team Members"
                }
                open={memberModalOpen}
                onCancel={() =>
                    setMemberModalOpen(false)
                }
                footer={null}
                width={620}
            >

                {membersLoading ? (

                    <div className="team-loading">
                        <Spin />
                    </div>

                ) : (

                    <>

                        <div className="member-add-section">

                            <div className="member-add-title">
                                Add someone to this team
                            </div>

                            <div className="member-add-row">

                                <Select
                                    showSearch
                                    value={selectedUser}
                                    placeholder="Select person"
                                    optionFilterProp="label"
                                    onChange={setSelectedUser}
                                    options={availableUsers.map(
                                        (user) => ({
                                            value: user.id,
                                            label:
                                                user.fullName ||
                                                user.username
                                        })
                                    )}
                                    style={{
                                        flex: 1
                                    }}
                                />

                                <Select
                                    value={selectedRole}
                                    onChange={setSelectedRole}
                                    options={[
                                        {
                                            value: "LEAD",
                                            label: "Team Lead"
                                        },
                                        {
                                            value: "MEMBER",
                                            label: "Team Member"
                                        }
                                    ]}
                                    style={{
                                        width: 150
                                    }}
                                />

                                <Button
                                    type="primary"
                                    onClick={handleAddMember}
                                    icon={<UserAddOutlined />}
                                >
                                    Add
                                </Button>

                            </div>

                        </div>

                        <div className="team-people-section">

                            <div className="people-heading">
                                Team Lead
                            </div>

                            {teamLead ? (

                                <div className="person-row">

                                    <div className="person-avatar">
                                        {teamLead.userName
                                            ?.charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="person-name">
                                        {teamLead.userName}
                                    </div>

                                    <Tag>
                                        LEAD
                                    </Tag>

                                    <Button
                                        type="text"
                                        danger
                                        icon={
                                            <UserDeleteOutlined />
                                        }
                                        onClick={() =>
                                            handleDeleteMember(
                                                teamLead
                                            )
                                        }
                                    />

                                </div>

                            ) : (

                                <div className="people-empty">
                                    No team lead assigned.
                                </div>

                            )}

                            <div className="people-heading">
                                Team Members
                            </div>

                            {regularMembers.length > 0 ? (

                                regularMembers.map((member) => (

                                    <div
                                        className="person-row"
                                        key={member.id}
                                    >

                                        <div className="person-avatar">
                                            {member.userName
                                                ?.charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="person-name">
                                            {member.userName}
                                        </div>

                                        <Button
                                            type="text"
                                            danger
                                            icon={
                                                <UserDeleteOutlined />
                                            }
                                            onClick={() =>
                                                handleDeleteMember(
                                                    member
                                                )
                                            }
                                        />

                                    </div>

                                ))

                            ) : (

                                <div className="people-empty">
                                    No members assigned yet.
                                </div>

                            )}

                        </div>

                    </>
                )}

            </Modal>

        </div>
    );
}