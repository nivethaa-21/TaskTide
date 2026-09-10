import React, { useEffect, useState } from "react";
import {
    Button,
    Input,
    Modal,
    Spin,
    Select,
    message,
    Tag
} from "antd";

import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined,
    UserOutlined,
    UserAddOutlined,
    CrownOutlined,
    DeleteFilled
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/TeamManagement.css";

export default function TeamManagement() {

    const [teams, setTeams] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");

    // Team modal
    const [teamModalOpen, setTeamModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);

    const [teamForm, setTeamForm] = useState({
        name: "",
        description: ""
    });

    // People modal
    const [peopleModalOpen, setPeopleModalOpen] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState(null);

    const [teamMembers, setTeamMembers] = useState([]);
    const [membersLoading, setMembersLoading] = useState(false);

    // Add member
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("MEMBER");
    const [addingMember, setAddingMember] = useState(false);

    // Role update
    const [updatingMemberId, setUpdatingMemberId] = useState(null);

    // --------------------------------------------------
    // Helpers
    // --------------------------------------------------

    const getUserName = (user) => {
        return (
            user?.fullName ||
            user?.username ||
            user?.email ||
            "Unknown User"
        );
    };

    const getTeamLead = () => {
        return teamMembers.find(
            (member) =>
                String(member.memberRole).toUpperCase() === "LEAD"
        );
    };

    const getRegularMembers = () => {
        return teamMembers.filter(
            (member) =>
                String(member.memberRole).toUpperCase() !== "LEAD"
        );
    };

    // --------------------------------------------------
    // Load teams and users
    // --------------------------------------------------

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {

        try {
            setLoading(true);

            const [teamsResponse, usersResponse] = await Promise.all([
                api.get("/teams"),
                api.get("/users")
            ]);

            setTeams(Array.isArray(teamsResponse.data)
                ? teamsResponse.data
                : []);

            setUsers(Array.isArray(usersResponse.data)
                ? usersResponse.data
                : []);

        } catch (error) {

            console.error("Unable to load team data:", error);

            message.error(
                error.response?.data?.message ||
                "Unable to load teams"
            );

        } finally {
            setLoading(false);
        }
    };

    // --------------------------------------------------
    // Search
    // --------------------------------------------------

    const filteredTeams = teams.filter((team) => {

        const value = search.toLowerCase().trim();

        if (!value) {
            return true;
        }

        return (
            team.name?.toLowerCase().includes(value) ||
            team.description?.toLowerCase().includes(value)
        );
    });

    // --------------------------------------------------
    // Team modal
    // --------------------------------------------------

    const openCreateTeam = () => {

        setEditingTeam(null);

        setTeamForm({
            name: "",
            description: ""
        });

        setTeamModalOpen(true);
    };

    const openEditTeam = (team) => {

        setEditingTeam(team);

        setTeamForm({
            name: team.name || "",
            description: team.description || ""
        });

        setTeamModalOpen(true);
    };

    const closeTeamModal = () => {

        if (saving) {
            return;
        }

        setTeamModalOpen(false);
        setEditingTeam(null);
    };

    const handleTeamFormChange = (field, value) => {

        setTeamForm((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    const saveTeam = async () => {

        const name = teamForm.name.trim();
        const description = teamForm.description.trim();

        if (!name) {
            message.warning("Please enter a team name");
            return;
        }

        try {

            setSaving(true);

            const payload = {
                name,
                description
            };

            if (editingTeam) {

                await api.put(
                    `/teams/${editingTeam.id}`,
                    payload
                );

                message.success("Team updated successfully");

            } else {

                await api.post(
                    "/teams",
                    payload
                );

                message.success("Team created successfully");
            }

            setTeamModalOpen(false);
            setEditingTeam(null);

            await loadData();

        } catch (error) {

            console.error("Unable to save team:", error);

            message.error(
                error.response?.data?.message ||
                "Unable to save team"
            );

        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // Delete team
    // --------------------------------------------------

    const deleteTeam = (team) => {

        Modal.confirm({
            title: "Delete this team?",
            content: `The team "${team.name}" will be permanently deleted.`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: {
                danger: true
            },

            async onOk() {

                try {

                    await api.delete(`/teams/${team.id}`);

                    message.success("Team deleted successfully");

                    await loadData();

                } catch (error) {

                    console.error("Unable to delete team:", error);

                    message.error(
                        error.response?.data?.message ||
                        "Unable to delete team"
                    );
                }
            }
        });
    };

    // --------------------------------------------------
    // People modal
    // --------------------------------------------------

    const openMemberManager = async (team) => {

        setSelectedTeam(team);
        setPeopleModalOpen(true);

        setSelectedUser(null);
        setSelectedRole("MEMBER");

        await loadTeamMembers(team.id);
    };

    const closePeopleModal = () => {

        if (addingMember || updatingMemberId !== null) {
            return;
        }

        setPeopleModalOpen(false);
        setSelectedTeam(null);
        setTeamMembers([]);
        setSelectedUser(null);
        setSelectedRole("MEMBER");
    };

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

            setTeamMembers([]);

            message.error(
                error.response?.data?.message ||
                "Unable to load team members"
            );

        } finally {
            setMembersLoading(false);
        }
    };

    // --------------------------------------------------
    // Available users
    // --------------------------------------------------

    const availableUsers = users.filter((user) => {

        const alreadyMember = teamMembers.some(
            (member) =>
                Number(member.userId) === Number(user.id)
        );

        return !alreadyMember;
    });

    // --------------------------------------------------
    // Add member
    // --------------------------------------------------

    const handleAddMember = async () => {

        if (!selectedTeam) {
            message.warning("Please select a team");
            return;
        }

        if (!selectedUser) {
            message.warning("Please select a user");
            return;
        }

        try {

            setAddingMember(true);

            const payload = {
                teamId: Number(selectedTeam.id),
                userId: Number(selectedUser),
                memberRole: selectedRole
            };

            console.log("Adding team member:", payload);

            await api.post(
                "/team-members",
                payload
            );

            message.success("Member added to team");

            setSelectedUser(null);
            setSelectedRole("MEMBER");

            await loadTeamMembers(selectedTeam.id);

        } catch (error) {

            console.error(
                "Unable to add team member:",
                error
            );

            message.error(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to add member"
            );

        } finally {
            setAddingMember(false);
        }
    };

    // --------------------------------------------------
    // Change member role
    // --------------------------------------------------

    const handleRoleChange = async (member, newRole) => {

        if (!member?.id || !selectedTeam) {
            return;
        }

        const oldRole = String(
            member.memberRole || "MEMBER"
        ).toUpperCase();

        const role = String(newRole).toUpperCase();

        if (oldRole === role) {
            return;
        }

        try {

            setUpdatingMemberId(member.id);

            await api.put(
                `/team-members/${member.id}`,
                {
                    teamId: Number(selectedTeam.id),
                    userId: Number(member.userId),
                    memberRole: role
                }
            );

            message.success(
                `${member.userName} is now ${role}`
            );

            await loadTeamMembers(selectedTeam.id);

        } catch (error) {

            console.error(
                "Unable to change member role:",
                error
            );

            message.error(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to change member role"
            );

        } finally {
            setUpdatingMemberId(null);
        }
    };

    // --------------------------------------------------
    // Remove member
    // --------------------------------------------------

    const handleDeleteMember = (member) => {

        Modal.confirm({
            title: "Remove this member?",
            content: `${member.userName} will be removed from ${selectedTeam?.name}. Their user account will not be deleted.`,
            okText: "Remove",
            cancelText: "Cancel",
            okButtonProps: {
                danger: true
            },

            async onOk() {

                try {

                    await api.delete(
                        `/team-members/${member.id}`
                    );

                    message.success(
                        `${member.userName} removed from team`
                    );

                    await loadTeamMembers(
                        selectedTeam.id
                    );

                } catch (error) {

                    console.error(
                        "Unable to remove team member:",
                        error
                    );

                    message.error(
                        error.response?.data?.message ||
                        "Unable to remove member"
                    );
                }
            }
        });
    };

    // --------------------------------------------------
    // Render
    // --------------------------------------------------

    return (
        <div className="team-page">

            {/* PAGE HEADER */}
            <div className="team-page-header">

                <div>
                    <div className="team-eyebrow">
                        WORKSPACE STRUCTURE
                    </div>

                    <h1>Teams</h1>

                    <p>
                        Organise people into focused delivery groups.
                    </p>
                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    className="team-create-button"
                    onClick={openCreateTeam}
                >
                    Create Team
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

                <div className="team-count">
                    {filteredTeams.length}{" "}
                    {filteredTeams.length === 1
                        ? "team"
                        : "teams"}
                </div>

            </div>

            {/* CONTENT */}
            {loading ? (

                <div className="team-loading">
                    <Spin size="large" />
                    <span>Loading teams...</span>
                </div>

            ) : filteredTeams.length === 0 ? (

                <div className="team-empty">

                    <TeamOutlined />

                    <h3>
                        {search
                            ? "No matching teams"
                            : "No teams yet"}
                    </h3>

                    <p>
                        {search
                            ? "Try a different search."
                            : "Create your first team to organise your workspace."}
                    </p>

                    {!search && (
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openCreateTeam}
                        >
                            Create Team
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
                                    <h2>{team.name}</h2>

                                    <p>
                                        {team.description ||
                                            "No description provided."}
                                    </p>
                                </div>

                            </div>

                            <div className="team-card-actions">

                                <Button
                                    type="text"
                                    icon={<UserOutlined />}
                                    onClick={() =>
                                        openMemberManager(team)
                                    }
                                >
                                    People
                                </Button>

                                <Button
                                    type="text"
                                    icon={<EditOutlined />}
                                    onClick={() =>
                                        openEditTeam(team)
                                    }
                                >
                                    Edit
                                </Button>

                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() =>
                                        deleteTeam(team)
                                    }
                                />

                            </div>

                        </div>

                    ))}

                </div>
            )}

            {/* CREATE / EDIT TEAM MODAL */}
            <Modal
                open={teamModalOpen}
                title={
                    <div className="modal-heading">
                        <span className="modal-heading-icon">
                            <TeamOutlined />
                        </span>

                        <div>
                            <strong>
                                {editingTeam
                                    ? "Edit Team"
                                    : "Create Team"}
                            </strong>

                            <small>
                                {editingTeam
                                    ? "Update the team workspace details."
                                    : "Create a focused delivery group."}
                            </small>
                        </div>
                    </div>
                }
                onCancel={closeTeamModal}
                onOk={saveTeam}
                okText={
                    editingTeam
                        ? "Save Changes"
                        : "Create Team"
                }
                confirmLoading={saving}
                centered
            >

                <div className="team-form">

                    <label>Team Name</label>

                    <Input
                        value={teamForm.name}
                        placeholder="e.g. Frontend Team"
                        onChange={(event) =>
                            handleTeamFormChange(
                                "name",
                                event.target.value
                            )
                        }
                    />

                    <label>Description</label>

                    <Input.TextArea
                        value={teamForm.description}
                        placeholder="What does this team work on?"
                        rows={4}
                        onChange={(event) =>
                            handleTeamFormChange(
                                "description",
                                event.target.value
                            )
                        }
                    />

                </div>

            </Modal>

            {/* PEOPLE MODAL */}
            <Modal
                open={peopleModalOpen}
                title={
                    <div className="modal-heading">

                        <span className="modal-heading-icon">
                            <UserOutlined />
                        </span>

                        <div>
                            <strong>
                                {selectedTeam?.name}
                            </strong>

                            <small>
                                Manage team members and roles
                            </small>
                        </div>

                    </div>
                }
                footer={null}
                onCancel={closePeopleModal}
                width={700}
                centered
            >

                {/* ADD MEMBER */}
                <div className="member-add-section">

                    <div className="member-add-title">
                        <UserAddOutlined />
                        <span>Add Member</span>
                    </div>

                    <div className="member-add-row">

                        <Select
                            className="member-user-select"
                            placeholder="Select a user"
                            value={selectedUser}
                            onChange={setSelectedUser}
                            showSearch
                            optionFilterProp="label"
                            options={availableUsers.map(
                                (user) => ({
                                    value: user.id,
                                    label: getUserName(user)
                                })
                            )}
                            notFoundContent="No available users"
                        />

                        <Select
                            className="member-role-select"
                            value={selectedRole}
                            onChange={setSelectedRole}
                            options={[
                                {
                                    value: "MEMBER",
                                    label: "Member"
                                },
                                {
                                    value: "LEAD",
                                    label: "Team Lead"
                                }
                            ]}
                        />

                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            loading={addingMember}
                            disabled={!selectedUser}
                            className="member-add-button"
                            onClick={handleAddMember}
                        >
                            Add
                        </Button>

                    </div>

                </div>

                {/* CURRENT MEMBERS */}
                <div className="team-people-section">

                    <div className="people-heading">

                        <div>
                            <span className="people-heading-title">
                                People
                            </span>

                            <span className="people-heading-count">
                                {teamMembers.length}
                            </span>
                        </div>

                    </div>

                    {membersLoading ? (

                        <div className="people-loading">
                            <Spin />
                            <span>Loading members...</span>
                        </div>

                    ) : teamMembers.length === 0 ? (

                        <div className="people-empty">
                            <UserOutlined />

                            <span>
                                No members assigned to this team yet.
                            </span>
                        </div>

                    ) : (

                        <div className="people-list">

                            {/* TEAM LEAD */}
                            {getTeamLead() && (
                                <div className="member-group">

                                    <div className="member-heading">
                                        TEAM LEAD
                                    </div>

                                    <MemberRow
                                        member={getTeamLead()}
                                        updatingMemberId={
                                            updatingMemberId
                                        }
                                        onRoleChange={
                                            handleRoleChange
                                        }
                                        onDelete={
                                            handleDeleteMember
                                        }
                                    />

                                </div>
                            )}

                            {/* OTHER MEMBERS */}
                            {getRegularMembers().length > 0 && (
                                <div className="member-group">

                                    <div className="member-heading">
                                        TEAM MEMBERS
                                    </div>

                                    {getRegularMembers().map(
                                        (member) => (
                                            <MemberRow
                                                key={member.id}
                                                member={member}
                                                updatingMemberId={
                                                    updatingMemberId
                                                }
                                                onRoleChange={
                                                    handleRoleChange
                                                }
                                                onDelete={
                                                    handleDeleteMember
                                                }
                                            />
                                        )
                                    )}

                                </div>
                            )}

                        </div>
                    )}

                </div>

            </Modal>

        </div>
    );
}


