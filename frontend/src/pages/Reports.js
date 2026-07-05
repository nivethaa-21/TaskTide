import React from "react";
import {
    Row,
    Col,
    Card,
    Statistic,
    Progress,
    Table,
    Tag
} from "antd";

export default function Reports() {

    const data = [
        {
            key: 1,
            project: "TaskTide",
            completed: 35,
            pending: 12,
            progress: 74
        },
        {
            key: 2,
            project: "Employee Portal",
            completed: 20,
            pending: 8,
            progress: 71
        }
    ];

    const columns = [
        {
            title: "Project",
            dataIndex: "project"
        },
        {
            title: "Completed Tasks",
            dataIndex: "completed"
        },
        {
            title: "Pending Tasks",
            dataIndex: "pending"
        },
        {
            title: "Progress",
            dataIndex: "progress",
            render: (value) => (
                <Progress percent={value} />
            )
        }
    ];

    return (

        <div>

            <h1>Reports</h1>

            <Row gutter={20}>

                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Projects"
                            value={8}
                        />
                    </Card>
                </Col>

                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Completed Tasks"
                            value={124}
                        />
                    </Card>
                </Col>

                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Pending Tasks"
                            value={29}
                        />
                    </Card>
                </Col>

            </Row>

            <br />

            <Card title="Project Progress">

                <Table
                    rowKey="key"
                    columns={columns}
                    dataSource={data}
                    pagination={false}
                />

            </Card>

            <br />

            <Card title="Team Performance">

                <p>Development Team</p>
                <Progress percent={90} status="active"/>

                <br /><br />

                <p>Testing Team</p>
                <Progress percent={72}/>

                <br /><br />

                <p>UI/UX Team</p>
                <Progress percent={81}/>

            </Card>

            <br />

            <Card title="Project Status">

                <Tag color="green">
                    Active Projects : 5
                </Tag>

                <Tag color="orange">
                    Planning : 2
                </Tag>

                <Tag color="blue">
                    Completed : 1
                </Tag>

            </Card>

        </div>

    );

}