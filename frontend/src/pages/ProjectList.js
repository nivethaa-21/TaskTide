import React, { useEffect, useState } from "react";
import {
    Button,
    Card,
    Empty,
    Form,
    Input,
    Modal,
    Popconfirm,
    Select,
    Space,
    Table,
    Tag,
    DatePicker,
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

    const [projects, setProjects] = useState([]);
    const [teams, setTeams] = useState([]);

    const [loading, setLoading] = useState(true);
    const [teamLoading, setTeamLoading] = useState(true);

    const [search, setSearch] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form] = Form.useForm();

    // -----------------------------------------
    // LOAD PROJECTS
    // -----------------------------------------

    const loadProjects = async () => {

        try {

            setLoading(true);

            const response = await api.get("/projects");

            setProjects(Array.isArray(response.data) ? response.data : []);

        } catch (error) {

            console.error("Failed to load projects:", error);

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

            setTeams(Array.isArray(response.data) ? response.data : []);

        } catch (error) {

            console.error("Failed to load teams:", error);

            message.error("Unable to load teams");

        } finally {

            setTeamLoading(false);

        }
    };

    useEffect(() => {

        loadProjects();
        loadTeams();

    }, []);

    // -----------------------------------------
    // OPEN CREATE MODAL
    // -----------------------------------------

    const openCreateModal = () => {

        setEditingProject(null);

        form.resetFields();

        setModalOpen(true);
    };

    // -----------------------------------------
    // OPEN EDIT MODAL
    // -----------------------------------------

    const openEditModal = (project) => {

        setEditingProject(project);

        form.setFieldsValue({
            name: project.name,
            description: project.description,
            startDate: project.startDate
                ? dayjs(project.startDate)
                : null,
            endDate: project.endDate
                ? dayjs(project.endDate)
                : null,
            teamId: project.team?.id
        });

        setModalOpen(true);
    };

    // -----------------------------------------
    // CLOSE MODAL
    // -----------------------------------------

    const closeModal = () => {

        if (saving) return;

        setModalOpen(false);
        setEditingProject(null);
        form.resetFields();
    };

    // -----------------------------------------
    // CREATE / UPDATE
    // -----------------------------------------

    const handleSubmit = async (values) => {

        try {

            setSaving(true);

            const payload = {
                name: values.name.trim(),
                description: values.description?.trim() || "",
                startDate: values.startDate.format("YYYY-MM-DD"),
                endDate: values.endDate.format("YYYY-MM-DD"),
                team: {
                    id: values.teamId
                }
            };

            if (editingProject) {

                await api.put(
                    `/projects/${editingProject.id}`,
                    payload
                );

                message.success("Project updated successfully");

            } else {

                await api.post(
                    "/projects",
                    payload
                );

                message.success("Project created successfully");
            }

            closeModal();

            await loadProjects();

        } catch (error) {

            console.error("Project save failed:", error);

            message.error(
                error?.response?.data?.message ||
                "Unable to save project"
            );

        } finally {

            setSaving(false);
        }
    };

    // -----------------------------------------
    // DELETE
    // -----------------------------------------

    const handleDelete = async (id) => {

        try {

            await api.delete(`/projects/${id}`);

            message.success("Project deleted successfully");

            await loadProjects();

        } catch (error) {

            console.error("Project deletion failed:", error);

            message.error("Unable to delete project");
        }
    };

    // -----------------------------------------
    // PROJECT STATUS
    // -----------------------------------------

    const getStatus = (project) => {

        if (!project.startDate || !project.endDate) {
            return {
                label: "UNKNOWN",
                className: "status-unknown"
            };
        }

        const today = dayjs();
        const start = dayjs(project.startDate);
        const end = dayjs(project.endDate);

        if (today.isBefore(start, "day")) {

            return {
                label: "PLANNED",
                className: "status-planned"
            };
        }

        if (today.isAfter(end, "day")) {

            return {
                label: "COMPLETED",
                className: "status-completed"
            };
        }

        return {
            label: "ACTIVE",
            className: "status-active"
        };
    };

    // -----------------------------------------
    // FILTER PROJECTS
    // -----------------------------------------

    const filteredProjects = projects.filter((project) => {

        const value = search.toLowerCase();

        const projectName =
            project.name?.toLowerCase() || "";

        const description =
            project.description?.toLowerCase() || "";

        const teamName =
            project.team?.name?.toLowerCase() || "";

        return (
            projectName.includes(value) ||
            description.includes(value) ||
            teamName.includes(value)
        );
    });

    // -----------------------------------------
    // TABLE COLUMNS
    // -----------------------------------------

    const columns = [

        {
            title: "PROJECT",
            dataIndex: "name",
            key: "name",

            render: (name, record) => (

                <div className="project-name-cell">

                    <div className="project-icon">
                        <FolderOpenOutlined />
                    </div>

                    <div>

                        <div className="project-name">
                            {name}
                        </div>

                        <div className="project-description">

                            {record.description
                                ? record.description
                                : "No description"}

                        </div>

                    </div>

                </div>
            )
        },

        {
            title: "TEAM",
            key: "team",

            render: (_, record) => (

                <span className="team-name">

                    {record.team?.name || "Unassigned"}

                </span>
            )
        },

        {
            title: "TIMELINE",
            key: "timeline",

            render: (_, record) => (

                <div className="timeline-cell">

                    <span>
                        {record.startDate
                            ? dayjs(record.startDate).format("DD MMM YYYY")
                            : "-"}
                    </span>

                    <span className="timeline-arrow">
                        →
                    </span>

                    <span>
                        {record.endDate
                            ? dayjs(record.endDate).format("DD MMM YYYY")
                            : "-"}
                    </span>

                </div>
            )
        },

        {
            title: "STATUS",
            key: "status",

            render: (_, record) => {

                const status = getStatus(record);

                return (
                    <Tag className={`project-status ${status.className}`}>
                        {status.label}
                    </Tag>
                );
            }
        },

        {
            title: "ACTION",
            key: "action",

            render: (_, record) => (

                <Space size="small">

                    <Button
                        className="table-action edit-action"
                        icon={<EditOutlined />}
                        onClick={() =>
                            openEditModal(record)
                        }
                    />

                    <Popconfirm
                        title="Delete this project?"
                        description="This action cannot be undone."
                        okText="Delete"
                        cancelText="Cancel"
                        onConfirm={() =>
                            handleDelete(record.id)
                        }
                    >

                        <Button
                            className="table-action delete-action"
                            icon={<DeleteOutlined />}
                        />

                    </Popconfirm>

                    <Button
                        className="board-button"
                        icon={<ArrowRightOutlined />}
                        onClick={() =>
                            navigate(`/board/${record.id}`)
                        }
                    >
                        Board
                    </Button>

                </Space>
            )
        }
    ];

    return (

        <div className="projects-page">

            {/* -------------------------------- */}
            {/* HEADER */}
            {/* -------------------------------- */}

            <div className="projects-header">

                <div>

                    <div className="projects-eyebrow">
                        WORKSPACE / PROJECTS
                    </div>

                    <h1>
                        Projects
                    </h1>

                    <p>
                        Organise work, track delivery and keep
                        every team moving forward.
                    </p>

                </div>

                <Button
                    className="new-project-button"
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openCreateModal}
                >
                    New Project
                </Button>

            </div>

            {/* -------------------------------- */}
            {/* SUMMARY */}
            {/* -------------------------------- */}

            <div className="project-summary">

                <div className="summary-item">

                    <span className="summary-label">
                        TOTAL PROJECTS
                    </span>

                    <strong>
                        {projects.length}
                    </strong>

                </div>

                <div className="summary-divider" />

                <div className="summary-item">

                    <span className="summary-label">
                        ACTIVE
                    </span>

                    <strong>
                        {
                            projects.filter(
                                p => getStatus(p).label === "ACTIVE"
                            ).length
                        }
                    </strong>

                </div>

                <div className="summary-divider" />

                <div className="summary-item">

                    <span className="summary-label">
                        PLANNED
                    </span>

                    <strong>
                        {
                            projects.filter(
                                p => getStatus(p).label === "PLANNED"
                            ).length
                        }
                    </strong>

                </div>

                <div className="summary-divider" />

                <div className="summary-item">

                    <span className="summary-label">
                        COMPLETED
                    </span>

                    <strong>
                        {
                            projects.filter(
                                p => getStatus(p).label === "COMPLETED"
                            ).length
                        }
                    </strong>

                </div>

            </div>

            {/* -------------------------------- */}
            {/* PROJECT LIST */}
            {/* -------------------------------- */}

            <Card className="projects-card">

                <div className="projects-toolbar">

                    <div>

                        <h2>
                            All projects
                        </h2>

                        <span>
                            {filteredProjects.length} project
                            {filteredProjects.length !== 1
                                ? "s"
                                : ""}
                        </span>

                    </div>

                    <Input
                        className="project-search"
                        prefix={<SearchOutlined />}
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        allowClear
                    />

                </div>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={filteredProjects}
                    loading={loading}
                    pagination={{
                        pageSize: 6,
                        showSizeChanger: false
                    }}
                    locale={{
                        emptyText: (
                            <Empty
                                description={
                                    search
                                        ? "No matching projects"
                                        : "No projects yet"
                                }
                            />
                        )
                    }}
                />

            </Card>

            {/* -------------------------------- */}
            {/* CREATE / EDIT MODAL */}
            {/* -------------------------------- */}

            <Modal
                open={modalOpen}
                title={
                    <div className="project-modal-title">

                        <span>
                            {editingProject
                                ? "Edit project"
                                : "Create a new project"}
                        </span>

                        <small>
                            {editingProject
                                ? "Update project information"
                                : "Add a project to your workspace"}
                        </small>

                    </div>
                }
                onCancel={closeModal}
                footer={null}
                destroyOnClose
                centered
                className="project-modal"
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >

                    <Form.Item
                        label="Project name"
                        name="name"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please enter a project name"
                            }
                        ]}
                    >

                        <Input
                            placeholder="e.g. Customer Portal"
                            maxLength={100}
                        />

                    </Form.Item>

                    <Form.Item
                        label="Description"
                        name="description"
                    >

                        <TextArea
                            rows={3}
                            placeholder="What is this project about?"
                            maxLength={1000}
                            showCount
                        />

                    </Form.Item>

                    <Form.Item
                        label="Team"
                        name="teamId"
                        rules={[
                            {
                                required: true,
                                message:
                                    "Please select a team"
                            }
                        ]}
                    >

                        <Select
                            placeholder="Select project team"
                            loading={teamLoading}
                            showSearch
                            optionFilterProp="label"
                            options={teams.map((team) => ({
                                value: team.id,
                                label:
                                    team.name ||
                                    team.teamName ||
                                    `Team ${team.id}`
                            }))}
                        />

                    </Form.Item>

                    <div className="date-row">

                        <Form.Item
                            label="Start date"
                            name="startDate"
                            className="date-field"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        "Please select a start date"
                                }
                            ]}
                        >

                            <DatePicker
                                className="full-width"
                                format="DD MMM YYYY"
                            />

                        </Form.Item>

                        <Form.Item
                            label="End date"
                            name="endDate"
                            className="date-field"
                            dependencies={["startDate"]}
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
                                            !value ||
                                            !startDate ||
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
                                className="full-width"
                                format="DD MMM YYYY"
                            />

                        </Form.Item>

                    </div>

                    <div className="modal-actions">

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
                            className="save-project-button"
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