// --------------------------------------------------
// Member Row
// --------------------------------------------------

function MemberRow({
    member,
    updatingMemberId,
    onRoleChange,
    onDelete
}) {

    const role = String(
        member.memberRole || "MEMBER"
    ).toUpperCase();

    const isUpdating =
        Number(updatingMemberId) === Number(member.id);

    return (
        <div className="person-row">

            <div className="person-avatar">
                {role === "LEAD"
                    ? <CrownOutlined />
                    : <UserOutlined />}
            </div>

            <div className="person-info">

                <div className="person-name">
                    {member.userName || "Unknown User"}
                </div>

                <Tag
                    className={
                        role === "LEAD"
                            ? "member-role-tag member-role-lead"
                            : "member-role-tag member-role-member"
                    }
                >
                    {role === "LEAD"
                        ? "TEAM LEAD"
                        : "MEMBER"}
                </Tag>

            </div>

            <div className="person-actions">

                <Select
                    size="small"
                    className="person-role-select"
                    value={role}
                    loading={isUpdating}
                    disabled={isUpdating}
                    onChange={(value) =>
                        onRoleChange(member, value)
                    }
                    options={[
                        {
                            value: "MEMBER",
                            label: "Member"
                        },
                        {
                            value: "LEAD",
                            label: "Team Lead"
                        }
                    ]}
                />

                <Button
                    type="text"
                    danger
                    size="small"
                    icon={<DeleteFilled />}
                    disabled={isUpdating}
                    onClick={() => onDelete(member)}
                >
                    Remove
                </Button>

            </div>

        </div>
    );
}