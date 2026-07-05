import React from "react";
import { Card, Col, Row, Statistic } from "antd";

export default function Dashboard() {

    return (

        <div>

            <h1>Dashboard</h1>

            <Row gutter={20}>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Projects"
                            value={8}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Tasks"
                            value={52}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Completed"
                            value={36}
                        />
                    </Card>
                </Col>

                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Members"
                            value={15}
                        />
                    </Card>
                </Col>

            </Row>

        </div>

    );

}