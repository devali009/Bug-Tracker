# ManageBug

## Overview

ManageBug is a role-based bug tracking and project management system designed to help managers, quality assurance (QA) engineers, and developers collaborate on software projects. The project focuses on secure authentication, authorization, efficient issue tracking, clean code, and standard software development practices.

## Project Status

Near completion; final implementation and verification are ongoing.

## Features

- User registration, login, and logout.
- Role-based access control for Managers, QA engineers, and Developers.
- Project creation, management, and team assignment.
- Bug and feature tracking with developer assignment and deadlines.
- Type-specific issue statuses and screenshot uploads.
- Email notifications for project and bug assignments through background jobs.
- Automated testing and consistent code formatting.

## User Roles and Permissions

| Functionality | Manager | QA | Developer |
| --- | --- | --- | --- |
| Create, edit, and delete projects | Yes | No | No |
| Assign project members | Yes | No | No |
| View projects | Owned | Assigned | Assigned |
| View issues | Owned projects | Assigned projects | Assigned projects |
| Create and manage issues | Yes | Assigned projects | No |
| Update assigned issue status | Yes | Yes | Yes |

## Bug and Feature Management

Each issue belongs to a project and is assigned to a developer. QA engineers can create and manage issues within their assigned projects.

| Field | Description | Validation |
| --- | --- | --- |
| Title | Issue title | Required; unique within the project |
| Description | Details of the issue | Optional |
| Deadline | Target completion date | Date field |
| Screenshot | Supporting image | Optional; PNG or GIF only |
| Type | Bug or feature | Required |
| Status | Current progress | Required; depends on type |
| Project | Associated project | Required |
| Developer | Assigned developer | Required |

### Issue Statuses

| Type | Available statuses |
| --- | --- |
| Bug | New, Started, Resolved |
| Feature | New, Started, Completed |

The status dropdown should display only the values applicable to the selected issue type. These rules should also be enforced on the server.

## Database Design

The proposed database structure consists of the following entities:

| Entity | Attributes |
| --- | --- |
| User | id, name, email, password_hash, user_type |
| Project | id, name, manager_id |
| Project Membership | id, project_id, user_id |
| Bug | id, project_id, developer_id, reporter_id, title, description, deadline, screenshot, type, status |

### Relationships

- A manager can own multiple projects.
- A project can have multiple QA engineers and developers through project memberships.
- A QA engineer or developer can belong to multiple projects.
- A project can contain multiple bugs and features.
- Each issue has a reporting QA engineer and an assigned developer.

The database should enforce referential integrity, unique user emails, unique project memberships, and unique issue titles within each project. Trainer approval of the database schema is a project requirement; its approval status has not been confirmed.

## Technology Stack

| Component | Technology |
| --- | --- |
| Language | JavaScript |
| Frontend | Vue.js |
| Build tool | Vite |
| UI component library | PrimeVue |
| Routing | Vue Router |
| HTTP client | Axios |
| Backend runtime | Node.js |
| Backend framework | Express.js |
| API architecture | REST API |
| Database | PostgreSQL |
| ORM | Sequelize |
| Authentication | JWT |
| Password hashing | bcrypt |
| File uploads | Multer |
| Screenshot storage | Local filesystem |
| Background jobs | Bee-Queue |
| Queue infrastructure | Redis |
| Email library | Nodemailer |
| Development email testing | Ethereal Email (SMTP) |
| Backend testing | Jest and Supertest |
| Linting and formatting | ESLint and Prettier |
| Package manager | npm |

The frontend communicates with the Express REST API using Axios. Sequelize manages PostgreSQL access, while Bee-Queue and Redis handle asynchronous email jobs. No dedicated frontend state management library or frontend testing framework is used. The application runs locally without containerization.

## Repository Structure

Repository layout:

