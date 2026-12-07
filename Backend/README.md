# Gestion Dossier Médical Backend

This is the backend for a comprehensive medical record management application, built with NestJS, Prisma, and PostgreSQL. It provides a secure and efficient way to manage patient data, consultations, and other medical information.

## Table of Contents

- [Technology Stack](#technology-stack)
- [Features](#features)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Available Scripts](#available-scripts)
- [Linting and Formatting](#linting-and-formatting)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Contributing](#contributing)

## Technology Stack

- **Framework**: [NestJS](https://nestjs.com/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: `class-validator`, `class-transformer`
- **Linting**: [ESLint](https://eslint.org/)
- **Formatting**: [Prettier](https://prettier.io/)
- **Testing**: [Jest](https://jestjs.io/)

## Features

- **User Management**: Create, read, update, and delete users.
- **Role-Based Access Control (RBAC)**: Assign roles and permissions to users.
- **Authentication**: Secure login with JWT and OTP confirmation.
- **Employee Management**: Manage employee information.
- **Medical File Management**: Create, read, update, and delete medical files.
- **Consultation Management**: Manage patient consultations.
- **Medical History**: Track patient medical history.
- **Ordonnance Management**: Manage prescriptions.
- **Medicament Management**: Manage medicaments.
- **Orientation Management**: Manage patient orientations.
- **Medical Certificate Management**: Manage medical certificates.
- **Medical Visit Management**: Manage medical visits.
- **Exam Management**: Manage exams.
- **Constant Management**: Manage constants.
- **Diagnostic Management**: Manage diagnostics.
- **Biological Assessment Management**: Manage biological assessments.
- **Clinical Exam Management**: Manage clinical exams.
- **Statistics**: View application statistics.
- **Audit Log**: Track all changes made to the database.
- **Disease Management**: Manage diseases from the CIM-11 classification.
- **Medication Management**: Manage medications.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v16 or higher)
- [npm](https://www.npmjs.com/)
- [PostgreSQL](https://www.postgresql.org/)

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://gitlab.free.sn/************/gestion-dossier-medical-backend.git
    cd gestion-dossier-medical-backend
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Set up environment variables:**

    Create a `.env` file in the root of the project. You can use the `.env.example` file as a template.

## Environment Variables

Create a `.env` file in the root of the project and add the following variables:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET=""
JWT_REFRESH_SECRET=""
RESEND_API_KEY=re_************
AES_ENCRYPTION_KEY=""(64 bits)
AES_IV=""(32 bits)
CORS_ORIGIN=""
NODE_ENV=development
PORT=3000
```

## Running the Application

1.  **Apply database migrations:**

    ```bash
    npx prisma migrate dev
    ```

2.  **Seed the database:**

    ```bash
    npx tsx prisma/seed.ts
    ```

3.  **Start the application:**

    ```bash
    npm run start:dev
    ```

The application will be available at `http://localhost:3000`.

## Available Scripts

- `npm run build`: Compiles the application for production.
- `npm run format`: Formats the code with Prettier.
- `npm run start`: Starts the application in production mode.
- `npm run start:dev`: Starts the application in development mode with watch mode enabled.
- `npm run start:debug`: Starts the application in debug mode.
- `npm run start:prod`: Starts the application in production mode.
- `npm run lint`: Lints the code with ESLint.
- `npm test`: Runs unit tests.
- `npm run test:watch`: Runs unit tests in watch mode.
- `npm run test:cov`: Generates a test coverage report.
- `npm run test:debug`: Runs tests in debug mode.
- `npm run test:e2e`: Runs end-to-end tests.

## Linting and Formatting

This project uses ESLint for linting and Prettier for formatting.

- To lint the code, run:
  ```bash
  npm run lint
  ```
- To format the code, run:
  ```bash
  npm run format
  ```

## Project Structure

The project follows a standard NestJS project structure:

```
src/
├── app.module.ts
├── main.ts
├── antecedents/         # Medical history management
├── asset/               # Static assets
├── authentication/      # Authentication logic
├── biological-assessment/ # Biological assessment management
├── clinicalExam/        # Clinical exam management
├── common/              # Common modules
├── constant/            # Constant management
├── consultation/        # Consultation management
├── database/            # Database connection
├── diagnostic/          # Diagnostic management
├── disease/             # Disease management
├── dossier-medical/     # Medical file management
├── employee/            # Employee management
├── files/               # File upload management
├── logger/              # Logger configuration
├── medical-certificate/ # Medical certificate management
├── medical-imaging/     # Medical imaging management
├── medical-visit/       # Medical visit management
├── medicament/          # Medicament management
├── ordonnance/          # Ordonnance management
├── orientation/         # Orientation management
├── questionnaire/       # Questionnaire management
├── reports/             # Report generation
├── roles/               # Role and permission management
├── statistics/          # Statistics management
├── upload-module/       # File upload module
├── users/               # User management
└── utils/               # Utility functions
```

## API Documentation

The API documentation is generated using Swagger. Once the application is running, you can access the documentation at `http://localhost:3000/api`.

## API Endpoints

The following is a summary of the available API endpoints:

- **App**
  - `GET /`: Returns a welcome message.
  - `GET /health`: Returns api heath status
- **Authentication:**
  - `POST /auth/login`: Log in a user.
  - `POST /auth/confirm`: Confirm a login with an OTP.
  - `POST /auth/logout`: Log out a user.
  - `POST /auth/refresh`: Refresh the access token.
- **Users:**
  - `POST /users`: Create a new user.
  - `GET /users`: Get all users.
  - `GET /users/:id`: Get a user by ID.
  - `PATCH /users/:id`: Update a user.
  - `POST /users/toggle-status/:id`: Toggle the status of a user.
- **Roles:**
  - `POST /roles`: Create a new role.
  - `GET /roles`: Get all roles.
  - `GET /roles/active`: Get all active roles.
  - `GET /roles/:id`: Get a role by ID.
  - `PATCH /roles/:id`: Update a role.
  - `PATCH /roles/:id/status`: Update the status of a role.
  - `POST /roles/:id/permissions/assign`: Assign permissions to a role.
  - `POST /roles/:id/permissions/revoke`: Revoke permissions from a role.
  - `GET /roles/:id/permissions`: Get all permissions for a role.
  - `GET /roles/permissions/all`: Get all permissions grouped by module.
- **Employees:**
  - `POST /employees`: Create a new employee.
  - `GET /employees`: Get all employees.
  - `GET /employees/:id`: Get an employee by ID.
  - `PATCH /employees/:id`: Update an employee.
  - `DELETE /employees/:id`: Delete an employee.
- **Medical Files (dossier-medical):**
  - `POST /medical-records`: Create a new medical file.
  - `GET /medical-records`: Get all medical files.
  - `GET /medical-records/:id`: Get a medical file by ID.
  - `PATCH /medical-records/:id`: Update a medical file.
  - `DELETE /medical-records/:id`: Delete a medical file.
  - `GET /medical-records/:id/bilan/pdf`: Generate a PDF for a biological bilan
- **Consultation:**
  - `POST /consultation`: Create a new consultation.
  - `GET /consultation/patient/:id`: Get all consultations for a patient.
  - `GET /consultation/:id`: Get a consultation by ID.
  - `GET /consultation/:id/pdf`: Generate a PDF for a consultation.
  - `PATCH /consultation/:id`: Update a consultation.
  - `DELETE /consultation/:id`: Delete a consultation.
- **Medical History (antecedents):**
  - `POST /medical-histories`: Create a new medical history.
  - `GET /medical-histories`: Get all medical histories.
  - `GET /medical-histories/:id`: Get a medical history by ID.
  - `GET /medical-histories/medical-file/:medicalFileId`: Get medical histories by medical file ID.
  - `PATCH /medical-histories/:id`: Update a medical history.
  - `DELETE /medical-histories/:id`: Delete a medical history.
- **Ordonnance:**
    - `POST /ordonnance`: Create a new ordonnance.
    - `POST /ordonnance/full`: Create a new full ordonnance.
    - `GET /ordonnance`: Get all ordonnances.
    - `GET /ordonnance/:id`: Get an ordonnance by ID.
    - `GET /ordonnance/consultation/:consultationId`: Get ordonnances by consultation ID.
    - `PATCH /ordonnance/:id`: Update an ordonnance.
    - `PATCH /ordonnance/full/:id`: Update a full ordonnance.
    - `DELETE /ordonnance/:id`: Delete an ordonnance.
    - `GET /ordonnance/:id/pdf`: Generate a PDF for an ordonnance.
- **Medicament:**
    - `POST /medicament`: Create a new medicament.
    - `GET /medicament`: Get all medicaments.
    - `GET /medicament/:id`: Get a medicament by ID.
    - `GET /medicament/prescription/:prescriptionId`: Get medicaments by prescription ID.
    - `PATCH /medicament/:id`: Update a medicament.
    - `DELETE /medicament/:id`: Delete a medicament.
- **Orientation:**
    - `POST /orientation`: Create a new orientation.
    - `GET /orientation`: Get all orientations.
    - `GET /orientation/:id`: Get an orientation by ID.
    - `GET /orientation/consultation/:consultationId`: Get orientations by consultation ID.
    - `PATCH /orientation/:id`: Update an orientation.
    - `DELETE /orientation/:id`: Delete an orientation.
    - `GET /orientation/:id/pdf`: Generate a PDF for an orientation.
- **Medical Certificate:**
    - `POST /medical-certificate`: Create a new medical certificate.
    - `GET /medical-certificate`: Get all medical certificates.
    - `GET /medical-certificate/:id`: Get a medical certificate by ID.
    - `GET /medical-certificate/consultation/:consultationId`: Get medical certificates by consultation ID.
    - `PATCH /medical-certificate/:id`: Update a medical certificate.
    - `DELETE /medical-certificate/:id`: Delete a medical certificate.
    - `GET /medical-certificate/:id/pdf`: Generate a PDF for a medical certificate.
- **Medical Visit:**
    - `POST /medical-visit`: Create a new medical visit.
    - `GET /medical-visit/dossier/:id`: Get all medical visits for a dossier.
    - `GET /medical-visit/:id`: Get a medical visit by ID.
    - `PATCH /medical-visit/:id`: Update a medical visit.
    - `DELETE /medical-visit/:id`: Delete a medical visit.
    - `GET /medical-visit/:id/pdf`: Generate a PDF for a medical visit.
- **Constant:**
    - `POST /constant`: Create a new constant.
    - `GET /constant/consultation/:id`: Get all constants for a consultation.
    - `GET /constant/:id`: Get a constant by ID.
    - `PATCH /constant/:id`: Update a constant.
    - `DELETE /constant/:id`: Delete a constant.
- **Diagnostic:**
    - `POST /diagnostic`: Create a new diagnostic.
    - `GET /diagnostic/consultation/:id`: Get all diagnostics for a consultation.
    - `GET /diagnostic/:id`: Get a diagnostic by ID.
    - `PATCH /diagnostic/:id`: Update a diagnostic.
    - `DELETE /diagnostic/:id`: Delete a diagnostic.
- **Biological Assessment:**
    - `POST /biological-assessments`: Create a new biological assessment.
    - `GET /biological-assessments/consultation/:id`: Get all biological assessments for a consultation.
    - `GET /biological-assessments/:id`: Get a biological assessment by ID.
    - `PATCH /biological-assessments/:id`: Update a biological assessment.
    - `DELETE /biological-assessments/:id`: Delete a biological assessment.
    - `GET /biological-assessments/:id/pdf`: Generate a PDF for a biological assessment.
- **Clinical Exam:**
    - `POST /clinicalExam`: Create a new clinical exam.
    - `GET /clinicalExam`: Get all clinical exams.
    - `GET /clinicalExam/:id`: Get a clinical exam by ID.
    - `GET /clinicalExam/consultation/:id`: Get all clinical exams for a consultation.
    - `PATCH /clinicalExam/:id`: Update a clinical exam.
    - `DELETE /clinicalExam/:id`: Delete a clinical exam.
- **Statistics:**
    - `GET /statistics`: Get all statistics.
    - `GET /statistics/department-risk/consultations`: Get consultations by department.
    - `GET /statistics/department-risk/consultation-rates`: Get consultation rates by department.
    - `GET /statistics/department-risk/risk-levels`: Get risk levels by department.
    - `GET /statistics/department-risk/complete-stats`: Get complete monthly stats by department.
    - `GET /statistics/department-risk/available-months`: Get available months for department risk.
    - `GET /statistics/absenteeism/total-rate`: Get total absenteeism rate.
    - `GET /statistics/absenteeism/department-rate`: Get absenteeism rate by department.
    - `GET /statistics/absenteeism/average-duration`: Get average absenteeism duration.
    - `GET /statistics/absenteeism/complete`: Get complete absenteeism stats.
    - `GET /statistics/annual-visit`: Get annual visit rate.

## Database Schema

The database schema is defined in the `prisma/schema.prisma` file. The following are the main models:

- `User`: Stores user information, including credentials and roles.
- `LoginSession`: Stores login session information, including OTPs.
- `Employee`: Stores employee information.
- `MedicalFile`: Stores medical file information.
- `MedicalFileHistories (antecedents)`: Stores medical file histories information.
- `Consultation`: Stores consultation information.
- `ClinicalExamination`: Stores clinical examination information.
- `Orientation`: Stores orientation information.
- `Prescription`: Stores prescription information.
- `Document`: Stores document information.
- `Role`: Stores role information.
- `Action`: Stores action information.
- `Module`: Stores module information.
- `RoleAction`: Stores the relationship between roles and actions.
- `ModuleAction`: Stores the relationship between modules and actions.
- `BiologicalAssessment`: Stores biological assessment information.
- `AnnualVisit`: Stores annual visit information.
- `AuditLog`: Stores audit log information.
- `AuditArchive`: Stores audit log archive information.
- `Disease`: Stores disease information from the CIM-11 classification.
- `Medication`: Stores medication information.

## Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/your-feature-name`).
3.  Make your changes.
4.  Commit your changes (`git commit -m 'Add some feature'`).
5.  Push to the branch (`git push origin feature/your-feature-name`).
6.  Open a pull request.