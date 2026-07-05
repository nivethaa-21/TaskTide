import React, { useState } from "react";
import { Row, Col, Card, Button, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";

export default function SprintBoard() {

    const [todo] = useState([
        {
            id: 1,
            title: "Design Login Page",
            priority: "HIGH",
            assignee: "John",
            dueDate: "10-07-2026"
        },
        {
            id: 2,
            title: "Create Dashboard",
            priority: "MEDIUM",
            assignee: "Alice",
            dueDate: "15-07-2026"
        }
    ]);

    const [progress] = useState([
        {
            id: 3,
            title: "API Integration",
            priority: "HIGH",
            assignee: "David",
            dueDate: "20-07-2026"
        }
    ]);

    const [done] = useState([
        {
            id: 4,
            title: "Database Design",
            priority: "LOW",
            assignee: "Smith",
            dueDate: "05-07-2026"
        }
    ]);

    const renderCard = (task) => (

        <Card
            key={task.id}
            style={{
                marginBottom: 15
            }}
        >

            <h3>{task.title}</h3>

            <Tag
                color={
                    task.priority === "HIGH"
                        ? "red"
                        : task.priority === "MEDIUM"
                        ? "orange"
                        : "green"
                }
            >
                {task.priority}
            </Tag>

            <p><b>Assignee :</b> {task.assignee}</p>

            <p><b>Due :</b> {task.dueDate}</p>

        </Card>

    );

    return (

        <div>

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 20
                }}
            >

                <h1>Sprint Board</h1>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                >
                    Add Task
                </Button>

            </div>

            <Row gutter={20}>

                <Col span={8}>

                    <Card title="To Do">

                        {todo.map(renderCard)}

                    </Card>

                </Col>

                <Col span={8}>

                    <Card title="In Progress">

                        {progress.map(renderCard)}

                    </Card>

                </Col>

                <Col span={8}>

                    <Card title="Done">

                        {done.map(renderCard)}

                    </Card>

                </Col>

            </Row>

        </div>

    );

}