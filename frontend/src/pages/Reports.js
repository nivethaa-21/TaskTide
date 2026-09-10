import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    BarChartOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    FileTextOutlined,
    ReloadOutlined,
    WarningOutlined
} from "@ant-design/icons";
import {
    Button,
    Select,
    Spin,
    message
} from "antd";

import "../styles/Reports.css";

const API = "http://localhost:8081/api";

const getHeaders = () => {
    const token = localStorage.getItem("token");

    return token
        ? {
              Authorization: `Bearer ${token}`
          }
        : {};
};

const getProjectId = (item) => {
    return (
        item?.project?.id ??
        item?.projectId ??
        item?.sprint?.project?.id ??
        item?.sprint?.projectId
    );
};

const getSprintId = (task) => {
    return task?.sprint?.id ?? task?.sprintId;
};

const normalize = (value) =>
    String(value || "")
        .replace("TASK_", "")
        .replace("STATUS_", "")
        .replace("PRIORITY_", "")
        .toUpperCase();

const getStatus = (task) => normalize(task?.status);

const getPriority = (task) => normalize(task?.priority);

export default function Reports() {
    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [selectedProject, setSelectedProject] = useState("ALL");
    const [selectedSprint, setSelectedSprint] = useState("ALL");

    const [loading, setLoading] = useState(true);

    const loadReports = async () => {
        setLoading(true);

        try {
            const headers = getHeaders();

            const [projectResponse, sprintResponse, taskResponse] =
                await Promise.all([
                    axios.get(`${API}/projects`, { headers }),
                    axios.get(`${API}/sprints`, { headers }),
                    axios.get(`${API}/tasks`, { headers })
                ]);

            setProjects(
                Array.isArray(projectResponse.data)
                    ? projectResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintResponse.data)
                    ? sprintResponse.data
                    : []
            );

            setTasks(
                Array.isArray(taskResponse.data)
                    ? taskResponse.data
                    : []
            );
        } catch (error) {
            console.error("Unable to load reports:", error);
            message.error("Unable to load report data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    /*
     * Sprints belonging to selected project
     */
    const availableSprints = useMemo(() => {
        if (selectedProject === "ALL") {
            return sprints;
        }

        return sprints.filter(
            (sprint) =>
                Number(getProjectId(sprint)) ===
                Number(selectedProject)
        );
    }, [sprints, selectedProject]);

    /*
     * Reset sprint when project changes
     */
    useEffect(() => {
        if (
            selectedSprint !== "ALL" &&
            !availableSprints.some(
                (sprint) =>
                    Number(sprint.id) === Number(selectedSprint)
            )
        ) {
            setSelectedSprint("ALL");
        }
    }, [availableSprints, selectedSprint]);

    /*
     * Tasks shown in the report
     */
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const taskProjectId = getProjectId(task);
            const taskSprintId = getSprintId(task);

            const projectMatches =
                selectedProject === "ALL" ||
                Number(taskProjectId) === Number(selectedProject);

            const sprintMatches =
                selectedSprint === "ALL" ||
                Number(taskSprintId) === Number(selectedSprint);

            return projectMatches && sprintMatches;
        });
    }, [tasks, selectedProject, selectedSprint]);

    /*
     * Main report numbers
     */
    const statistics = useMemo(() => {
        const total = filteredTasks.length;

        const completed = filteredTasks.filter(
            (task) => getStatus(task) === "DONE"
        ).length;

        const inProgress = filteredTasks.filter(
            (task) =>
                getStatus(task) === "IN_PROGRESS"
        ).length;

        const review = filteredTasks.filter(
            (task) => getStatus(task) === "REVIEW"
        ).length;

        const todo = filteredTasks.filter(
            (task) =>
                getStatus(task) === "TODO" ||
                getStatus(task) === "PENDING"
        ).length;

        const high = filteredTasks.filter(
            (task) => getPriority(task) === "HIGH"
        ).length;

        const medium = filteredTasks.filter(
            (task) => getPriority(task) === "MEDIUM"
        ).length;

        const low = filteredTasks.filter(
            (task) => getPriority(task) === "LOW"
        ).length;

        const completion =
            total === 0
                ? 0
                : Math.round((completed / total) * 100);

        return {
            total,
            completed,
            inProgress,
            review,
            todo,
            high,
            medium,
            low,
            completion
        };
    }, [filteredTasks]);

    /*
     * Sprint progress
     */
    const sprintReports = useMemo(() => {
        return availableSprints.map((sprint) => {
            const sprintTasks = tasks.filter(
                (task) =>
                    Number(getSprintId(task)) ===
                    Number(sprint.id)
            );

            const total = sprintTasks.length;

            const completed = sprintTasks.filter(
                (task) => getStatus(task) === "DONE"
            ).length;

            const progress =
                total === 0
                    ? 0
                    : Math.round((completed / total) * 100);

            return {
                ...sprint,
                total,
                completed,
                progress
            };
        });
    }, [availableSprints, tasks]);

    const getProjectName = () => {
        if (selectedProject === "ALL") {
            return "All Projects";
        }

        const project = projects.find(
            (item) =>
                Number(item.id) === Number(selectedProject)
        );

        return project?.name || "Selected Project";
    };

    const getSprintName = () => {
        if (selectedSprint === "ALL") {
            return "All Sprints";
        }

        const sprint = sprints.find(
            (item) =>
                Number(item.id) === Number(selectedSprint)
        );

        return sprint?.name || "Selected Sprint";
    };

    if (loading) {
        return (
            <div className="reports-loading">
                <Spin size="large" />
                <p>Preparing project report...</p>
            </div>
        );
    }

    return (
        <div className="tasktide-reports-page">

            {/* HEADER */}
            <div className="reports-header">
                <div>
                    <div className="reports-eyebrow">
                        DELIVERY REPORT
                    </div>

                    <h1>Project Reports</h1>

                    <p>
                        A focused view of project progress,
                        task status and sprint delivery.
                    </p>
                </div>

                <Button
                    className="reports-refresh"
                    icon={<ReloadOutlined />}
                    onClick={loadReports}
                >
                    Refresh
                </Button>
            </div>

            {/* FILTERS */}
            <div className="reports-filters">

                <div className="report-filter">
                    <label>PROJECT</label>

                    <Select
                        value={selectedProject}
                        onChange={setSelectedProject}
                        className="report-select"
                        options={[
                            {
                                value: "ALL",
                                label: "All Projects"
                            },
                            ...projects.map((project) => ({
                                value: project.id,
                                label: project.name
                            }))
                        ]}
                    />
                </div>

                <div className="report-filter">
                    <label>SPRINT</label>

                    <Select
                        value={selectedSprint}
                        onChange={setSelectedSprint}
                        className="report-select"
                        options={[
                            {
                                value: "ALL",
                                label: "All Sprints"
                            },
                            ...availableSprints.map((sprint) => ({
                                value: sprint.id,
                                label: sprint.name
                            }))
                        ]}
                    />
                </div>

            </div>

            {/* REPORT CONTEXT */}
            <div className="report-context">
                <div>
                    <span>REPORTING ON</span>
                    <strong>{getProjectName()}</strong>
                </div>

                <div>
                    <span>SPRINT</span>
                    <strong>{getSprintName()}</strong>
                </div>
            </div>

            {/* MAIN METRICS */}
            <section className="report-metrics">

                <div className="report-metric-card primary">
                    <div className="metric-icon">
                        <FileTextOutlined />
                    </div>

                    <div>
                        <span>TOTAL TASKS</span>
                        <strong>{statistics.total}</strong>
                    </div>
                </div>

                <div className="report-metric-card">
                    <div className="metric-icon">
                        <CheckCircleOutlined />
                    </div>

                    <div>
                        <span>COMPLETED</span>
                        <strong>{statistics.completed}</strong>
                    </div>
                </div>

                <div className="report-metric-card">
                    <div className="metric-icon">
                        <ClockCircleOutlined />
                    </div>

                    <div>
                        <span>IN PROGRESS</span>
                        <strong>{statistics.inProgress}</strong>
                    </div>
                </div>

                <div className="report-metric-card">
                    <div className="metric-icon">
                        <BarChartOutlined />
                    </div>

                    <div>
                        <span>COMPLETION</span>
                        <strong>{statistics.completion}%</strong>
                    </div>
                </div>

            </section>

            {/* DELIVERY OVERVIEW */}
            <section className="reports-main-grid">

                <div className="report-panel delivery-panel">

                    <div className="panel-heading">
                        <div>
                            <span className="panel-label">
                                DELIVERY STATUS
                            </span>

                            <h2>Task Progress</h2>
                        </div>

                        <span className="task-count">
                            {statistics.total} tasks
                        </span>
                    </div>

                    <div className="delivery-progress">

                        <div
                            className="delivery-progress-fill"
                            style={{
                                width: `${statistics.completion}%`
                            }}
                        />

                    </div>

                    <div className="delivery-percent">
                        <strong>
                            {statistics.completion}%
                        </strong>

                        <span>
                            completed
                        </span>
                    </div>

                    <div className="status-list">

                        <div className="status-row">
                            <span>
                                <i className="status-dot done" />
                                Completed
                            </span>

                            <strong>
                                {statistics.completed}
                            </strong>
                        </div>

                        <div className="status-row">
                            <span>
                                <i className="status-dot progress" />
                                In Progress
                            </span>

                            <strong>
                                {statistics.inProgress}
                            </strong>
                        </div>

                        <div className="status-row">
                            <span>
                                <i className="status-dot review" />
                                Review
                            </span>

                            <strong>
                                {statistics.review}
                            </strong>
                        </div>

                        <div className="status-row">
                            <span>
                                <i className="status-dot todo" />
                                To Do
                            </span>

                            <strong>
                                {statistics.todo}
                            </strong>
                        </div>

                    </div>

                </div>

                {/* PRIORITY */}
                <div className="report-panel priority-panel">

                    <div className="panel-heading">
                        <div>
                            <span className="panel-label">
                                PRIORITY
                            </span>

                            <h2>Workload</h2>
                        </div>

                        <WarningOutlined />
                    </div>

                    <div className="priority-item">
                        <div className="priority-info">
                            <span>High</span>
                            <strong>{statistics.high}</strong>
                        </div>

                        <div className="priority-bar">
                            <div
                                style={{
                                    width:
                                        statistics.total === 0
                                            ? "0%"
                                            : `${
                                                  (statistics.high /
                                                      statistics.total) *
                                                  100
                                              }%`
                                }}
                            />
                        </div>
                    </div>

                    <div className="priority-item">
                        <div className="priority-info">
                            <span>Medium</span>
                            <strong>{statistics.medium}</strong>
                        </div>

                        <div className="priority-bar">
                            <div
                                style={{
                                    width:
                                        statistics.total === 0
                                            ? "0%"
                                            : `${
                                                  (statistics.medium /
                                                      statistics.total) *
                                                  100
                                              }%`
                                }}
                            />
                        </div>
                    </div>

                    <div className="priority-item">
                        <div className="priority-info">
                            <span>Low</span>
                            <strong>{statistics.low}</strong>
                        </div>

                        <div className="priority-bar">
                            <div
                                style={{
                                    width:
                                        statistics.total === 0
                                            ? "0%"
                                            : `${
                                                  (statistics.low /
                                                      statistics.total) *
                                                  100
                                              }%`
                                }}
                            />
                        </div>
                    </div>

                </div>

            </section>

            {/* SPRINT REPORT */}
            <section className="report-panel sprint-report-panel">

                <div className="panel-heading">
                    <div>
                        <span className="panel-label">
                            SPRINT DELIVERY
                        </span>

                        <h2>Sprint Progress</h2>
                    </div>
                </div>

                {sprintReports.length === 0 ? (
                    <div className="report-empty">
                        No sprints available for this project.
                    </div>
                ) : (
                    <div className="sprint-report-list">

                        {sprintReports.map((sprint) => (
                            <div
                                className="sprint-report-row"
                                key={sprint.id}
                            >
                                <div className="sprint-report-name">
                                    <strong>
                                        {sprint.name}
                                    </strong>

                                    <span>
                                        {sprint.completed} of{" "}
                                        {sprint.total} tasks completed
                                    </span>
                                </div>

                                <div className="sprint-report-progress">
                                    <div className="sprint-bar">
                                        <div
                                            style={{
                                                width: `${sprint.progress}%`
                                            }}
                                        />
                                    </div>

                                    <strong>
                                        {sprint.progress}%
                                    </strong>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}