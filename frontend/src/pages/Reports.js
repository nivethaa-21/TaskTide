import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Button,
    DatePicker,
    Select,
    Spin,
    Tag,
    message
} from "antd";
import {
    ArrowLeftOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    FileDoneOutlined,
    ProjectOutlined,
    ReloadOutlined,
    TeamOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

import api from "../services/api";
import "../styles/Reports.css";

const STATUS_LIST = [
    {
        key: "TODO",
        label: "To Do"
    },
    {
        key: "IN_PROGRESS",
        label: "In Progress"
    },
    {
        key: "REVIEW",
        label: "Review"
    },
    {
        key: "DONE",
        label: "Done"
    }
];

const PRIORITY_LIST = [
    "LOW",
    "MEDIUM",
    "HIGH"
];

export default function Reports() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [selectedProject, setSelectedProject] =
        useState("ALL");

    const [selectedSprint, setSelectedSprint] =
        useState("ALL");

    const [selectedMonth, setSelectedMonth] =
        useState(dayjs());

    const loadReports = async (showRefresh = false) => {
        if (showRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const [
                projectsResponse,
                sprintsResponse,
                tasksResponse,
                usersResponse
            ] = await Promise.all([
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
            ]);

            setProjects(
                Array.isArray(projectsResponse.data)
                    ? projectsResponse.data
                    : []
            );

            setSprints(
                Array.isArray(sprintsResponse.data)
                    ? sprintsResponse.data
                    : []
            );

            setTasks(
                Array.isArray(tasksResponse.data)
                    ? tasksResponse.data
                    : []
            );

            setUsers(
                Array.isArray(usersResponse.data)
                    ? usersResponse.data
                    : []
            );
        } catch (error) {
            console.error(
                "Failed to load reports:",
                error
            );

            if (error.response?.status === 403) {
                message.error(
                    "You do not have permission to view reports."
                );
            } else {
                message.error(
                    "Unable to load report data."
                );
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    /*
     * Filter tasks by project, sprint and month.
     */
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const projectId =
                task.sprint?.project?.id;

            const sprintId =
                task.sprint?.id;

            const taskDate = task.dueDate
                ? dayjs(task.dueDate)
                : null;

            const projectMatches =
                selectedProject === "ALL" ||
                String(projectId) ===
                    String(selectedProject);

            const sprintMatches =
                selectedSprint === "ALL" ||
                String(sprintId) ===
                    String(selectedSprint);

            const monthMatches =
                !selectedMonth ||
                !taskDate ||
                taskDate.month() ===
                    selectedMonth.month();

            return (
                projectMatches &&
                sprintMatches &&
                monthMatches
            );
        });
    }, [
        tasks,
        selectedProject,
        selectedSprint,
        selectedMonth
    ]);

    /*
     * Statistics.
     */
    const totalTasks = filteredTasks.length;

    const completedTasks =
        filteredTasks.filter(
            (task) => task.status === "DONE"
        ).length;

    const inProgressTasks =
        filteredTasks.filter(
            (task) =>
                task.status === "IN_PROGRESS"
        ).length;

    const reviewTasks =
        filteredTasks.filter(
            (task) => task.status === "REVIEW"
        ).length;

    const todoTasks =
        filteredTasks.filter(
            (task) => task.status === "TODO"
        ).length;

    const completionRate =
        totalTasks === 0
            ? 0
            : Math.round(
                  (completedTasks /
                      totalTasks) *
                      100
              );

    /*
     * Status percentages.
     */
    const getStatusPercentage = (count) => {
        if (totalTasks === 0) {
            return 0;
        }

        return Math.round(
            (count / totalTasks) * 100
        );
    };

    /*
     * Priority statistics.
     */
    const priorityStats = PRIORITY_LIST.map(
        (priority) => ({
            priority,
            count: filteredTasks.filter(
                (task) =>
                    task.priority === priority
            ).length
        })
    );

    /*
     * Project progress.
     */
    const projectStats = useMemo(() => {
        return projects
            .map((project) => {
                const projectTasks =
                    filteredTasks.filter(
                        (task) =>
                            String(
                                task.sprint?.project
                                    ?.id
                            ) ===
                            String(project.id)
                    );

                const completed =
                    projectTasks.filter(
                        (task) =>
                            task.status ===
                            "DONE"
                    ).length;

                const percentage =
                    projectTasks.length === 0
                        ? 0
                        : Math.round(
                              (completed /
                                  projectTasks.length) *
                                  100
                          );

                return {
                    ...project,
                    taskCount:
                        projectTasks.length,
                    completed,
                    percentage
                };
            })
            .filter(
                (project) =>
                    project.taskCount > 0
            )
            .sort(
                (a, b) =>
                    b.taskCount -
                    a.taskCount
            );
    }, [projects, filteredTasks]);

    /*
     * Sprint options depend on selected project.
     */
    const availableSprints = useMemo(() => {
        if (selectedProject === "ALL") {
            return sprints;
        }

        return sprints.filter(
            (sprint) =>
                String(
                    sprint.project?.id
                ) ===
                String(selectedProject)
        );
    }, [sprints, selectedProject]);

    /*
     * Clear sprint when changing project.
     */
    const handleProjectChange = (value) => {
        setSelectedProject(value);
        setSelectedSprint("ALL");
    };

    if (loading) {
        return (
            <div className="reports-loading">
                <Spin size="large" />
                <p>Preparing reports...</p>
            </div>
        );
    }

    return (
        <div className="reports-page">

            {/* =================================================
                HEADER
               ================================================= */}

            <div className="reports-header">

                <div className="reports-heading">

                    <Button
                        type="text"
                        icon={
                            <ArrowLeftOutlined />
                        }
                        className="reports-back-button"
                        onClick={() =>
                            navigate(
                                "/dashboard"
                            )
                        }
                    >
                        Dashboard
                    </Button>

                    <span className="reports-eyebrow">
                        WORKSPACE ANALYTICS
                    </span>

                    <h1>Reports</h1>

                    <p>
                        Understand delivery,
                        workload and sprint
                        progress at a glance.
                    </p>

                </div>

                <Button
                    icon={
                        <ReloadOutlined />
                    }
                    loading={refreshing}
                    onClick={() =>
                        loadReports(true)
                    }
                    className="refresh-button"
                >
                    Refresh
                </Button>

            </div>

            {/* =================================================
                FILTERS
               ================================================= */}

            <div className="reports-filters">

                <div className="filter-item">
                    <label>PROJECT</label>

                    <Select
                        value={selectedProject}
                        onChange={
                            handleProjectChange
                        }
                        options={[
                            {
                                value: "ALL",
                                label:
                                    "All projects"
                            },
                            ...projects.map(
                                (project) => ({
                                    value:
                                        project.id,
                                    label:
                                        project.name
                                })
                            )
                        ]}
                    />
                </div>

                <div className="filter-item">
                    <label>SPRINT</label>

                    <Select
                        value={selectedSprint}
                        onChange={
                            setSelectedSprint
                        }
                        options={[
                            {
                                value: "ALL",
                                label:
                                    "All sprints"
                            },
                            ...availableSprints.map(
                                (sprint) => ({
                                    value:
                                        sprint.id,
                                    label:
                                        sprint.name
                                })
                            )
                        ]}
                    />
                </div>

                <div className="filter-item">
                    <label>MONTH</label>

                    <DatePicker
                        picker="month"
                        value={
                            selectedMonth
                        }
                        onChange={
                            setSelectedMonth
                        }
                        allowClear
                    />
                </div>

            </div>

            {/* =================================================
                KPI CARDS
               ================================================= */}

            <div className="report-kpis">

                <div className="report-kpi">
                    <div className="kpi-icon">
                        <FileDoneOutlined />
                    </div>

                    <div>
                        <span>
                            TOTAL TASKS
                        </span>

                        <strong>
                            {totalTasks}
                        </strong>
                    </div>
                </div>

                <div className="report-kpi">
                    <div className="kpi-icon">
                        <CheckCircleOutlined />
                    </div>

                    <div>
                        <span>
                            COMPLETED
                        </span>

                        <strong>
                            {completedTasks}
                        </strong>
                    </div>
                </div>

                <div className="report-kpi">
                    <div className="kpi-icon">
                        <ClockCircleOutlined />
                    </div>

                    <div>
                        <span>
                            IN PROGRESS
                        </span>

                        <strong>
                            {inProgressTasks}
                        </strong>
                    </div>
                </div>

                <div className="report-kpi">
                    <div className="kpi-icon">
                        <TeamOutlined />
                    </div>

                    <div>
                        <span>
                            TEAM MEMBERS
                        </span>

                        <strong>
                            {users.length}
                        </strong>
                    </div>
                </div>

            </div>

            {/* =================================================
                MAIN REPORT GRID
               ================================================= */}

            <div className="reports-grid">

                {/* Completion */}
                <section className="report-card completion-card">

                    <div className="report-card-heading">
                        <div>
                            <span>
                                DELIVERY
                            </span>

                            <h2>
                                Completion rate
                            </h2>
                        </div>

                        <strong className="completion-number">
                            {completionRate}%
                        </strong>
                    </div>

                    <div className="large-progress">

                        <div
                            className="large-progress-fill"
                            style={{
                                width: `${completionRate}%`
                            }}
                        />

                    </div>

                    <div className="completion-meta">
                        <span>
                            {completedTasks} of{" "}
                            {totalTasks} tasks
                            completed
                        </span>

                        <span>
                            {totalTasks -
                                completedTasks}{" "}
                            remaining
                        </span>
                    </div>

                </section>

                {/* Status */}
                <section className="report-card">

                    <div className="report-card-heading">
                        <div>
                            <span>
                                WORKFLOW
                            </span>

                            <h2>
                                Task distribution
                            </h2>
                        </div>
                    </div>

                    <div className="status-list">

                        {STATUS_LIST.map(
                            (status) => {
                                const count =
                                    filteredTasks.filter(
                                        (task) =>
                                            task.status ===
                                            status.key
                                    ).length;

                                const percentage =
                                    getStatusPercentage(
                                        count
                                    );

                                return (
                                    <div
                                        className="status-row"
                                        key={
                                            status.key
                                        }
                                    >

                                        <div className="status-row-title">
                                            <span>
                                                {
                                                    status.label
                                                }
                                            </span>

                                            <strong>
                                                {count}
                                            </strong>
                                        </div>

                                        <div className="status-bar">
                                            <div
                                                className="status-bar-fill"
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />
                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>

                </section>

            </div>

            {/* =================================================
                PRIORITY + PROJECTS
               ================================================= */}

            <div className="reports-grid">

                {/* Priority */}
                <section className="report-card">

                    <div className="report-card-heading">
                        <div>
                            <span>
                                PRIORITY
                            </span>

                            <h2>
                                Task priority
                            </h2>
                        </div>
                    </div>

                    <div className="priority-list">

                        {priorityStats.map(
                            (item) => (
                                <div
                                    className="priority-row"
                                    key={
                                        item.priority
                                    }
                                >

                                    <div className="priority-name">
                                        <span
                                            className={`priority-dot priority-${item.priority.toLowerCase()}`}
                                        />

                                        <span>
                                            {
                                                item.priority
                                            }
                                        </span>
                                    </div>

                                    <strong>
                                        {
                                            item.count
                                        }
                                    </strong>

                                </div>
                            )
                        )}

                    </div>

                </section>

                {/* Projects */}
                <section className="report-card projects-report-card">

                    <div className="report-card-heading">
                        <div>
                            <span>
                                PROJECTS
                            </span>

                            <h2>
                                Project progress
                            </h2>
                        </div>

                        <ProjectOutlined />
                    </div>

                    {projectStats.length >
                    0 ? (
                        <div className="project-report-list">

                            {projectStats
                                .slice(0, 5)
                                .map(
                                    (
                                        project
                                    ) => (
                                        <div
                                            className="project-report-row"
                                            key={
                                                project.id
                                            }
                                        >

                                            <div className="project-report-info">

                                                <div>
                                                    <strong>
                                                        {
                                                            project.name
                                                        }
                                                    </strong>

                                                    <span>
                                                        {
                                                            project.completed
                                                        }{" "}
                                                        /{" "}
                                                        {
                                                            project.taskCount
                                                        }{" "}
                                                        completed
                                                    </span>
                                                </div>

                                                <b>
                                                    {
                                                        project.percentage
                                                    }%
                                                </b>

                                            </div>

                                            <div className="project-report-bar">

                                                <div
                                                    style={{
                                                        width: `${project.percentage}%`
                                                    }}
                                                />

                                            </div>

                                        </div>
                                    )
                                )}

                        </div>
                    ) : (
                        <div className="report-empty">
                            <ProjectOutlined />
                            <p>
                                No project task
                                data available
                            </p>
                        </div>
                    )}

                </section>

            </div>

            {/* =================================================
                SPRINT SUMMARY
               ================================================= */}

            <section className="report-card sprint-report-card">

                <div className="report-card-heading">

                    <div>
                        <span>
                            SPRINT OVERVIEW
                        </span>

                        <h2>
                            Active sprint
                            performance
                        </h2>
                    </div>

                    <Tag className="report-count-tag">
                        {availableSprints.length}{" "}
                        sprints
                    </Tag>

                </div>

                <div className="sprint-report-table">

                    <div className="sprint-table-header">
                        <span>
                            SPRINT
                        </span>

                        <span>
                            PROJECT
                        </span>

                        <span>
                            DATES
                        </span>

                        <span>
                            TASKS
                        </span>

                        <span>
                            PROGRESS
                        </span>
                    </div>

                    {availableSprints
                        .slice(0, 6)
                        .map((sprint) => {

                            const sprintTasks =
                                filteredTasks.filter(
                                    (task) =>
                                        String(
                                            task.sprint
                                                ?.id
                                        ) ===
                                        String(
                                            sprint.id
                                        )
                                );

                            const done =
                                sprintTasks.filter(
                                    (task) =>
                                        task.status ===
                                        "DONE"
                                ).length;

                            const percentage =
                                sprintTasks.length ===
                                0
                                    ? 0
                                    : Math.round(
                                          (done /
                                              sprintTasks.length) *
                                              100
                                      );

                            return (
                                <div
                                    className="sprint-table-row"
                                    key={
                                        sprint.id
                                    }
                                >

                                    <strong>
                                        {
                                            sprint.name
                                        }
                                    </strong>

                                    <span>
                                        {sprint
                                            .project
                                            ?.name ||
                                            "Project"}
                                    </span>

                                    <span>
                                        {sprint.startDate
                                            ? dayjs(
                                                  sprint.startDate
                                              ).format(
                                                  "DD MMM"
                                              )
                                            : "-"}{" "}
                                        →{" "}
                                        {sprint.endDate
                                            ? dayjs(
                                                  sprint.endDate
                                              ).format(
                                                  "DD MMM YYYY"
                                              )
                                            : "-"}
                                    </span>

                                    <span>
                                        {
                                            sprintTasks.length
                                        }
                                    </span>

                                    <div className="sprint-progress-cell">

                                        <div className="mini-progress">
                                            <div
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />
                                        </div>

                                        <b>
                                            {
                                                percentage
                                            }%
                                        </b>

                                    </div>

                                </div>
                            );
                        })}

                    {availableSprints.length ===
                        0 && (
                        <div className="report-empty">
                            <p>
                                No sprint data
                                available.
                            </p>
                        </div>
                    )}

                </div>

            </section>

        </div>
    );
}