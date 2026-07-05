import React from "react";
import {
    Row,
    Col,
    Card,
    Statistic,
    Table,
    Tag,
    List,
    Avatar
} from "antd";

import {
    UserOutlined,
    ProjectOutlined,
    TeamOutlined,
    CheckCircleOutlined
} from "@ant-design/icons";

export default function AdminDashboard() {

    const users = [
        {
            id: 1,
            name: "John",
            role: "ADMIN",
            status: "ACTIVE"
        },
        {
            id: 2,
            name: "Alice",
            role: "MANAGER",
            status: "ACTIVE"
        },
        {
            id: 3,
            name: "David",
            role: "MEMBER",
            status: "INACTIVE"
        }
    ];

    const columns = [

        {
            title: "User",
            dataIndex: "name"
        },

        {
            title: "Role",
            dataIndex: "role",
            render: (role) => (

                <Tag
                    color={
                        role === "ADMIN"
                            ? "red"
                            : role === "MANAGER"
                            ? "blue"
                            : "green"
                    }
                >
                    {role}
                </Tag>

            )
        },

        {
            title: "Status",
            dataIndex: "status",
            render: (status) => (

                <Tag
                    color={
                        status === "ACTIVE"
                            ? "green"
                            : "red"
                    }
                >
                    {status}
                </Tag>

            )
        }

    ];

    const activities = [

        "Admin created Project Alpha",

        "Manager assigned new task",

        "Sprint completed",

        "New team member added",

        "Report generated"

    ];

    return (

        <div>

            <h1>Admin Dashboard</h1>

            <Row gutter={20}>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Users"
                            value={25}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Projects"
                            value={8}
                            prefix={<ProjectOutlined />}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Teams"
                            value={5}
                            prefix={<TeamOutlined />}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Completed Tasks"
                            value={124}
                            prefix={<CheckCircleOutlined />}
                        />
                    </Card>
                </Col>

            </Row>

            <br />

            <Row gutter={20}>

                <Col span={14}>

                    <Card title="User Management">

                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={users}
                            pagination={false}
                        />

                    </Card>

                </Col>

                <Col span={10}>

                    <Card title="Recent Activities">

                        <List

                            dataSource={activities}

                            renderItem={(item) => (

                                <List.Item>

                                    <List.Item.Meta

                                        avatar={
                                            <Avatar icon={<UserOutlined />} />
                                        }

                                        title={item}

                                    />

                                </List.Item>

                            )}

                        />

                    </Card>

                </Col>

            </Row>

        </div>

    );

}