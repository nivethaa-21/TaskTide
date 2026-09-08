import React, { useEffect, useMemo, useState } from "react";
import {
    Button,
    DatePicker,
    Form,
    Input,
    Modal,
    Popconfirm,
    Select,
    Spin,
    message
} from "antd";

import {
    PlusOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    ArrowRightOutlined,
    FolderOpenOutlined
} from "@ant-design/icons";

import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/ProjectList.css";

const { TextArea } = Input;

export default function ProjectList() {

    const navigate = useNavigate();
    const [form] = Form.useForm();

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);

    const [loading, setLoading] = useState(true);
    const [teamLoading, setTeamLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [saving, setSaving] = useState(false);

    // -----------------------------------------
    // LOAD PROJECTS
    // -----------------------------------------

    const loadProjects = async () => {
        try {
            setLoading(true);

            const response = await api.get("/projects");

            setProjects(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {
            console.error("Project loading error:", error);

            message.error("Unable to load projects");
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------------------
    // LOAD TEAMS
    // -----------------------------------------

    const loadTeams = async () => {
        try {
            setTeamLoading(true);

            const response = await api.get("/teams");

            setTeams(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (error) {
            console.error("Team loading error:", error);

            message.error("Unable to load teams");
        } finally {
            setTeamLoading(false);
        }
    };

    // -----------------------------------------
    // INITIAL LOAD
    // -----------------------------------------

    useEffect(() => {
        loadProjects();
        loadTeams();
    }, []);

    // -----------------------------------------
    // PROJECT STATUS
    // -----------------------------------------

    const getStatus = (project) => {

        if (!project.startDate || !project.endDate) {
            return "UNKNOWN";
        }

        const today = dayjs();
        const start = dayjs(project.startDate);
        const end = dayjs(project.endDate);

        if (today.isBefore(start, "day")) {
            return "PLANNED";
        }

        if (today.isAfter(end, "day")) {
            return "COMPLETED";
        }

        return "ACTIVE";
    };

    // -----------------------------------------
    // FILTER PROJECTS
    // -----------------------------------------

    const filteredProjects = useMemo(() => {

        const query = search.trim().toLowerCase();

        return projects.filter((project) => {

            const projectName =
                project.name?.toLowerCase() || "";

            const description =
                project.description?.toLowerCase() || "";

            const teamName =
                project.team?.name?.toLowerCase() || "";

            const matchesSearch =
                !query ||
                projectName.includes(query) ||
                description.includes(query) ||
                teamName.includes(query);

            const status = getStatus(project);

            const matchesFilter =
                filter === "ALL" ||
                status === filter;

            return matchesSearch && matchesFilter;
        });

    }, [projects, search, filter]);

    // -----------------------------------------
    // CREATE PROJECT
    // -----------------------------------------

    const openCreate = () => {

        setEditingProject(null);

        form.resetFields();

        setModalOpen(true);
    };

    // -----------------------------------------
    // EDIT PROJECT
    // -----------------------------------------

    const openEdit = (project) => {

        setEditingProject(project);

        form.setFieldsValue({

            name: project.name,

            description: project.description,

            teamId: project.team?.id,

            startDate: project.startDate
                ? dayjs(project.startDate)
                : null,

            endDate: project.endDate
                ? dayjs(project.endDate)
                : null
        });

        setModalOpen(true);
    };

    // -----------------------------------------
    // CLOSE MODAL
    // -----------------------------------------

    const closeModal = () => {

        if (saving) {
            return;
        }

        setModalOpen(false);

        setEditingProject(null);

        form.resetFields();
    };

    // -----------------------------------------
    // CREATE / UPDATE PROJECT
    // -----------------------------------------

    const handleSubmit = async (values) => {

        try {

            setSaving(true);

            const payload = {

                name: values.name.trim(),

                description:
                    values.description?.trim() || "",

                startDate:
                    values.startDate.format("YYYY-MM-DD"),

                endDate:
                    values.endDate.format("YYYY-MM-DD"),

                team: {
                    id: values.teamId
                }
            };

            if (editingProject) {

                await api.put(
                    `/projects/${editingProject.id}`,
                    payload
                );

                message.success(
                    "Project updated successfully"
                );

            } else {

                await api.post(
                    "/projects",
                    payload
                );

                message.success(
                    "Project created successfully"
                );
            }

            setModalOpen(false);

            setEditingProject(null);

            form.resetFields();

            await loadProjects();

        } catch (error) {

            console.error(
                "Project save error:",
                error
            );

            message.error(
                error?.response?.data?.message ||
                "Unable to save project"
            );

        } finally {

            setSaving(false);
        }
    };

    // -----------------------------------------
    // DELETE PROJECT
    // -----------------------------------------

    const deleteProject = async (id) => {

        try {

            await api.delete(`/projects/${id}`);

            message.success(
                "Project deleted successfully"
            );

            await loadProjects();

        } catch (error) {

            console.error(
                "Project delete error:",
                error
            );

            message.error(
                "Unable to delete project"
            );
        }
    };

    // -----------------------------------------
    // COUNTS
    // -----------------------------------------

    const activeCount =
        projects.filter(
            project =>
                getStatus(project) === "ACTIVE"
        ).length;

    const plannedCount =
        projects.filter(
            project =>
                getStatus(project) === "PLANNED"
        ).length;

    const completedCount =
        projects.filter(
            project =>
                getStatus(project) === "COMPLETED"
        ).length;

    // -----------------------------------------
    // RENDER
    // -----------------------------------------

    return (

        <div className="projects-page">

            {/* =================================
                PAGE HEADER
            ================================= */}

            <section className="projects-intro">

                <div>

                    <div className="projects-kicker">
                        YOUR WORKSPACE
                    </div>

                    <h1>
                        Projects<span>.</span>
                    </h1>

                    <p>
                        Everything your team is building,
                        in one focused space.
                    </p>

                </div>

                <Button
                    className="create-project-btn"
                    icon={<PlusOutlined />}
                    onClick={openCreate}
                >
                    New project
                </Button>

            </section>


            {/* =================================
                PROJECT STATISTICS
            ================================= */}

            <section className="project-stats">

                <div className="stat-box total">

                    <span>
                        Total projects
                    </span>

                    <strong>
                        {projects.length}
                    </strong>

                </div>


                <div className="stat-box active">

                    <span>
                        Active
                    </span>

                    <strong>
                        {activeCount}
                    </strong>

                </div>


                <div className="stat-box planned">

                    <span>
                        Planned
                    </span>

                    <strong>
                        {plannedCount}
                    </strong>

                </div>


                <div className="stat-box completed">

                    <span>
                        Completed
                    </span>

                    <strong>
                        {completedCount}
                    </strong>

                </div>

            </section>


            {/* =================================
                SEARCH / FILTER
            ================================= */}

            <section className="project-tools">

                <div className="project-search-wrap">

                    <SearchOutlined />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search projects..."
                    />

                </div>


                <Select
                    value={filter}
                    onChange={setFilter}
                    className="project-filter"
                    options={[
                        {
                            value: "ALL",
                            label: "All projects"
                        },
                        {
                            value: "ACTIVE",
                            label: "Active"
                        },
                        {
                            value: "PLANNED",
                            label: "Planned"
                        },
                        {
                            value: "COMPLETED",
                            label: "Completed"
                        }
                    ]}
                />

            </section>


            {/* =================================
                PROJECT CONTENT
            ================================= */}

            <section className="project-area">

                {loading ? (

                    <div className="project-loading">

                        <Spin />

                        <span>
                            Loading projects...
                        </span>

                    </div>

                ) : filteredProjects.length === 0 ? (

                    <div className="empty-projects">

                        <div className="empty-icon">
                            <FolderOpenOutlined />
                        </div>

                        <h3>
                            {search
                                ? "No projects found"
                                : "No projects yet"}
                        </h3>

                        <p>
                            {search
                                ? "Try a different search."
                                : "Create your first project to get started."}
                        </p>

                        {!search && (

                            <Button
                                className="create-project-btn"
                                icon={<PlusOutlined />}
                                onClick={openCreate}
                            >
                                Create project
                            </Button>

                        )}

                    </div>

                ) : (

                    <div className="project-grid">

                        {filteredProjects.map(
                            (project) => {

                                const status =
                                    getStatus(project);

                                return (

                                    <article
                                        className={
                                            `project-card ${status.toLowerCase()}`
                                        }
                                        key={project.id}
                                    >

                                        {/* CARD TOP */}

                                        <div className="project-card-top">

                                            <div className="project-folder">
                                                <FolderOpenOutlined />
                                            </div>

                                            <div className="project-status">

                                                <i />

                                                {status}

                                            </div>

                                        </div>


                                        {/* PROJECT INFORMATION */}

                                        <div className="project-card-content">

                                            <h2>
                                                {project.name}
                                            </h2>

                                            <p>
                                                {project.description ||
                                                    "No project description available."}
                                            </p>

                                        </div>


                                        {/* TEAM */}

                                        <div className="project-team">

                                            <div className="team-avatar">

                                                {(
                                                    project.team?.name ||
                                                    "T"
                                                )
                                                    .charAt(0)
                                                    .toUpperCase()}

                                            </div>

                                            <div>

                                                <span>
                                                    TEAM
                                                </span>

                                                <strong>
                                                    {project.team?.name ||
                                                        "Unassigned"}
                                                </strong>

                                            </div>

                                        </div>


                                        {/* TIMELINE */}

                                        <div className="project-timeline">

                                            <div>

                                                <span>
                                                    START
                                                </span>

                                                <strong>
                                                    {project.startDate
                                                        ? dayjs(
                                                            project.startDate
                                                        ).format(
                                                            "DD MMM YYYY"
                                                        )
                                                        : "-"}
                                                </strong>

                                            </div>


                                            <div className="timeline-line">
                                                <span />
                                            </div>


                                            <div className="timeline-end">

                                                <span>
                                                    END
                                                </span>

                                                <strong>
                                                    {project.endDate
                                                        ? dayjs(
                                                            project.endDate
                                                        ).format(
                                                            "DD MMM YYYY"
                                                        )
                                                        : "-"}
                                                </strong>

                                            </div>

                                        </div>


                                        {/* CARD FOOTER */}

                                        <div className="project-card-footer">

                                            <div className="project-actions">

                                                <Button
                                                    className="icon-action"
                                                    icon={
                                                        <EditOutlined />
                                                    }
                                                    onClick={() =>
                                                        openEdit(project)
                                                    }
                                                />


                                                <Popconfirm
                                                    title="Delete project?"
                                                    description="This action cannot be undone."
                                                    okText="Delete"
                                                    cancelText="Cancel"
                                                    onConfirm={() =>
                                                        deleteProject(
                                                            project.id
                                                        )
                                                    }
                                                >

                                                    <Button
                                                        className="icon-action"
                                                        icon={
                                                            <DeleteOutlined />
                                                        }
                                                    />

                                                </Popconfirm>

                                            </div>


                                            <Button
                                                className="open-board"
                                                onClick={() =>
                                                    navigate(
                                                        `/board/${project.id}`
                                                    )
                                                }
                                            >

                                                Open board

                                                <ArrowRightOutlined />

                                            </Button>

                                        </div>

                                    </article>
                                );
                            }
                        )}

                    </div>

                )}

            </section>


            {/* =================================
                CREATE / EDIT MODAL
            ================================= */}

            <Modal
                open={modalOpen}
                onCancel={closeModal}
                footer={null}
                centered
                destroyOnClose
                className="project-form-modal"
                title={

                    <div>

                        <strong>
                            {editingProject
                                ? "Edit project"
                                : "Create project"}
                        </strong>

                        <span>
                            {editingProject
                                ? "Update your project details"
                                : "Add a new project to your workspace"}
                        </span>

                    </div>
                }
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >

                    {/* PROJECT NAME */}

                    <Form.Item
                        name="name"
                        label="Project name"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter a project name"
                            }
                        ]}
                    >

                        <Input
                            placeholder="Enter project name"
                            maxLength={100}
                        />

                    </Form.Item>


                    {/* DESCRIPTION */}

                    <Form.Item
                        name="description"
                        label="Description"
                    >

                        <TextArea
                            rows={3}
                            maxLength={1000}
                            showCount
                            placeholder="Briefly describe this project..."
                        />

                    </Form.Item>


                    {/* TEAM */}

                    <Form.Item
                        name="teamId"
                        label="Team"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please select a team"
                            }
                        ]}
                    >

                        <Select
                            loading={teamLoading}
                            placeholder="Choose a team"
                            showSearch
                            optionFilterProp="label"
                            options={
                                teams.map(
                                    (team) => ({
                                        value: team.id,
                                        label:
                                            team.name ||
                                            team.teamName ||
                                            `Team ${team.id}`
                                    })
                                )
                            }
                        />

                    </Form.Item>


                    {/* DATES */}

                    <div className="form-date-row">

                        <Form.Item
                            name="startDate"
                            label="Start date"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a start date"
                                }
                            ]}
                        >

                            <DatePicker
                                format="DD MMM YYYY"
                                className="full-date-picker"
                            />

                        </Form.Item>


                        <Form.Item
                            name="endDate"
                            label="End date"
                            dependencies={[
                                "startDate"
                            ]}
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select an end date"
                                },

                                ({ getFieldValue }) => ({
                                    validator(_, value) {

                                        const startDate =
                                            getFieldValue(
                                                "startDate"
                                            );

                                        if (
                                            !startDate ||
                                            !value ||
                                            !value.isBefore(
                                                startDate,
                                                "day"
                                            )
                                        ) {
                                            return Promise.resolve();
                                        }

                                        return Promise.reject(
                                            new Error(
                                                "End date must be after start date"
                                            )
                                        );
                                    }
                                })
                            ]}
                        >

                            <DatePicker
                                format="DD MMM YYYY"
                                className="full-date-picker"
                            />

                        </Form.Item>

                    </div>


                    {/* FORM BUTTONS */}

                    <div className="form-footer">

                        <Button
                            onClick={closeModal}
                            disabled={saving}
                        >
                            Cancel
                        </Button>


                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saving}
                            className="save-project"
                        >
                            {editingProject
                                ? "Save changes"
                                : "Create project"}
                        </Button>

                    </div>

                </Form>

            </Modal>

        </div>
    );
}