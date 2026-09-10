import React, { useEffect, useMemo, useState } from "react";
import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    TeamOutlined
} from "@ant-design/icons";
import { Button, Input, Modal, Spin, Empty, message } from "antd";

import api from "../services/api";
import "../styles/TeamManagement.css";

export default function TeamManagement() {

    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: ""
    });

    const loadTeams = async () => {

        setLoading(true);

        try {

            const response = await api.get("/teams");

            setTeams(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {

            console.error(error);

            message.error(
                error?.response?.data?.message ||
                "Unable to load teams."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTeams();
    }, []);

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
            description: ""
        });

        setModalOpen(true);
    };

    const openEdit = (team) => {

        setEditingTeam(team);

        setForm({
            name: team.name || "",
            description: team.description || ""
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

            await loadTeams();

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

                    message.success(
                        "Team deleted successfully."
                    );

                    await loadTeams();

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

    return (
        <div className="team-page">

            {/* HEADER */}

            <section className="team-header">

                <div>

                    <div className="team-eyebrow">
                        <TeamOutlined />
                        TEAMS
                    </div>

                    <h1>Teams</h1>

                    <p>
                        Create and organize teams for your projects.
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
                    onClick={loadTeams}
                    loading={loading}
                >
                    Refresh
                </Button>

            </section>


            {/* TEAM LIST */}

            {loading ? (

                <div className="team-loading">

                    <Spin size="large" />

                    <span>
                        Loading teams...
                    </span>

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

                            <div className="team-card-top">

                                <span className="team-number">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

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


            {/* CREATE / EDIT */}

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
                        placeholder="Describe what this team works on..."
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

        </div>
    );
}