import React from "react";
import {
    ProjectOutlined,
    CheckCircleOutlined,
    TeamOutlined,
    FileDoneOutlined,
    ArrowUpOutlined,
    ClockCircleOutlined,
    RightOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";

import "../styles/Dashboard.css";

export default function Dashboard() {

    const metrics = [
        {
            label: "Projects",
            value: "08",
            note: "2 active now",
            icon: <ProjectOutlined />
        },
        {
            label: "Tasks",
            value: "52",
            note: "14 due this week",
            icon: <FileDoneOutlined />
        },
        {
            label: "Completed",
            value: "36",
            note: "+12% this sprint",
            icon: <CheckCircleOutlined />
        },
        {
            label: "Members",
            value: "15",
            note: "3 teams working",
            icon: <TeamOutlined />
        }
    ];

    const activities = [
        {
            title: "API integration completed",
            project: "TaskTide",
            time: "18 min ago"
        },
        {
            title: "Sprint planning updated",
            project: "Employee Portal",
            time: "1 hr ago"
        },
        {
            title: "New task assigned to you",
            project: "TaskTide",
            time: "2 hrs ago"
        }
    ];

    return (
        <div className="dashboard-page">

            {/* HEADER */}

            <div className="dashboard-header">

                <div>
                    <span className="dashboard-eyebrow">
                        YOUR WORKSPACE
                    </span>

                    <h1>
                        Good morning.
                        <span> Let’s make progress.</span>
                    </h1>

                    <p>
                        Here's what's moving across your projects today.
                    </p>
                </div>

                <div className="dashboard-date">
                    <span>THIS WEEK</span>
                    <strong>Project Pulse</strong>
                </div>

            </div>


            {/* MAIN FEATURE */}

            <div className="dashboard-feature">

                <div className="feature-copy">

                    <span className="feature-label">
                        CURRENT SPRINT
                    </span>

                    <h2>
                        Sprint 04
                    </h2>

                    <p>
                        Keep the momentum going. Your team has
                        completed most of the planned work.
                    </p>

                    <div className="feature-progress">

                        <div className="progress-top">
                            <span>Progress</span>
                            <strong>72%</strong>
                        </div>

                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: "72%" }}
                            />
                        </div>

                    </div>

                    <button className="feature-action">
                        Open sprint
                        <RightOutlined />
                    </button>

                </div>


                {/* VISUAL */}

                <div className="dashboard-orbit">

                    <div className="orbit orbit-one"></div>
                    <div className="orbit orbit-two"></div>

                    <div className="orbit-core">
                        <span>72%</span>
                        <small>ON TRACK</small>
                    </div>

                    <div className="orbit-dot dot-one"></div>
                    <div className="orbit-dot dot-two"></div>
                    <div className="orbit-dot dot-three"></div>

                </div>

            </div>


            {/* METRICS */}

            <div className="dashboard-metrics">

                {metrics.map((item) => (

                    <div
                        className="metric-item"
                        key={item.label}
                    >

                        <div className="metric-icon">
                            {item.icon}
                        </div>

                        <div className="metric-info">

                            <span>
                                {item.label}
                            </span>

                            <strong>
                                {item.value}
                            </strong>

                            <small>
                                {item.note}
                            </small>

                        </div>

                    </div>

                ))}

            </div>


            {/* LOWER SECTION */}

            <div className="dashboard-lower">


                {/* FLOW */}

                <div className="flow-panel">

                    <div className="section-heading">

                        <div>
                            <span>WORKFLOW</span>
                            <h3>Today's flow</h3>
                        </div>

                        <ThunderboltOutlined />

                    </div>


                    <div className="flow-line">

                        <div className="flow-step completed">

                            <div className="flow-number">
                                01
                            </div>

                            <div>
                                <strong>Planned</strong>
                                <span>18 tasks</span>
                            </div>

                        </div>


                        <div className="flow-connector"></div>


                        <div className="flow-step active">

                            <div className="flow-number">
                                02
                            </div>

                            <div>
                                <strong>In progress</strong>
                                <span>11 tasks</span>
                            </div>

                        </div>


                        <div className="flow-connector"></div>


                        <div className="flow-step">

                            <div className="flow-number">
                                03
                            </div>

                            <div>
                                <strong>Review</strong>
                                <span>5 tasks</span>
                            </div>

                        </div>


                        <div className="flow-connector"></div>


                        <div className="flow-step">

                            <div className="flow-number">
                                04
                            </div>

                            <div>
                                <strong>Done</strong>
                                <span>36 tasks</span>
                            </div>

                        </div>

                    </div>

                </div>


                {/* ACTIVITY */}

                <div className="activity-panel">

                    <div className="section-heading">

                        <div>
                            <span>RECENT</span>
                            <h3>Activity</h3>
                        </div>

                        <ArrowUpOutlined />

                    </div>


                    <div className="activity-list">

                        {activities.map((activity, index) => (

                            <div
                                className="activity-item"
                                key={index}
                            >

                                <div className="activity-marker">
                                    {index === 0
                                        ? <CheckCircleOutlined />
                                        : <ClockCircleOutlined />
                                    }
                                </div>

                                <div className="activity-content">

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

            </div>

        </div>
    );
}