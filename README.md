🌊 TaskTide – Agile Workflow Orchestrator

**TaskTide** is a full-stack Agile project management and workflow orchestration platform designed to simplify project planning, sprint management, task tracking, and team collaboration.

It provides a centralized workspace where administrators, managers, and team members can efficiently manage projects, monitor progress, assign tasks, and track project activities through role-based dashboards.


📌 Project Overview

Managing multiple projects, tracking tasks, and coordinating team activities can become challenging without a centralized system.

TaskTide addresses these challenges by providing an organized and user-friendly platform that brings project management, sprint planning, task management, and team coordination together.

The application follows a role-based access control system to ensure that users can access functionalities according to their assigned roles.

✨ Key Features

- **Authentication:** User login and registration with JWT-based authentication.
- **Role-Based Access Control:** Separate access permissions for Admin, Manager, and Member roles.
- **Dashboard:** Role-specific dashboards displaying relevant project and task information.
- **Project Management:** Create, view, update, and manage projects.
- **Sprint Management:** Organize project activities into manageable sprints.
- **Task Management:** Create, assign, update, and track tasks.
- **Task Details:** View individual task information and progress.
- **Team Management:** Manage team members and user information.
- **Reports:** Monitor project progress and task completion.
- **Admin Management:** Manage users and oversee workspace resources.

👥 User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage users, oversee workspace resources, and access administrative functionalities. |
| Manager | Manage projects, sprints, team tasks, and project progress. |
| Member | View assigned tasks, update task progress, and monitor personal activities. |

🛠️ Technology Stack

### Frontend
- React.js
- JavaScript (ES6+)
- Redux Toolkit
- React Router
- Axios
- Ant Design
- HTML5
- CSS3

Backend
- Java
- Spring Boot 3.x
- Spring Security
- Spring Data JPA
- RESTful APIs
- JWT Authentication
- Maven

Database
- MySQL 8.0

Development Tools
- Visual Studio Code
- IntelliJ IDEA
- Postman
- Swagger UI
- Git and GitHub

🏗️ System Architecture

TaskTide follows a layered full-stack architecture.


              USER
                |
                v
        REACT FRONTEND
                |
                v
        AXIOS / REST API
                |
                v
        SPRING BOOT BACKEND
                |
        -------------------
        |        |        |
        v        v        v
    CONTROLLER SERVICE REPOSITORY
                         |
                         v
                    MYSQL DATABASE


Application Workflow

1. Users log in using their credentials.
2. The backend validates the authentication request.
3. A JWT token and user details are returned after successful authentication.
4. The frontend stores the authentication information.
5. Protected API requests use the JWT bearer token.
6. Users access features according to their assigned roles.
7. Project, sprint, and task information is managed through REST APIs and stored in MySQL.

📂 Project Modules

| Module | Description |
|---|---|
| Authentication | Login, registration, and authentication management. |
| Dashboard | Displays role-specific project and task information. |
| Project Management | Handles project creation and management. |
| Sprint Management | Organizes project work into sprints. |
| Task Management | Handles task creation, assignment, and tracking. |
| Task Details | Displays detailed information about individual tasks. |
| Team Management | Supports team and member administration. |
| Reports | Provides project and task progress information. |
| Administration | Supports user and workspace management. |

📁 Project Structure


TaskTide/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layout/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── styles/
│   │   └── testcase/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   └── java/
│   │   └── test/
│   └── pom.xml
│
└── README.md

Installation and Setup

Follow these steps to run TaskTide locally.

1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

```bash
cd TaskTide
```

### 2. Database Setup

1. Install and start MySQL.
2. Create a database for the project.
3. Configure the database name, username, and password in the backend application configuration.
4. Ensure the backend is configured to connect to your MySQL instance.

### 3. Run the Backend

Navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application using Maven:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

Frontend URL:

```text
http://localhost:3000
```

---

## 🧪 Testing

The project was tested through frontend and backend test cases.

| Component | Test Cases Passed |
|---|---:|
| Backend | 32/32 |
| Frontend | 33/33 |
| **Total** | **65/65** |

### Frontend Testing

```bash
npm test src/testcase --watchAll=false
```

### Backend Testing

```bash
mvn test
```
🔐 Security and Authentication

TaskTide incorporates authentication and role-based access control to protect application resources.

- JWT-based authentication.
- Protected frontend routes.
- Role-based authorization.
- Authenticated API requests using bearer tokens.
- Separate access permissions for Admin, Manager, and Member roles.

🎯 Project Objectives

- Simplify Agile project and sprint management.
- Improve task allocation and tracking.
- Provide centralized project information.
- Support effective team collaboration.
- Monitor project progress through dashboards.
- Implement role-based access and authentication.

🚀 Future Enhancements

- Real-time notifications and activity updates.
- Email notifications for task assignments and deadlines.
- Advanced project analytics and reporting.
- Calendar integration for sprint planning.
- Enhanced collaboration features.
- Deployment to a cloud hosting platform.

👩‍💻 Developed As

**Project Name:** TaskTide – Agile Workflow Orchestrator

**Project Type:** Full-Stack Web Application

**Domain:** Agile Project Management

**Frontend:** React.js

**Backend:** Java Spring Boot

**Database:** MySQL

📜 License

This project is developed for academic and educational purposes.

⭐ Support

If you find this project interesting, consider giving the repository a ⭐ on GitHub!

TaskTide – Plan Better. Track Smarter. Deliver Faster.
