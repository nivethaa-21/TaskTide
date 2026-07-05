import React, { useState } from "react";
import {
    Card,
    Table,
    Button,
    Space,
    Tag,
    Modal,
    Form,
    Input,
    Select,
    message
} from "antd";

import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined
} from "@ant-design/icons";

const { Option } = Select;

export default function TeamManagement() {

    const [members, setMembers] = useState([
        {
            id: 1,
            name: "John",
            email: "john@gmail.com",
            role: "MANAGER",
            status: "ACTIVE"
        },
        {
            id: 2,
            name: "Alice",
            email: "alice@gmail.com",
            role: "MEMBER",
            status: "ACTIVE"
        },
        {
            id: 3,
            name: "David",
            email: "david@gmail.com",
            role: "MEMBER",
            status: "INACTIVE"
        }
    ]);

    const [open, setOpen] = useState(false);
    const [form] = Form.useForm();

    const addMember = (values) => {

        const newMember = {
            id: members.length + 1,
            ...values,
            status: "ACTIVE"
        };

        setMembers([...members, newMember]);

        message.success("Member Added");

        form.resetFields();

        setOpen(false);
    };

    const deleteMember = (id) => {

        setMembers(members.filter(member => member.id !== id));

        message.success("Member Deleted");
    };

    const columns = [

        {
            title: "Name",
            dataIndex: "name"
        },

        {
            title: "Email",
            dataIndex: "email"
        },

        {
            title: "Role",
            dataIndex: "role",
            render: role => (
                <Tag color={role === "MANAGER" ? "blue" : "green"}>
                    {role}
                </Tag>
            )
        },

        {
            title: "Status",
            dataIndex: "status",
            render: status => (
                <Tag color={status === "ACTIVE" ? "green" : "red"}>
                    {status}
                </Tag>
            )
        },

        {
            title: "Action",
            render: (_, record) => (

                <Space>

                    <Button
                        icon={<EditOutlined />}
                    >
                        Edit
                    </Button>

                    <Button
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => deleteMember(record.id)}
                    >
                        Delete
                    </Button>

                </Space>

            )
        }

    ];

    return (

        <Card

            title="Team Management"

            extra={

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setOpen(true)}
                >
                    Add Member
                </Button>

            }

        >

            <Table

                rowKey="id"

                columns={columns}

                dataSource={members}

            />

            <Modal

                open={open}

                title="Add Team Member"

                onCancel={() => setOpen(false)}

                footer={null}

            >

                <Form

                    layout="vertical"

                    form={form}

                    onFinish={addMember}

                >

                    <Form.Item

                        label="Name"

                        name="name"

                        rules={[
                            {
                                required: true
                            }
                        ]}

                    >

                        <Input />

                    </Form.Item>

                    <Form.Item

                        label="Email"

                        name="email"

                        rules={[
                            {
                                required: true
                            }
                        ]}

                    >

                        <Input />

                    </Form.Item>

                    <Form.Item

                        label="Role"

                        name="role"

                        rules={[
                            {
                                required: true
                            }
                        ]}

                    >

                        <Select>

                            <Option value="MANAGER">
                                Manager
                            </Option>

                            <Option value="MEMBER">
                                Member
                            </Option>

                        </Select>

                    </Form.Item>

                    <Button

                        htmlType="submit"

                        type="primary"

                        block

                    >

                        Save Member

                    </Button>

                </Form>

            </Modal>

        </Card>

    );

}