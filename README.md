# IntelliBank – Full Stack Digital Banking Application

A full-stack digital banking application built using Java, Spring Boot, React, MySQL, JWT Authentication, and Google Gemini AI.

IntelliBank demonstrates modern banking workflows through a responsive user interface, secure REST APIs, role-based access control, workflow tracking, and AI-powered banking assistance.

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Application Screenshots](#application-screenshots)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Database Design](#database-design)
8. [Getting Started](#getting-started)
9. [Admin Account Setup](#admin-account-setup)
10. [Workflow Tracking](#workflow-tracking)
11. [Security](#security)
12. [Project Scope and Limitations](#project-scope-and-limitations)
13. [Future Enhancements](#future-enhancements)
14. [Project Author](#project-author)
15. [License](#license)

---

## Overview

IntelliBank is a full-stack digital banking application developed to demonstrate modern banking operations and software engineering practices.

The application provides customer authentication, account management, financial transactions, loan applications, KYC submissions, complaint management, workflow monitoring, and AI-powered banking assistance.

The project follows a layered architecture, with React handling the frontend, Spring Boot managing backend operations, and MySQL providing persistent data storage.

### Project Objectives

- Build a full-stack application using Java and modern web technologies.
- Implement JWT-based authentication.
- Develop REST APIs for banking operations.
- Implement role-based access control.
- Integrate an AI-powered banking assistant.
- Demonstrate backend workflow tracking and monitoring.

---

## Key Features

### Authentication and Authorization
- Customer registration and login.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.

### Account Management
- Savings and current account support.
- Account balance management.
- Deposit and withdrawal operations.
- Account information display.

### Transaction Management
- Money transfers between accounts.
- Transaction history.
- Transaction details and status.

### Loan Management
- Loan application submission.
- Loan status tracking.
- Administrative loan review.
- Loan approval and rejection.

### KYC Management
- KYC information submission.
- KYC status tracking.
- Administrative KYC review.
- KYC approval and rejection.

### Complaint Management
- Customer complaint submission.
- Complaint status tracking.
- Administrative complaint resolution.

### AI Banking Assistant
- Google Gemini AI integration.
- Banking-related question answering.
- Interactive conversational interface.

### Workflow Monitoring
- Backend workflow execution records.
- Workflow status tracking.
- Loan, KYC, complaint, and transaction-related workflow records.
- Administrative workflow monitoring dashboard.

### Dashboard and User Interface
- Customer dashboard.
- Account and transaction summaries.
- Responsive application interface.
- Notifications and settings interface.

---

## Application Screenshots

### Login

![IntelliBank Login](screenshots/Login.png)

### Customer Dashboard

![Customer Dashboard](screenshots/Customer%20Dashboard.png)

### Account Management

![Account Management](screenshots/Accounts.png)

### Transactions

![Transactions](screenshots/Transactions.png)

### Fund Transfers

![Fund Transfers](screenshots/Transfers.png)

### Loan Management

![Loan Management](screenshots/Loans.png)

### KYC Verification

![KYC Verification](screenshots/KYC%20Verification.png)

### Complaint Management

![Complaint Management](screenshots/Complaints.png)

### AI Banking Assistant

![AI Banking Assistant](screenshots/Ai%20Assistant.png)

### Notifications

![Notifications](screenshots/Notification.png)

### Settings

![Settings](screenshots/Settings.png)

### Workflow Automation Monitor

![Workflow Automation Monitor](screenshots/Workflow%20Automation%20Monitor%20.png)

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Backend | Java 25, Spring Boot 4.2.1 |
| API | REST APIs |
| Database | MySQL 8.0 |
| ORM | Spring Data JPA, Hibernate |
| Authentication | Spring Security, JWT |
| AI Integration | Google Gemini API |
| Data Visualization | Recharts |
| UI and Icons | CSS, Lucide React |
| Build Tool | Maven |
| Version Control | Git, GitHub |
| Development Tools | VS Code, MySQL Workbench |

---

## System Architecture

IntelliBank follows a layered full-stack architecture.

```text
             React Frontend
                   |
                   | HTTP / REST API
                   |
             Spring Boot Backend
                   |
       +-----------+-----------+
       |           |           |
   Controllers  Services   Security
       |           |           |
       +-----------+-----------+
                   |
             Spring Data JPA
                   |
                 MySQL
```

### Architecture Components

- **Frontend:** Handles user interaction and application presentation.
- **Controllers:** Expose REST API endpoints.
- **Services:** Implement application business logic.
- **Repositories:** Handle database operations.
- **Security:** Manages JWT authentication and role-based authorization.
- **Database:** Stores application data.

The AI assistant is integrated through the backend using the Google Gemini API.

---

## Project Structure

```text
IntelliBank/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/intellibank/backend/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── dto/
│   │       │       ├── entity/
│   │       │       ├── repository/
│   │       │       ├── security/
│   │       │       ├── service/
│   │       │       └── workflow/
│   │       │
│   │       └── resources/
│   │           └── application.properties
│   │
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── assets/
│   │
│   └── package.json
│
├── screenshots/
│
├── .gitignore
├── LICENSE
└── README.md
```

---

## Database Design

IntelliBank uses MySQL as its relational database.

The application manages the following main data areas:

| Table | Purpose |
|---|---|
| customers | Customer information and account access |
| accounts | Customer bank accounts |
| transactions | Financial transaction records |
| loans | Loan applications and statuses |
| kyc_documents | KYC submission information |
| complaints | Customer complaints |
| workflow_executions | Workflow execution records |

### Database Setup

Create the database in MySQL:

```sql
CREATE DATABASE intellibank_db;
```

The backend uses Spring Data JPA and Hibernate.

With `spring.jpa.hibernate.ddl-auto=update`, Hibernate creates or updates the required database tables based on the application's JPA entities when the backend starts.

---

## Getting Started

Follow these steps to run IntelliBank locally.

### Prerequisites

Install the following tools:

| Software | Version |
|---|---|
| Java JDK | 25 |
| Node.js | 26.13.0 |
| npm | 11.20.0 |
| MySQL | 8.0.46 |
| Maven | 3.10.2 |
| Git | 2.56.1 |

### Step 1: Clone the Repository

```bash
git clone https://github.com/MushrrafZawed29/IntelliBank.git
```

Navigate to the project directory:

```bash
cd IntelliBank
```

### Step 2: Create the Database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE intellibank_db;
```

### Step 3: Configure Environment Variables

Configure the required environment variables before starting the backend.

**macOS / Linux (Terminal)**

```bash
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
export JWT_SECRET="your_secure_secret_key_at_least_32_characters"
export GEMINI_API_KEY="your_gemini_api_key"
```

**Windows (PowerShell)**

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="your_secure_secret_key_at_least_32_characters"
$env:GEMINI_API_KEY="your_gemini_api_key"
```

Generate your Gemini API key through:

[Google AI Studio – API Keys](https://aistudio.google.com/app/apikey)

**Important:**
- Use a strong JWT secret containing at least 32 ASCII characters.
- Never publish real API keys, passwords, or JWT secrets on GitHub.
- These environment variables must be configured in the terminal used to start the backend.

### Step 4: Start the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

**macOS / Linux**

```bash
./mvnw spring-boot:run
```

**Windows (PowerShell)**

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```text
http://localhost:8081
```

Health check:

```text
http://localhost:8081/actuator/health
```

### Step 5: Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

If PowerShell blocks the npm script, use:

```powershell
npm.cmd run dev
```

Open the application:

```text
http://localhost:5173
```

---

## Admin Account Setup

IntelliBank supports role-based access for administrative operations.

To configure an existing registered customer as an administrator:

### Step 1: Register a Customer

First, register a customer account through the IntelliBank application.

### Step 2: Update the Customer Role

Open MySQL Workbench and execute:

```sql
USE intellibank_db;

UPDATE customers
SET role = 'ADMIN'
WHERE email = 'your_registered_email@example.com';
```

Replace the email with the registered customer's email address.

### Step 3: Verify the Role

```sql
SELECT email, role
FROM customers
WHERE email = 'your_registered_email@example.com';
```

The role should be:

```text
ADMIN
```

### Step 4: Login as Administrator

Log out of the application and log in again using the same registered account.

The new login generates a JWT containing the updated role, allowing access to authorized administrative operations.

---

## Workflow Tracking

IntelliBank includes a backend workflow execution tracking mechanism.

The workflow system records execution details and provides administrators with visibility into workflow statuses.

### Workflow Categories

- Loan application workflow records.
- KYC application workflow records.
- Complaint resolution workflow records.
- Transaction-related workflow records.

### Workflow Execution Lifecycle

```text
Business Operation
       |
       v
Workflow Execution Created
       |
       v
Workflow Status Updated
       |
       v
Execution Record Stored
       |
       v
Admin Workflow Monitor
```

### Workflow Statuses

| Status | Description |
|---|---|
| PENDING | Workflow is awaiting processing |
| COMPLETED | Workflow execution completed |
| FAILED | Workflow execution failed |

The workflow monitor provides visibility into recorded workflow executions and their statuses.

Transaction-related workflow tracking does not imply actual email or push notification delivery.

---

## Security

Security features implemented in IntelliBank include:

- JWT-based authentication.
- Spring Security integration.
- Role-based authorization.
- Protected REST API endpoints.
- Stateless authentication configuration.
- Environment-based secret management.
- Restricted administrative operations.

---

## Project Scope and Limitations

IntelliBank is an educational and portfolio demonstration project.

- It is not connected to real banking networks.
- It does not process actual financial payments.
- Account balances and transactions are application-level simulated records.
- KYC functionality demonstrates a submission and review workflow; it does not perform official identity verification or real document uploads.
- Notifications and settings demonstrate application-level functionality and do not guarantee actual email or push delivery.
- The AI assistant depends on the availability and configuration of the Google Gemini API.
- The application is not intended for production banking use.

---

## Future Enhancements

Potential improvements include:

- Cloud deployment using AWS.
- Automated backend and frontend testing.
- API documentation using Swagger/OpenAPI.
- CI/CD pipeline integration.
- Enhanced audit logging.
- Real email and push notification integration.
- Improved transaction concurrency handling.
- Additional analytics and reporting features.

---

## Project Author

**Mushrraf Zawed**

B.Tech – Computer Science and Engineering

KIIT University

**GitHub:** [MushrrafZawed29](https://github.com/MushrrafZawed29)

**Project Repository:** [IntelliBank](https://github.com/MushrrafZawed29/IntelliBank)

---

## License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.
