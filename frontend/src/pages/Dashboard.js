import React from "react";
import {
    ProjectOutlined,
    CheckCircleOutlined,
    TeamOutlined,
    FileDoneOutlined,
    ArrowRightOutlined,
    ClockCircleOutlined,
    CalendarOutlined
} from "@ant-design/icons";

import "../styles/Dashboard.css";

export default function Dashboard() {

    const metrics = [
        {
            label: "Projects",
            value: "08",
            note: "2 active",
            icon: <ProjectOutlined />
        },
        {
            label: "Open tasks",
            value: "16",
            note: "5 due soon",
            icon: <FileDoneOutlined />
        },
        {
            label: "Completed",
            value: "36",
            note: "This sprint",
            icon: <CheckCircleOutlined />
        },
        {
            label: "Members",
            value: "15",
            note: "Across teams",
            icon: <TeamOutlined />
        }
    ];

    const activities = [
        {
            title: "API integration completed",
            project: "TaskTide",
            time: "18 min ago",
            icon: <CheckCircleOutlined />
        },
        {
            title: "Sprint planning updated",
            project: "Employee Portal",
            time: "1 hr ago",
            icon: <CalendarOutlined />
        },
        {
            title: "New task assigned",
            project: "TaskTide",
            time: "2 hrs ago",
            icon: <FileDoneOutlined />
        }
    ];

    return (
        <div className="dashboard-page">

            {/* HEADER */}

            <section className="dashboard-header">

                <div>
                    <span className="dashboard-eyebrow">
                        WORKSPACE
                    </span>

                    <h1>
                        Good morning.
                    </h1>

                    <p>
                        Here's a quick look at what is happening across your workspace.
                    </p>
                </div>

                <div className="dashboard-period">
                    <span>VIEW</span>
                    <strong>This week</strong>
                </div>

            </section>


            {/* METRICS */}

            <section className="dashboard-metrics">

                {metrics.map((item) => (

                    <div
                        className="metric-card"
                        key={item.label}
                    >

                        <div className="metric-icon">
                            {item.icon}
                        </div>

                        <div className="metric-content">

                            <span>{item.label}</span>

                            <strong>{item.value}</strong>

                            <small>{item.note}</small>

                        </div>

                    </div>

                ))}

            </section>


            {/* MAIN GRID */}

            <section className="dashboard-main-grid">


                {/* SPRINT */}

                <div className="sprint-card">

                    <div className="panel-heading">

                        <div>
                            <span>CURRENT SPRINT</span>
                            <h2>Sprint 04</h2>
                        </div>

                        <div className="sprint-status">
                            ON TRACK
                        </div>

                    </div>


                    <p className="sprint-description">
                        Your team is making steady progress.
                        Keep the remaining work moving toward completion.
                    </p>


                    <div className="sprint-progress">

                        <div className="progress-heading">
                            <span>Overall progress</span>
                            <strong>72%</strong>
                        </div>

                        <div className="progress-bar">
                            <div
                                className="progress-value"
                                style={{ width: "72%" }}
                            />
                        </div>

                    </div>


                    <div className="sprint-breakdown">

                        <div>
                            <strong>18</strong>
                            <span>Planned</span>
                        </div>

                        <div>
                            <strong>11</strong>
                            <span>In progress</span>
                        </div>

                        <div>
                            <strong>5</strong>
                            <span>Review</span>
                        </div>

                        <div>
                            <strong>36</strong>
                            <span>Done</span>
                        </div>

                    </div>


                    <button className="sprint-button">
                        Open sprint
                        <ArrowRightOutlined />
                    </button>

                </div>


                {/* ACTIVITY */}

                <div className="activity-card">

                    <div className="panel-heading">

                        <div>
                            <span>RECENT</span>
                            <h2>Activity</h2>
                        </div>

                        <ClockCircleOutlined />

                    </div>


                    <div className="activity-list">

                        {activities.map((activity, index) => (

                            <div
                                className="activity-row"
                                key={index}
                            >

                                <div className="activity-icon">
                                    {activity.icon}
                                </div>

                                <div className="activity-text">
                                    <strong>
                                        {activity.title}
                                    </strong>

                                    <span>
                                        {activity.project}
                                    </span>
                                </div>

                                <time>
                                    {activity.time}
                                </time>

                            </div>

                        ))}

                    </div>

                </div>

            </section>


            {/* WORKFLOW */}

            <section className="workflow-card">

                <div className="workflow-heading">

                    <div>
                        <span>WORKFLOW</span>
                        <h2>Task progress</h2>
                    </div>

                    <span className="workflow-total">
                        70 tasks
                    </span>

                </div>


                <div className="workflow-track">

                    <div className="workflow-segment planned">
                        <strong>18</strong>
                        <span>Planned</span>
                    </div>

                    <div className="workflow-segment progress">
                        <strong>11</strong>
                        <span>In progress</span>
                    </div>

                    <div className="workflow-segment review">
                        <strong>5</strong>
                        <span>Review</span>
                    </div>

                    <div className="workflow-segment done">
                        <strong>36</strong>
                        <span>Done</span>
                    </div>

                </div>

            </section>

        </div>
    );
}