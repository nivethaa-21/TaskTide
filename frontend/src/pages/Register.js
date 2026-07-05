import React from "react";
import { Card, Typography } from "antd";

const { Title } = Typography;

export default function Register() {

    return (

        <div
            style={{
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
            }}
        >

            <Card
                style={{
                    width: 420
                }}
            >

                <Title level={3}>
                    Register Page
                </Title>

                <p>
                    Registration Form will be implemented next.
                </p>

            </Card>

        </div>

    );

}