import React, { useEffect, useState } from "react";
import { Table, Button, Card, Space, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

export default function ProjectList() {

    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);

    useEffect(() => {

        // Temporary Dummy Data
        setProjects([
            {
                id: 1,
                name: "TaskTide",
                team: "Development",
                startDate: "01-07-2026",
                endDate: "31-12-2026",
                status: "ACTIVE"
            },
            {
                id: 2,
                name: "Employee Portal",
                team: "HR",
                startDate: "10-07-2026",
                endDate: "15-11-2026",
                status: "PLANNING"
            }
        ]);

    }, []);

    const columns = [

        {
            title: "Project Name",
            dataIndex: "name"
        },

        {
            title: "Team",
            dataIndex: "team"
        },

        {
            title: "Start Date",
            dataIndex: "startDate"
        },

        {
            title: "End Date",
            dataIndex: "endDate"
        },

        {
            title: "Status",
            dataIndex: "status",
            render: (status) => (
                <Tag color={status === "ACTIVE" ? "green" : "orange"}>
                    {status}
                </Tag>
            )
        },

        {
            title: "Action",
            render: (_, record) => (
                <Button
                    type="primary"
                    onClick={() => navigate(`/board/${record.id}`)}
                >
                    View Board
                </Button>
            )
        }

    ];

    return (

        <Card
            title="Projects"
            extra={
                <Button
                    icon={<PlusOutlined />}
                    type="primary"
                >
                    New Project
                </Button>
            }
        >

            <Table
                rowKey="id"
                columns={columns}
                dataSource={projects}
            />

        </Card>

    );

}