```text
ManageBug/
├── frontend/    # Vue.js application
├── backend/     # Express API, database models and background jobs
├── .husky/      # Git pre-commit and pre-push hooks
├── package.json # Shared ESLint, Prettier and Husky tooling
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Node.js and npm
- PostgreSQL
- Redis server (running locally or accessible via a configured connection)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies in the root (linting, formatting and Git hooks) and in both application directories:

   ```bash
   npm install
   cd frontend
   npm install
   cd ../backend
   npm install
   ```
3. Create a `.env` file in the `backend` directory using the configuration below.
4. Start PostgreSQL and Redis, and create the PostgreSQL database matching `DB_NAME`.
5. From the backend directory, run Sequelize migrations:

   ```bash
   npx sequelize-cli db:migrate
   ```

   This assumes the standard Sequelize CLI configuration; use the repository-specific migration command if different. No seeders are provided.
6. Start the backend from the `backend` directory:

   ```bash
   npm run dev
   ```

7. In a separate terminal, start the frontend from the `frontend` directory:

   ```bash
   npm run dev
   ```

8. Open the local URL printed by Vite. Register users through the application.

### Environment Configuration

Create `backend/.env` with the following variables:

```dotenv
DB_USER=
DB_PASSWORD=
DB_NAME=
DB_HOST=127.0.0.1
DB_PORT=5432

JWT_SECRET=

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
```

Fill in your PostgreSQL credentials and database name, and set a strong, randomly generated JWT secret. Set the Redis password if authentication is enabled. Never commit real credentials or secret keys to version control.

### Background Worker

Redis must be running for Bee-Queue to process email jobs. Ensure the background worker is running when testing assignment notifications. If the worker is launched separately from the backend, use the worker startup command defined by the project.

### API

The backend exposes a REST API consumed by the Vue frontend through Axios. Swagger and Postman documentation are not currently provided.

## Email Notifications

Email notifications should be processed asynchronously through background jobs when a QA engineer or developer is assigned to a project, or when a developer is assigned an issue.

Nodemailer is used to send email via SMTP. Ethereal Email provides a development and testing inbox for previewing messages without delivering them to real recipients. A production SMTP provider must be configured for real email delivery. Bee-Queue uses Redis to enqueue and process assignment notification jobs outside the HTTP request lifecycle.

## Testing

Backend tests use Jest and Supertest. Run `npm test` from the backend directory if the test script is configured. No dedicated frontend test framework is currently used. 

## Coding Standards

- Follow JavaScript and Vue.js, Express.js, and Sequelize conventions.
- Use consistent naming, formatting, and indentation.
- Keep functions focused and avoid unnecessary duplication (DRY).
- Use appropriate class methods, instance methods, and reusable query scopes.
- Validate inputs and enforce authorization on the server.
- Hash passwords with bcrypt and protect authenticated API routes using JWT verification.
- Use Multer for uploads and validate PNG/GIF files on the server.
- Keep local uploads and environment secrets out of version control.
- Use ESLint and Prettier, and run linting, formatting, and tests before submitting changes. From the root, use `npm run lint` and `npm run format:check`; a pre-commit hook also lints and formats staged files, and a pre-push hook runs lint, the backend unit tests and the frontend build.

## Development Roadmap

Requirements checklist for final verification; individual completion statuses have not been confirmed.

- [ ] Database schema design and trainer approval
- [ ] User authentication and authorization
- [ ] Project management and team assignment
- [ ] Bug and feature management
- [ ] Type-specific status management
- [ ] Screenshot uploads
- [ ] Email notifications and background jobs
- [ ] Reusable model methods and query scopes
- [ ] Automated testing and code quality checks
- [ ] Responsive user interface and styling

## Contributing

1. Create a branch for your feature or fix.
2. Implement changes following the project coding standards.
3. Add or update relevant tests.
4. Commit changes with descriptive commit messages.
5. Open a pull request for review.

## License

A license has not been specified. Refer to the repository's license file if one is provided.
