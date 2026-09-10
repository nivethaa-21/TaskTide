import React, { useCallback, useEffect, useState } from "react";
import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    ReloadOutlined,
    CalendarOutlined,
    TeamOutlined,
    ArrowRightOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import "../styles/ProjectList.css";

export default function ProjectList() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        teamId: ""
    });

    const loadProjects = useCallback(async () => {
        try {
            setLoading(true);

            const [projectResponse, teamResponse] =
                await Promise.all([
                    api.get("/projects"),
                    api.get("/teams")
                ]);

            setProjects(
                Array.isArray(projectResponse.data)
                    ? projectResponse.data
                    : []
            );

            setTeams(
                Array.isArray(teamResponse.data)
                    ? teamResponse.data
                    : []
            );
        } catch (error) {
            console.error("Project loading error:", error);

            // If team endpoint is unavailable, still load projects.
            try {
                const response = await api.get("/projects");

                setProjects(
                    Array.isArray(response.data)
                        ? response.data
                        : []
                );
            } catch (projectError) {
                console.error(projectError);
                alert("Unable to load projects.");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    const filteredProjects = projects.filter((project) => {
        const text = `
            ${project.name || ""}
            ${project.description || ""}
            ${project.team?.name || ""}
        `.toLowerCase();

        return text.includes(search.toLowerCase());
    });

    const openCreateModal = () => {
        setEditingProject(null);

        setForm({
            name: "",
            description: "",
            startDate: "",
            endDate: "",
            teamId: teams[0]?.id || ""
        });

        setModalOpen(true);
    };

    const openEditModal = (project) => {
        setEditingProject(project);

        setForm({
            name: project.name || "",
            description: project.description || "",
            startDate: project.startDate || "",
            endDate: project.endDate || "",
            teamId: project.team?.id || ""
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingProject(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !form.name.trim() ||
            !form.startDate ||
            !form.endDate ||
            !form.teamId
        ) {
            alert("Please fill all required fields.");
            return;
        }

        if (form.endDate < form.startDate) {
            alert("End date cannot be before start date.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            startDate: form.startDate,
            endDate: form.endDate,
            team: {
                id: Number(form.teamId)
            }
        };

        try {
            if (editingProject) {
                await api.put(
                    `/projects/${editingProject.id}`,
                    payload
                );

                alert("Project updated successfully.");
            } else {
                await api.post("/projects", payload);

                alert("Project created successfully.");
            }

            closeModal();
            loadProjects();
        } catch (error) {
            console.error("Project save error:", error);

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to modify projects."
                );
            } else {
                alert(
                    error.response?.data?.message ||
                    "Unable to save project."
                );
            }
        }
    };

    const deleteProject = async (project) => {
        const confirmed = window.confirm(
            `Delete "${project.name}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/projects/${project.id}`);

            alert("Project deleted successfully.");

            loadProjects();
        } catch (error) {
            console.error("Delete project error:", error);

            if (error.response?.status === 403) {
                alert(
                    "You do not have permission to delete projects."
                );
            } else {
                alert("Unable to delete project.");
            }
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getProjectStatus = (project) => {
        const today = new Date();
        const start = project.startDate
            ? new Date(project.startDate)
            : null;
        const end = project.endDate
            ? new Date(project.endDate)
            : null;

        if (start && today < start) {
            return "UPCOMING";
        }

        if (end && today > end) {
            return "COMPLETED";
        }

        return "ACTIVE";
    };

    return (
        <div className="tasktide-projects-page">

            {/* Header */}
            <section className="projects-header">

                <div>
                    <div className="projects-eyebrow">
                        WORKSPACE / PROJECTS
                    </div>

                    <h1>Projects</h1>

                    <p>
                        Organise initiatives, teams and delivery
                        timelines from one workspace.
                    </p>
                </div>

                <div className="projects-header-actions">

                    <button
                        className="projects-refresh-button"
                        onClick={loadProjects}
                        title="Refresh projects"
                    >
                        <ReloadOutlined />
                    </button>

                    <button
                        className="projects-create-button"
                        onClick={openCreateModal}
                    >
                        <PlusOutlined />
                        New Project
                    </button>

                </div>

            </section>

            {/* Search */}
            <section className="projects-toolbar">

                <div className="projects-search">

                    <SearchOutlined />

                    <input
                        type="text"
                        placeholder="Search projects, descriptions or teams..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                </div>

                <div className="projects-count">
                    {filteredProjects.length}{" "}
                    {filteredProjects.length === 1
                        ? "project"
                        : "projects"}
                </div>

            </section>

            {/* Project list */}
            {loading ? (
                <div className="projects-loading">
                    <div className="projects-loader" />
                    <span>Loading workspace...</span>
                </div>
            ) : filteredProjects.length === 0 ? (

                <div className="projects-empty">

                    <div className="projects-empty-icon">
                        <ArrowRightOutlined />
                    </div>

                    <h2>
                        {search
                            ? "No projects found"
                            : "Your workspace is empty"}
                    </h2>

                    <p>
                        {search
                            ? "Try a different search term."
                            : "Create your first project to start organising your work."}
                    </p>

                    {!search && (
                        <button
                            onClick={openCreateModal}
                            className="projects-create-button"
                        >
                            <PlusOutlined />
                            Create Project
                        </button>
                    )}

                </div>

            ) : (

                <section className="projects-grid">

                    {filteredProjects.map((project) => {

                        const status =
                            getProjectStatus(project);

                        return (
                            <article
                                className="project-card"
                                key={project.id}
                            >

                                <div className="project-card-top">

                                    <div className="project-symbol">
                                        {project.name
                                            ?.charAt(0)
                                            ?.toUpperCase() || "P"}
                                    </div>

                                    <span
                                        className={`project-status ${status.toLowerCase()}`}
                                    >
                                        {status}
                                    </span>

                                </div>

                                <h2>
                                    {project.name}
                                </h2>

                                <p className="project-description">
                                    {project.description ||
                                        "No project description added yet."}
                                </p>

                                <div className="project-meta">

                                    <div>
                                        <CalendarOutlined />

                                        <span>
                                            {formatDate(
                                                project.startDate
                                            )}
                                            {" → "}
                                            {formatDate(
                                                project.endDate
                                            )}
                                        </span>
                                    </div>

                                    <div>
                                        <TeamOutlined />

                                        <span>
                                            {project.team?.name ||
                                                "Unassigned team"}
                                        </span>
                                    </div>

                                </div>

                                <div className="project-card-actions">

                                    <button
                                        className="project-open"
                                        onClick={() =>
                                            navigate(
                                                `/board/${project.id}`
                                            )
                                        }
                                    >
                                        <EyeOutlined />
                                        Open Board
                                    </button>

                                    <button
                                        className="project-icon-button"
                                        onClick={() =>
                                            openEditModal(project)
                                        }
                                        title="Edit project"
                                    >
                                        <EditOutlined />
                                    </button>

                                    <button
                                        className="project-icon-button danger"
                                        onClick={() =>
                                            deleteProject(project)
                                        }
                                        title="Delete project"
                                    >
                                        <DeleteOutlined />
                                    </button>

                                </div>

                            </article>
                        );
                    })}

                </section>
            )}

            {/* Modal */}
            {modalOpen && (
                <div
                    className="project-modal-overlay"
                    onMouseDown={(e) => {
                        if (
                            e.target.className ===
                            "project-modal-overlay"
                        ) {
                            closeModal();
                        }
                    }}
                >

                    <div className="project-modal">

                        <div className="project-modal-header">

                            <div>
                                <span>
                                    PROJECT SETUP
                                </span>

                                <h2>
                                    {editingProject
                                        ? "Edit Project"
                                        : "Create Project"}
                                </h2>
                            </div>

                            <button
                                onClick={closeModal}
                                className="project-modal-close"
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="project-form-group">

                                <label>
                                    Project Name *
                                </label>

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. TaskTide Mobile App"
                                />

                            </div>

                            <div className="project-form-group">

                                <label>
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe what this project is about..."
                                    rows="3"
                                />

                            </div>

                            <div className="project-form-row">

                                <div className="project-form-group">

                                    <label>
                                        Start Date *
                                    </label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        value={form.startDate}
                                        onChange={handleChange}
                                    />

                                </div>

                                <div className="project-form-group">

                                    <label>
                                        End Date *
                                    </label>

                                    <input
                                        type="date"
                                        name="endDate"
                                        value={form.endDate}
                                        onChange={handleChange}
                                    />

                                </div>

                            </div>

                            <div className="project-form-group">

                                <label>
                                    Team *
                                </label>

                                <select
                                    name="teamId"
                                    value={form.teamId}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select a team
                                    </option>

                                    {teams.map((team) => (
                                        <option
                                            key={team.id}
                                            value={team.id}
                                        >
                                            {team.name ||
                                                `Team ${team.id}`}
                                        </option>
                                    ))}
                                </select>

                            </div>

                            <div className="project-modal-actions">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="project-cancel-button"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="project-save-button"
                                >
                                    {editingProject
                                        ? "Save Changes"
                                        : "Create Project"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}