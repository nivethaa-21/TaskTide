import React, { useState } from "react";
import {
    Card,
    Row,
    Col,
    Form,
    Input,
    Select,
    DatePicker,
    Button,
    List,
    Upload,
    message
} from "antd";

import {
    UploadOutlined
} from "@ant-design/icons";

const { Option } = Select;
const { TextArea } = Input;

export default function TaskDetails() {

    const [comments, setComments] = useState([
        "Create Login Screen",
        "Waiting for API Integration"
    ]);

    const [logs] = useState([
        "Task Created",
        "Assigned to Developer",
        "Moved to Sprint"
    ]);

    const addComment = (values) => {

        setComments([...comments, values.comment]);

        message.success("Comment Added");
    };

    return (

        <Row gutter={20}>

            <Col span={16}>

                <Card title="Task Details">

                    <Form layout="vertical">

                        <Form.Item label="Task Name">

                            <Input
                                value="Design Dashboard"
                            />

                        </Form.Item>

                        <Form.Item label="Description">

                            <TextArea
                                rows={4}
                                value="Create dashboard according to UI design."
                            />

                        </Form.Item>

                        <Row gutter={20}>

                            <Col span={12}>

                                <Form.Item label="Priority">

                                    <Select defaultValue="HIGH">

                                        <Option value="HIGH">High</Option>

                                        <Option value="MEDIUM">Medium</Option>

                                        <Option value="LOW">Low</Option>

                                    </Select>

                                </Form.Item>

                            </Col>

                            <Col span={12}>

                                <Form.Item label="Status">

                                    <Select defaultValue="TODO">

                                        <Option value="TODO">To Do</Option>

                                        <Option value="IN_PROGRESS">
                                            In Progress
                                        </Option>

                                        <Option value="DONE">
                                            Done
                                        </Option>

                                    </Select>

                                </Form.Item>

                            </Col>

                        </Row>

                        <Form.Item label="Due Date">

                            <DatePicker
                                style={{
                                    width: "100%"
                                }}
                            />

                        </Form.Item>

                    </Form>

                </Card>

            </Col>

            <Col span={8}>

                <Card title="Attachments">

                    <Upload>

                        <Button
                            icon={<UploadOutlined />}
                        >
                            Upload File
                        </Button>

                    </Upload>

                </Card>

                <br />

                <Card title="Comments">

                    <List

                        bordered

                        dataSource={comments}

                        renderItem={(item) => (

                            <List.Item>

                                {item}

                            </List.Item>

                        )}

                    />

                    <br />

                    <Form onFinish={addComment}>

                        <Form.Item
                            name="comment"
                        >

                            <Input
                                placeholder="Add Comment"
                            />

                        </Form.Item>

                        <Button
                            htmlType="submit"
                            type="primary"
                            block
                        >

                            Add Comment

                        </Button>

                    </Form>

                </Card>

                <br />

                <Card title="Activity Log">

                    <List

                        bordered

                        dataSource={logs}

                        renderItem={(item) => (

                            <List.Item>

                                {item}

                            </List.Item>

                        )}

                    />

                </Card>

            </Col>

        </Row>

    );

}