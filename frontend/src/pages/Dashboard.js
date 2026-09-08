import React from "react";
import {
    Card,
    Col,
    Row,
    Statistic,
    Progress,
    Tag,
    Avatar,
    List
} from "antd";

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

    const stats = [
        {
            title: "Projects",
            value: 8,
            icon: <ProjectOutlined />,
            className: "project-stat",
            change: "+2 this month"
        },
        {
            title: "Tasks",
            value: 52,
            icon: <FileDoneOutlined />,
            className: "task-stat",
            change: "+12 this week"
        },
        {
            title: "Completed",
            value: 36,
            icon: <CheckCircleOutlined />,
            className: "completed-stat",
            change: "69% completion"
        },
        {
            title: "Members",
            value: 15,
            icon: <TeamOutlined />,
            className: "member-stat",
            change: "+3 new members"
        }
    ];

    const activities = [
        {
            avatar: "A",
            title: "Alex completed a task",
            description: "Authentication module",
            time: "12 min ago"
        },
        {
            avatar: "N",
            title: "New task assigned",
            description: "Design dashboard interface",
            time: "35 min ago"
        },
        {
            avatar: "S",
            title: "Sprint planning updated",
            description: "Sprint 04 · 18 tasks",
            time: "1 hour ago"
        },
        {
            avatar: "R",
            title: "Project status changed",
            description: "TaskTide → Active",
            time: "2 hours ago"
        }
    ];

    const deadlines = [
        {
            title: "Dashboard UI",
            date: "Today",
            priority: "HIGH"
        },
        {
            title: "API Integration",
            date: "Tomorrow",
            priority: "MEDIUM"
        },
        {
            title: "Sprint Review",
            date: "18 Sep",
            priority: "LOW"
        }
    ];

    return (
        <div className="dashboard-page">

            {/* HEADER */}
            <section className="dashboard-header">

                <div>
                    <div className="dashboard-eyebrow">
                        <span className="live-dot"></span>
                        WORKSPACE OVERVIEW
                    </div>

                    <h1>
                        Good morning,
                        <span> Nivetha.</span>
                    </h1>

                    <p>
                        Here's what's happening across your projects today.
                    </p>
                </div>

                <div className="header-status">

                    <div className="status-icon">
                        <ThunderboltOutlined />
                    </div>

                    <div>
                        <span>WORKSPACE HEALTH</span>
                        <strong>Excellent</strong>
                    </div>

                </div>

            </section>


            {/* STATISTICS */}
            <Row gutter={[18, 18]} className="stats-row">

                {stats.map((item) => (

                    <Col
                        xs={24}
                        sm={12}
                        lg={6}
                        key={item.title}
                    >

                        <Card
                            bordered={false}
                            className={`stat-card ${item.className}`}
                        >

                            <div className="stat-top">

                                <div className="stat-icon">
                                    {item.icon}
                                </div>

                                <span className="stat-arrow">
                                    <ArrowUpOutlined />
                                </span>

                            </div>

                            <Statistic
                                title={item.title}
                                value={item.value}
                            />

                            <div className="stat-change">
                                {item.change}
                            </div>

                        </Card>

                    </Col>

                ))}

            </Row>


            {/* MAIN DASHBOARD */}
            <Row
                gutter={[20, 20]}
                className="main-dashboard-grid"
            >

                {/* SPRINT */}
                <Col xs={24} lg={15}>

                    <Card
                        bordered={false}
                        className="dashboard-card sprint-card"
                    >

                        <div className="card-heading">

                            <div>

                                <span className="section-label">
                                    CURRENT SPRINT
                                </span>

                                <h2>Sprint 04</h2>

                                <p>
                                    Product development · 08 Sep — 20 Sep
                                </p>

                            </div>

                            <Tag className="active-tag">
                                ACTIVE
                            </Tag>

                        </div>


                        <div className="sprint-progress-area">

                            <div className="progress-number">
                                <strong>72%</strong>
                                <span>completed</span>
                            </div>

                            <Progress
                                percent={72}
                                showInfo={false}
                                strokeWidth={10}
                                className="custom-progress"
                            />

                            <div className="progress-details">

                                <div>
                                    <strong>18</strong>
                                    <span>Completed</span>
                                </div>

                                <div>
                                    <strong>7</strong>
                                    <span>In progress</span>
                                </div>

                                <div>
                                    <strong>4</strong>
                                    <span>Remaining</span>
                                </div>

                            </div>

                        </div>


                        <div className="sprint-footer">

                            <div className="team-stack">

                                <Avatar.Group>

                                    <Avatar>N</Avatar>
                                    <Avatar>A</Avatar>
                                    <Avatar>S</Avatar>
                                    <Avatar>R</Avatar>
                                    <Avatar>+4</Avatar>

                                </Avatar.Group>

                                <span>
                                    8 contributors
                                </span>

                            </div>

                            <div className="sprint-days">

                                <ClockCircleOutlined />

                                <span>
                                    4 days remaining
                                </span>

                            </div>

                        </div>

                    </Card>

                </Col>


                {/* PRODUCTIVITY */}
                <Col xs={24} lg={9}>

                    <Card
                        bordered={false}
                        className="dashboard-card productivity-card"
                    >

                        <div className="card-heading">

                            <div>

                                <span className="section-label">
                                    PRODUCTIVITY
                                </span>

                                <h2>Team velocity</h2>

                            </div>

                            <span className="mini-period">
                                THIS WEEK
                            </span>

                        </div>


                        <div className="velocity-chart">

                            <div className="chart-bars">

                                <div className="bar-container">
                                    <span className="bar bar-1"></span>
                                    <small>M</small>
                                </div>

                                <div className="bar-container">
                                    <span className="bar bar-2"></span>
                                    <small>T</small>
                                </div>

                                <div className="bar-container">
                                    <span className="bar bar-3"></span>
                                    <small>W</small>
                                </div>

                                <div className="bar-container">
                                    <span className="bar bar-4"></span>
                                    <small>T</small>
                                </div>

                                <div className="bar-container">
                                    <span className="bar bar-5"></span>
                                    <small>F</small>
                                </div>

                                <div className="bar-container">
                                    <span className="bar bar-6"></span>
                                    <small>S</small>
                                </div>

                            </div>

                        </div>


                        <div className="velocity-number">

                            <strong>84</strong>

                            <span>
                                tasks completed
                            </span>

                            <Tag className="positive-tag">
                                +18%
                            </Tag>

                        </div>

                    </Card>

                </Col>


                {/* ACTIVITY */}
                <Col xs={24} lg={14}>

                    <Card
                        bordered={false}
                        className="dashboard-card activity-card"
                    >

                        <div className="card-heading">

                            <div>

                                <span className="section-label">
                                    LIVE FEED
                                </span>

                                <h2>Recent activity</h2>

                            </div>

                            <button
                                className="view-all-button"
                                type="button"
                            >
                                View all
                                <RightOutlined />
                            </button>

                        </div>


                        <List
                            className="activity-list"
                            dataSource={activities}
                            renderItem={(item) => (

                                <List.Item>

                                    <div className="activity-item">

                                        <Avatar className="activity-avatar">
                                            {item.avatar}
                                        </Avatar>

                                        <div className="activity-content">

                                            <strong>
                                                {item.title}
                                            </strong>

                                            <span>
                                                {item.description}
                                            </span>

                                        </div>

                                        <time>
                                            {item.time}
                                        </time>

                                    </div>

                                </List.Item>

                            )}
                        />

                    </Card>

                </Col>


                {/* DEADLINES */}
                <Col xs={24} lg={10}>

                    <Card
                        bordered={false}
                        className="dashboard-card deadlines-card"
                    >

                        <div className="card-heading">

                            <div>

                                <span className="section-label">
                                    KEEP AN EYE ON
                                </span>

                                <h2>Upcoming deadlines</h2>

                            </div>

                            <ClockCircleOutlined className="heading-icon" />

                        </div>


                        <div className="deadline-list">

                            {deadlines.map((item) => (

                                <div
                                    className="deadline-item"
                                    key={item.title}
                                >

                                    <div className="deadline-marker"></div>

                                    <div className="deadline-info">

                                        <strong>
                                            {item.title}
                                        </strong>

                                        <span>
                                            {item.date}
                                        </span>

                                    </div>

                                    <Tag
                                        className={`priority-tag ${item.priority.toLowerCase()}`}
                                    >
                                        {item.priority}
                                    </Tag>

                                </div>

                            ))}

                        </div>

                    </Card>

                </Col>

            </Row>

        </div>
    );
}