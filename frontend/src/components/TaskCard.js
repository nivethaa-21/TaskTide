import React from "react";
import { Card, Tag } from "antd";

export default function TaskCard({ task }) {

    return (

        <Card
            hoverable
            style={{
                marginBottom: 12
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

            <p>
                <b>Assignee:</b> {task.assignee}
            </p>

            <p>
                <b>Due Date:</b> {task.dueDate}
            </p>

        </Card>

    );

}