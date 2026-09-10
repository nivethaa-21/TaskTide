import React, {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import {
    BarChartOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    FlagOutlined,
    ProjectOutlined,
    ReloadOutlined,
    TeamOutlined
} from "@ant-design/icons";

import api from "../services/api";
import "../styles/Reports.css";

const STATUS_ORDER = [
    "TODO",
    "IN_PROGRESS",
    "REVIEW",
    "DONE"
];

const STATUS_LABELS = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    REVIEW: "Review",
    DONE: "Done"
};

export default function Reports() {

    const [projects, setProjects] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);

    const [selectedProject, setSelectedProject] =
        useState("ALL");

    const [selectedSprint, setSelectedSprint] =
        useState("ALL");

    const [selectedMonth, setSelectedMonth] =
        useState("");

    const [loading, setLoading] = useState(true);

    /* =====================================================
       LOAD REPORT DATA
       ===================================================== */

    const loadReports = useCallback(async () => {

        try {

            setLoading(true);

            const [
                projectResponse,
                sprintResponse,
                taskResponse,
                userResponse
            ] = await Promise.all([
                api.get("/projects"),
                api.get("/sprints"),
                api.get("/tasks"),
                api.get("/users")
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

            setUsers(
                Array.isArray(userResponse.data)
                    ? userResponse.data
                    : []
            );

        } catch (error) {

            console.error(
                "Reports loading error:",
                error
            );

            alert(
                error?.response?.data?.message ||
                "Unable to load reports."
            );

        } finally {

            setLoading(false);

        }

    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    /* =====================================================
       HELPER FUNCTIONS
       ===================================================== */

    const getTaskProjectId = (task) => {

        return (
            task?.sprint?.project?.id ??
            task?.project?.id ??
            task?.sprint?.projectId ??
            task?.projectId
        );

    };

    const getTaskSprintId = (task) => {

        return (
            task?.sprint?.id ??
            task?.sprintId
        );

    };

    const getSprintProjectId = (sprint) => {

        return (
            sprint?.project?.id ??
            sprint?.projectId
        );

    };

    /* =====================================================
       AVAILABLE SPRINTS
       ===================================================== */

    const availableSprints = useMemo(() => {

        if (selectedProject === "ALL") {
            return sprints;
        }

        return sprints.filter((sprint) => {

            const sprintProjectId =
                getSprintProjectId(sprint);

            return (
                Number(sprintProjectId) ===
                Number(selectedProject)
            );

        });

    }, [
        sprints,
        selectedProject
    ]);

    /* =====================================================
       FILTERED TASKS
       ===================================================== */

    const filteredTasks = useMemo(() => {

        return tasks.filter((task) => {

            const projectId =
                getTaskProjectId(task);

            const sprintId =
                getTaskSprintId(task);

            const projectMatch =
                selectedProject === "ALL" ||
                Number(projectId) ===
                Number(selectedProject);

            const sprintMatch =
                selectedSprint === "ALL" ||
                Number(sprintId) ===
                Number(selectedSprint);

            const monthMatch =
                !selectedMonth ||
                String(
                    task?.dueDate || ""
                ).startsWith(selectedMonth);

            return (
                projectMatch &&
                sprintMatch &&
                monthMatch
            );

        });

    }, [
        tasks,
        selectedProject,
        selectedSprint,
        selectedMonth
    ]);

    /* =====================================================
       STATISTICS
       ===================================================== */

    const statistics = useMemo(() => {

        const total =
            filteredTasks.length;

        const done =
            filteredTasks.filter(
                (task) =>
                    String(task?.status)
                        .toUpperCase() ===
                    "DONE"
            ).length;

        const inProgress =
            filteredTasks.filter(
                (task) =>
                    String(task?.status)
                        .toUpperCase() ===
                    "IN_PROGRESS"
            ).length;

        const review =
            filteredTasks.filter(
                (task) =>
                    String(task?.status)
                        .toUpperCase() ===
                    "REVIEW"
            ).length;

        const todo =
            filteredTasks.filter(
                (task) =>
                    String(task?.status)
                        .toUpperCase() ===
                    "TODO"
            ).length;

        const high =
            filteredTasks.filter(
                (task) =>
                    String(task?.priority)
                        .toUpperCase() ===
                    "HIGH"
            ).length;

        const medium =
            filteredTasks.filter(
                (task) =>
                    String(task?.priority)
                        .toUpperCase() ===
                    "MEDIUM"
            ).length;

        const low =
            filteredTasks.filter(
                (task) =>
                    String(task?.priority)
                        .toUpperCase() ===
                    "LOW"
            ).length;

        const completion =
            total === 0
                ? 0
                : Math.round(
                    (done / total) * 100
                );

        return {
            total,
            done,
            inProgress,
            review,
            todo,
            high,
            medium,
            low,
            completion
        };

    }, [filteredTasks]);

    /* =====================================================
       STATUS DATA
       ===================================================== */

    const statusData = useMemo(() => {

        return STATUS_ORDER.map((status) => ({

            key: status,

            label:
                STATUS_LABELS[status],

            count:
                filteredTasks.filter(
                    (task) =>
                        String(task?.status)
                            .toUpperCase() ===
                        status
                ).length

        }));

    }, [filteredTasks]);

    /* =====================================================
       PROJECT PROGRESS
       ===================================================== */

    const projectProgress = useMemo(() => {

        return projects

            .map((project) => {

                const projectTasks =
                    filteredTasks.filter(
                        (task) =>
                            Number(
                                getTaskProjectId(task)
                            ) ===
                            Number(project.id)
                    );

                const completed =
                    projectTasks.filter(
                        (task) =>
                            String(task?.status)
                                .toUpperCase() ===
                            "DONE"
                    ).length;

                const total =
                    projectTasks.length;

                return {

                    ...project,

                    total,

                    completed,

                    percentage:
                        total === 0
                            ? 0
                            : Math.round(
                                (completed / total) *
                                100
                            )

                };

            })

            .filter(
                (project) =>
                    project.total > 0
            );

    }, [
        projects,
        filteredTasks
    ]);

    /* =====================================================
       SPRINT OVERVIEW
       ===================================================== */

    const sprintOverview = useMemo(() => {

        return sprints

            .filter((sprint) => {

                if (
                    selectedProject ===
                    "ALL"
                ) {
                    return true;
                }

                return (
                    Number(
                        getSprintProjectId(
                            sprint
                        )
                    ) ===
                    Number(selectedProject)
                );

            })

            .map((sprint) => {

                const sprintTasks =
                    filteredTasks.filter(
                        (task) =>
                            Number(
                                getTaskSprintId(
                                    task
                                )
                            ) ===
                            Number(sprint.id)
                    );

                const completed =
                    sprintTasks.filter(
                        (task) =>
                            String(task?.status)
                                .toUpperCase() ===
                            "DONE"
                    ).length;

                const total =
                    sprintTasks.length;

                return {

                    ...sprint,

                    total,

                    completed,

                    percentage:
                        total === 0
                            ? 0
                            : Math.round(
                                (completed / total) *
                                100
                            )

                };

            })

            .filter(
                (sprint) =>
                    sprint.total > 0
            );

    }, [
        sprints,
        filteredTasks,
        selectedProject
    ]);

    /* =====================================================
       BAR HEIGHT
       ===================================================== */

    const getBarHeight = (count) => {

        if (statistics.total === 0) {
            return 0;
        }

        return Math.max(
            8,
            Math.round(
                (count /
                    statistics.total) *
                150
            )
        );

    };

    /* =====================================================
       RENDER
       ===================================================== */

    return (

        <div className="tasktide-reports-page">

            {/* HEADER */}

            <div className="reports-header">

                <div>

                    <div className="reports-eyebrow">
                        WORKSPACE INTELLIGENCE
                    </div>

                    <h1>
                        Reports & Insights
                    </h1>

                    <p>
                        Understand delivery progress,
                        workload and sprint performance
                        from your live workspace data.
                    </p>

                </div>

                <button
                    className="reports-refresh-button"
                    onClick={loadReports}
                    disabled={loading}
                >

                    <ReloadOutlined />

                    {loading
                        ? "Refreshing..."
                        : "Refresh"}

                </button>

            </div>


            {/* FILTERS */}

            <section className="reports-filter-bar">

                <div className="filter-heading">

                    <BarChartOutlined />

                    <div>

                        <strong>
                            Analyse workspace
                        </strong>

                        <span>
                            Adjust the view using live
                            project data.
                        </span>

                    </div>

                </div>


                <div className="report-filters">

                    {/* PROJECT */}

                    <select
                        value={selectedProject}
                        onChange={(e) => {

                            setSelectedProject(
                                e.target.value
                            );

                            setSelectedSprint(
                                "ALL"
                            );

                        }}
                    >

                        <option value="ALL">
                            All Projects
                        </option>

                        {projects.map(
                            (project) => (

                                <option
                                    key={
                                        project.id
                                    }
                                    value={
                                        project.id
                                    }
                                >
                                    {
                                        project.name
                                    }
                                </option>

                            )
                        )}

                    </select>


                    {/* SPRINT */}

                    <select
                        value={selectedSprint}
                        onChange={(e) =>
                            setSelectedSprint(
                                e.target.value
                            )
                        }
                    >

                        <option value="ALL">
                            All Sprints
                        </option>

                        {availableSprints.map(
                            (sprint) => (

                                <option
                                    key={
                                        sprint.id
                                    }
                                    value={
                                        sprint.id
                                    }
                                >
                                    {
                                        sprint.name
                                    }
                                </option>

                            )
                        )}

                    </select>


                    {/* MONTH */}

                    <input
                        type="month"
                        value={
                            selectedMonth
                        }
                        onChange={(e) =>
                            setSelectedMonth(
                                e.target.value
                            )
                        }
                    />

                </div>

            </section>


            {/* LOADING */}

            {loading ? (

                <div className="reports-loading">

                    <div className="reports-loading-mark">
                        T
                    </div>

                    <h2>
                        Building report...
                    </h2>

                    <p>
                        Analysing your workspace data
                    </p>

                </div>

            ) : (

                <>

                    {/* KPI */}

                    <section className="reports-kpi-grid">

                        <div className="report-kpi">

                            <div className="kpi-icon">
                                <BarChartOutlined />
                            </div>

                            <span>
                                TOTAL TASKS
                            </span>

                            <strong>
                                {
                                    statistics.total
                                }
                            </strong>

                            <small>
                                Across current view
                            </small>

                        </div>


                        <div className="report-kpi">

                            <div className="kpi-icon">
                                <CheckCircleOutlined />
                            </div>

                            <span>
                                COMPLETED
                            </span>

                            <strong>
                                {
                                    statistics.done
                                }
                            </strong>

                            <small>
                                {
                                    statistics.completion
                                }
                                % completion
                            </small>

                        </div>


                        <div className="report-kpi">

                            <div className="kpi-icon">
                                <ClockCircleOutlined />
                            </div>

                            <span>
                                IN PROGRESS
                            </span>

                            <strong>
                                {
                                    statistics.inProgress
                                }
                            </strong>

                            <small>
                                Active work
                            </small>

                        </div>


                        <div className="report-kpi">

                            <div className="kpi-icon">
                                <FlagOutlined />
                            </div>

                            <span>
                                HIGH PRIORITY
                            </span>

                            <strong>
                                {
                                    statistics.high
                                }
                            </strong>

                            <small>
                                Requires attention
                            </small>

                        </div>

                    </section>


                    {/* ANALYTICS */}

                    <section className="reports-main-grid">

                        {/* STATUS */}

                        <div className="report-panel status-panel">

                            <div className="panel-heading">

                                <div>

                                    <span>
                                        DELIVERY FLOW
                                    </span>

                                    <h2>
                                        Work by status
                                    </h2>

                                </div>

                                <strong>
                                    {
                                        statistics.completion
                                    }%
                                </strong>

                            </div>


                            <div className="status-chart">

                                {statusData.map(
                                    (item) => (

                                        <div
                                            className="status-bar-item"
                                            key={
                                                item.key
                                            }
                                        >

                                            <div className="bar-value">
                                                {
                                                    item.count
                                                }
                                            </div>

                                            <div className="bar-track">

                                                <div
                                                    className={
                                                        `status-bar ${item.key.toLowerCase()}`
                                                    }
                                                    style={{
                                                        height:
                                                            `${getBarHeight(
                                                                item.count
                                                            )}px`
                                                    }}
                                                />

                                            </div>

                                            <span>
                                                {
                                                    item.label
                                                }
                                            </span>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>


                        {/* PRIORITY */}

                        <div className="report-panel priority-panel">

                            <div className="panel-heading">

                                <div>

                                    <span>
                                        WORKLOAD
                                    </span>

                                    <h2>
                                        Priority mix
                                    </h2>

                                </div>

                                <FlagOutlined />

                            </div>


                            <div className="priority-list">

                                <div className="priority-row">

                                    <div>

                                        <span className="priority-dot high-dot" />

                                        <strong>
                                            High
                                        </strong>

                                    </div>

                                    <strong>
                                        {
                                            statistics.high
                                        }
                                    </strong>

                                </div>


                                <div className="priority-row">

                                    <div>

                                        <span className="priority-dot medium-dot" />

                                        <strong>
                                            Medium
                                        </strong>

                                    </div>

                                    <strong>
                                        {
                                            statistics.medium
                                        }
                                    </strong>

                                </div>


                                <div className="priority-row">

                                    <div>

                                        <span className="priority-dot low-dot" />

                                        <strong>
                                            Low
                                        </strong>

                                    </div>

                                    <strong>
                                        {
                                            statistics.low
                                        }
                                    </strong>

                                </div>

                            </div>


                            <div className="priority-total">

                                <span>
                                    Total prioritised work
                                </span>

                                <strong>
                                    {
                                        statistics.high +
                                        statistics.medium +
                                        statistics.low
                                    }
                                </strong>

                            </div>

                        </div>

                    </section>


                    {/* PROJECT PROGRESS */}

                    <section className="report-panel project-report-panel">

                        <div className="panel-heading">

                            <div>

                                <span>
                                    PROJECT LANDSCAPE
                                </span>

                                <h2>
                                    Delivery progress
                                </h2>

                            </div>

                            <ProjectOutlined />

                        </div>


                        {projectProgress.length ===
                        0 ? (

                            <div className="reports-empty">
                                No project task data is
                                available for this filter.
                            </div>

                        ) : (

                            <div className="project-report-list">

                                {projectProgress.map(
                                    (project) => (

                                        <div
                                            className="project-report-row"
                                            key={
                                                project.id
                                            }
                                        >

                                            <div className="project-report-name">

                                                <strong>
                                                    {
                                                        project.name
                                                    }
                                                </strong>

                                                <span>
                                                    {
                                                        project.completed
                                                    }
                                                    {" "}of{" "}
                                                    {
                                                        project.total
                                                    }
                                                    {" "}tasks
                                                    completed
                                                </span>

                                            </div>


                                            <div className="project-progress-track">

                                                <div
                                                    className="project-progress-fill"
                                                    style={{
                                                        width:
                                                            `${project.percentage}%`
                                                    }}
                                                />

                                            </div>


                                            <strong className="project-percentage">

                                                {
                                                    project.percentage
                                                }%

                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>

                        )}

                    </section>


                    {/* BOTTOM */}

                    <section className="reports-bottom-grid">

                        {/* SPRINT */}

                        <div className="report-panel sprint-report-panel">

                            <div className="panel-heading">

                                <div>

                                    <span>
                                        SPRINT PERFORMANCE
                                    </span>

                                    <h2>
                                        Sprint overview
                                    </h2>

                                </div>

                                <ClockCircleOutlined />

                            </div>


                            {sprintOverview.length ===
                            0 ? (

                                <div className="reports-empty">
                                    No sprint data is
                                    available.
                                </div>

                            ) : (

                                <div className="sprint-report-list">

                                    {sprintOverview.map(
                                        (sprint) => (

                                            <div
                                                className="sprint-report-item"
                                                key={
                                                    sprint.id
                                                }
                                            >

                                                <div className="sprint-report-top">

                                                    <strong>
                                                        {
                                                            sprint.name
                                                        }
                                                    </strong>

                                                    <span>
                                                        {
                                                            sprint.percentage
                                                        }%
                                                    </span>

                                                </div>


                                                <div className="sprint-mini-track">

                                                    <div
                                                        style={{
                                                            width:
                                                                `${sprint.percentage}%`
                                                        }}
                                                    />

                                                </div>


                                                <small>
                                                    {
                                                        sprint.completed
                                                    }
                                                    {" "}/{" "}
                                                    {
                                                        sprint.total
                                                    }
                                                    {" "}completed
                                                </small>

                                            </div>

                                        )
                                    )}

                                </div>

                            )}

                        </div>


                        {/* WORKSPACE */}

                        <div className="report-panel workspace-panel">

                            <div className="panel-heading">

                                <div>

                                    <span>
                                        WORKSPACE
                                    </span>

                                    <h2>
                                        Current snapshot
                                    </h2>

                                </div>

                                <TeamOutlined />

                            </div>


                            <div className="workspace-stats">

                                <div>

                                    <strong>
                                        {
                                            projects.length
                                        }
                                    </strong>

                                    <span>
                                        Projects
                                    </span>

                                </div>


                                <div>

                                    <strong>
                                        {
                                            sprints.length
                                        }
                                    </strong>

                                    <span>
                                        Sprints
                                    </span>

                                </div>


                                <div>

                                    <strong>
                                        {
                                            users.length
                                        }
                                    </strong>

                                    <span>
                                        Members
                                    </span>

                                </div>


                                <div>

                                    <strong>
                                        {
                                            tasks.length
                                        }
                                    </strong>

                                    <span>
                                        Total tasks
                                    </span>

                                </div>

                            </div>


                            <div className="workspace-note">

                                <CheckCircleOutlined />

                                <p>
                                    Report values are
                                    calculated directly
                                    from your current
                                    backend workspace
                                    data.
                                </p>

                            </div>

                        </div>

                    </section>

                </>

            )}

        </div>
    );
}