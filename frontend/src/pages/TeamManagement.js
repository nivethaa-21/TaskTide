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

    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: ""
    });

    const [peopleModalOpen, setPeopleModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState(null);

    const [teamMembers, setTeamMembers] = useState([]);
    const [membersLoading, setMembersLoading] = useState(false);

    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("MEMBER");

    /* =====================================================
       LOAD TEAMS
    ===================================================== */

    const loadTeams = async () => {

        try {

            setLoading(true);

            const response = await api.get("/teams");

            setTeams(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error("Load teams error:", error);

            message.error("Unable to load teams.");

        } finally {

            setLoading(false);
        }
    };

    /* =====================================================
       LOAD USERS
    ===================================================== */

    const loadUsers = async () => {

        try {

            const response = await api.get("/users");

            setUsers(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error("Load users error:", error);

            message.error("Unable to load users.");
        }
    };

    useEffect(() => {

        loadTeams();
        loadUsers();

    }, []);

    /* =====================================================
       SEARCH
    ===================================================== */

    const filteredTeams = useMemo(() => {

        const keyword = search.trim().toLowerCase();

        if (!keyword) {
            return teams;
        }

        return teams.filter((team) => {

            const name = String(team.name || "").toLowerCase();

            const description =
                String(team.description || "").toLowerCase();

            return (
                name.includes(keyword) ||
                description.includes(keyword)
            );
        });

    }, [teams, search]);

    /* =====================================================
       CREATE TEAM
    ===================================================== */

    const openCreate = () => {

        setEditingTeam(null);

        setForm({
            name: "",
            description: ""
        });

        setTeamModalOpen(true);
    };

    /* =====================================================
       EDIT TEAM
    ===================================================== */

    const openEdit = (team) => {

        setEditingTeam(team);

        setForm({
            name: team.name || "",
            description: team.description || ""
        });

        setTeamModalOpen(true);
    };

    /* =====================================================
       SAVE TEAM
    ===================================================== */

    const handleSaveTeam = async () => {

        const teamName = form.name.trim();

        if (!teamName) {

            message.warning("Please enter a team name.");

            return;
        }

        try {

            setSaving(true);

            const payload = {
                name: teamName,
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

            setTeamModalOpen(false);

            await loadTeams();

        } catch (error) {

            console.error("Save team error:", error);

            message.error("Unable to save team.");

        } finally {

            setSaving(false);
        }
    };

    /* =====================================================
       DELETE TEAM
    ===================================================== */

    const handleDeleteTeam = (team) => {

        Modal.confirm({

            title: "Delete this team?",

            content:
                `The team "${team.name}" will be permanently deleted.`,

            okText: "Delete",

            okType: "danger",

            cancelText: "Cancel",

            onOk: async () => {

                try {

                    await api.delete(`/teams/${team.id}`);

                    message.success("Team deleted successfully.");

                    await loadTeams();

                } catch (error) {

                    console.error("Delete team error:", error);

                    message.error("Unable to delete team.");
                }
            }
        });
    };

    /* =====================================================
       LOAD TEAM MEMBERS
    ===================================================== */

    const loadTeamMembers = async (teamId) => {

        try {

            setMembersLoading(true);

            const response = await api.get(
                `/team-members/team/${teamId}`
            );

            const members = Array.isArray(response.data)
                ? response.data
                : [];

            setTeamMembers(members);

        } catch (error) {

            console.error("Load team members error:", error);

            setTeamMembers([]);

            message.error("Unable to load team members.");

        } finally {

            setMembersLoading(false);
        }
    };

    /* =====================================================
       OPEN PEOPLE MODAL
    ===================================================== */

    const openPeopleModal = async (team) => {

        setSelectedTeam(team);

        setSelectedUser(null);

        setSelectedRole("MEMBER");

        setTeamMembers([]);

        setPeopleModalOpen(true);

        await loadTeamMembers(team.id);
    };

    /* =====================================================
       ADD TEAM MEMBER
    ===================================================== */

    const handleAddMember = async () => {

        if (!selectedTeam) {

            message.error("No team selected.");

            return;
        }

        if (!selectedUser) {

            message.warning("Please select a person.");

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

            console.log("Adding team member:", payload);

            await api.post(
                "/team-members",
                payload
            );

            message.success(
                selectedRole === "LEAD"
                    ? "Team lead assigned."
                    : "Team member added."
            );

            setSelectedUser(null);

            await loadTeamMembers(selectedTeam.id);

        } catch (error) {

            console.error(
                "Add team member error:",
                error
            );

            console.error(
                "Server response:",
                error?.response?.data
            );

            message.error(
                error?.response?.data?.message ||
                "Unable to add this person."
            );
        }
    };

    /* =====================================================
       REMOVE TEAM MEMBER
    ===================================================== */

    const handleRemoveMember = (member) => {

        Modal.confirm({

            title: "Remove this person?",

            content:
                `${member.userName || "This person"} will be removed from the team.`,

            okText: "Remove",

            okType: "danger",

            cancelText: "Cancel",

            onOk: async () => {

                try {

                    await api.delete(
                        `/team-members/${member.id}`
                    );

                    message.success("Person removed.");

                    await loadTeamMembers(
                        selectedTeam.id
                    );

                } catch (error) {

                    console.error(
                        "Remove member error:",
                        error
                    );

                    message.error(
                        "Unable to remove person."
                    );
                }
            }
        });
    };

    /* =====================================================
       TEAM LEAD
    ===================================================== */

    const teamLead = teamMembers.find(
        (member) =>
            String(member.memberRole).toUpperCase() === "LEAD"
    );

    /* =====================================================
       REGULAR MEMBERS
    ===================================================== */

    const regularMembers = teamMembers.filter(
        (member) =>
            String(member.memberRole).toUpperCase() !== "LEAD"
    );

    /* =====================================================
       USERS AVAILABLE FOR THIS TEAM
    ===================================================== */

    const availableUsers = users.filter((user) => {

        return !teamMembers.some((member) => {

            return Number(member.userId) === Number(user.id);

        });

    });

    /* =====================================================
       USER LABEL
    ===================================================== */

    const getUserName = (user) => {

        return (
            user.fullName ||
            user.username ||
            user.email ||
            "Unknown User"
        );
    };

    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div className="team-page">

            {/* HEADER */}

            <div className="team-page-header">

                <div>

                    <div className="team-eyebrow">
                        WORKSPACE STRUCTURE
                    </div>

                    <h1>Teams</h1>

                    <p>
                        Build focused delivery groups and assign people to them.
                    </p>

                </div>

                <Button
                    className="team-create-button"
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openCreate}
                >
                    New Team
                </Button>

            </div>

            {/* TOOLBAR */}

            <div className="team-toolbar">

                <Input
                    className="team-search"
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

            {/* TEAM LIST */}

            {loading ? (

                <div className="team-loading">
                    <Spin size="large" />
                    <span>Loading teams...</span>
                </div>

            ) : filteredTeams.length === 0 ? (

                <div className="team-empty">

                    <TeamOutlined />

                    <span>
                        {search
                            ? "No teams match your search."
                            : "No teams created yet."}
                    </span>

                    {!search && (
                        <Button
                            type="primary"
                            onClick={openCreate}
                            icon={<PlusOutlined />}
                        >
                            Create your first team
                        </Button>
                    )}

                </div>

            ) : (

                <div className="team-grid">

                    {filteredTeams.map((team, index) => (

                        <div
                            className="team-card"
                            key={team.id}
                        >

                            <div className="team-number">
                                {String(index + 1).padStart(2, "0")}
                            </div>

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
                                            "No description provided."}
                                    </p>

                                </div>

                            </div>

                            <div className="team-card-actions">

                                <Button
                                    type="text"
                                    icon={<UserAddOutlined />}
                                    onClick={() =>
                                        openPeopleModal(team)
                                    }
                                >
                                    People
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
                                        handleDeleteTeam(team)
                                    }
                                />

                            </div>

                        </div>

                    ))}

                </div>
            )}

            {/* =================================================
                CREATE / EDIT TEAM MODAL
            ================================================= */}

            <Modal
                title={
                    editingTeam
                        ? "Edit Team"
                        : "Create Team"
                }
                open={teamModalOpen}
                onCancel={() =>
                    setTeamModalOpen(false)
                }
                onOk={handleSaveTeam}
                okText={
                    editingTeam
                        ? "Save Changes"
                        : "Create Team"
                }
                confirmLoading={saving}
            >

                <div className="team-form">

                    <label>
                        Team Name
                    </label>

                    <Input
                        value={form.name}
                        placeholder="Example: Frontend Team"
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
                        value={form.description}
                        placeholder="Describe what this team works on."
                        onChange={(event) =>
                            setForm({
                                ...form,
                                description: event.target.value
                            })
                        }
                    />

                </div>

            </Modal>

            {/* =================================================
                PEOPLE MODAL
            ================================================= */}

            <Modal
                className="people-modal"
                title={
                    selectedTeam
                        ? `${selectedTeam.name} · People`
                        : "Team People"
                }
                open={peopleModalOpen}
                onCancel={() =>
                    setPeopleModalOpen(false)
                }
                footer={null}
                width={650}
            >

                {membersLoading ? (

                    <div className="team-loading small">
                        <Spin />
                        <span>Loading people...</span>
                    </div>

                ) : (

                    <>

                        {/* ADD PERSON */}

                        <div className="member-add-section">

                            <div className="member-add-title">
                                Add people
                            </div>

                            <div className="member-add-row">

                                <Select
                                    className="member-user-select"
                                    showSearch
                                    allowClear
                                    value={selectedUser}
                                    placeholder="Choose a person"
                                    optionFilterProp="label"
                                    onChange={(value) =>
                                        setSelectedUser(value)
                                    }
                                    options={availableUsers.map(
                                        (user) => ({
                                            value: user.id,
                                            label: getUserName(user)
                                        })
                                    )}
                                />

                                <Select
                                    className="member-role-select"
                                    value={selectedRole}
                                    onChange={setSelectedRole}
                                    options={[
                                        {
                                            value: "MEMBER",
                                            label: "Team Member"
                                        },
                                        {
                                            value: "LEAD",
                                            label: "Team Lead"
                                        }
                                    ]}
                                />

                                <Button
                                    className="member-add-button"
                                    type="primary"
                                    icon={<UserAddOutlined />}
                                    onClick={handleAddMember}
                                >
                                    Add
                                </Button>

                            </div>

                        </div>

                        {/* CURRENT PEOPLE */}

                        <div className="team-people-section">

                            {/* LEAD */}

                            <div className="people-heading">
                                TEAM LEAD
                            </div>

                            {teamLead ? (

                                <div className="person-row">

                                    <div className="person-avatar">
                                        {(
                                            teamLead.userName ||
                                            "?"
                                        )
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="person-name">
                                        {teamLead.userName ||
                                            "Unknown User"}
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
                                            handleRemoveMember(
                                                teamLead
                                            )
                                        }
                                    />

                                </div>

                            ) : (

                                <div className="people-empty">
                                    No team lead assigned yet.
                                </div>

                            )}

                            {/* MEMBERS */}

                            <div className="people-heading member-heading">
                                TEAM MEMBERS
                            </div>

                            {regularMembers.length > 0 ? (

                                regularMembers.map((member) => (

                                    <div
                                        className="person-row"
                                        key={member.id}
                                    >

                                        <div className="person-avatar">
                                            {(
                                                member.userName ||
                                                "?"
                                            )
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="person-name">
                                            {member.userName ||
                                                "Unknown User"}
                                        </div>

                                        <Button
                                            type="text"
                                            danger
                                            icon={
                                                <UserDeleteOutlined />
                                            }
                                            onClick={() =>
                                                handleRemoveMember(
                                                    member
                                                )
                                            }
                                        />

                                    </div>

                                ))

                            ) : (

                                <div className="people-empty">
                                    No team members assigned yet.
                                </div>

                            )}

                        </div>

                    </>
                )}

            </Modal>

        </div>
    );
}