# Employee Management System (WorkPulse)

A complete, production-style **Employee Management System** built with **Java 17**, **Spring Boot 3.x**, **Spring Data JPA**, **Hibernate**, **MySQL**, and a responsive **Vanilla HTML5/CSS3/JavaScript** single-page application (SPA).

---

## Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Key Features](#key-features)
- [Project Architecture](#project-architecture)
- [Database Setup](#database-setup)
- [Configuration](#configuration)
- [How to Build and Run](#how-to-build-and-run)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Screenshots & UI Preview](#screenshots--ui-preview)
- [Future Enhancements](#future-enhancements)

---

## Overview

The **Employee Management System** is a clean, layered full-stack application designed for enterprise workforce management. It provides complete CRUD operations, real-time search, multi-criteria filtering, sorting, dashboard statistics, Bean Validation, and centralized REST API exception handling.

The frontend is built purely with **Vanilla HTML, CSS, and JavaScript** (using the modern Fetch API), eliminating external framework dependencies like React or Angular, making it ideal for learning clean web development patterns.

---

## Technology Stack

### Backend
- **Java**: 17
- **Framework**: Spring Boot 3.2.5
- **Modules**: Spring Web (REST API), Spring Data JPA (Data Access), Spring Validation (Bean Validation)
- **ORM**: Hibernate ORM
- **Database**: MySQL 8.x (H2 for testing)
- **Build Tool**: Maven

### Frontend
- **HTML5**: Semantic web markup
- **CSS3**: Custom CSS design, Flexbox/Grid, CSS Variables, Responsive Media Queries
- **JavaScript**: Vanilla ES6+, Fetch API, async/await
- **Icons & Fonts**: FontAwesome 6, Google Fonts (Inter & Outfit)

---

## Key Features

1. **Dashboard KPI Analytics**: Real-time cards displaying Total Employees, Active Workforce, Inactive (Offboarded), and On-Leave staff.
2. **Employee Directory Table**: Interactive table with status badges, search highlight, and column sorting.
3. **Add & Edit Employee**: Dynamic modal dialog with live client-side validation and server-side validation error mapping.
4. **View Profile Details**: Detailed card modal presenting complete employee contact, salary, department, and location info.
5. **Delete Employee**: Deletion confirmation modal with instant dynamic UI refresh.
6. **Search**: Search across employee name, email, department, and designation.
7. **Filter**: Filter by Department (IT, HR, Finance, Marketing, Sales, Operations, Administration) and Employment Status (`ACTIVE`, `INACTIVE`, `ON_LEAVE`).
8. **Sort**: Sort by Employee ID, Name, Salary, or Joining Date.
9. **Duplicate Email Guard**: Server-side constraint preventing duplicate email registrations with helpful error feedback.
10. **Global Exception Handling**: Centralized `@RestControllerAdvice` returning standard structured JSON error responses.

---

## Project Architecture

The application follows a standard layered architecture:

```text
employee-management-system
│
├── src
│   ├── main
│   │   ├── java
│   │   │   └── com.example.employeemanagement
│   │   │       │
│   │   │       ├── EmployeeManagementApplication.java
│   │   │       │
│   │   │       ├── config
│   │   │       │   └── WebConfig.java
│   │   │       │
│   │   │       ├── controller
│   │   │       │   └── EmployeeController.java
│   │   │       │
│   │   │       ├── dto
│   │   │       │   ├── EmployeeDTO.java
│   │   │       │   └── EmployeeStatsDTO.java
│   │   │       │
│   │   │       ├── entity
│   │   │       │   ├── Employee.java
│   │   │       │   └── EmployeeStatus.java
│   │   │       │
│   │   │       ├── exception
│   │   │       │   ├── DuplicateEmailException.java
│   │   │       │   ├── EmployeeNotFoundException.java
│   │   │       │   ├── ErrorResponse.java
│   │   │       │   └── GlobalExceptionHandler.java
│   │   │       │
│   │   │       ├── repository
│   │   │       │   └── EmployeeRepository.java
│   │   │       │
│   │   │       └── service
│   │   │           ├── EmployeeService.java
│   │   │           └── EmployeeServiceImpl.java
│   │   │
│   │   └── resources
│   │       ├── application.properties
│   │       └── static
│   │           ├── index.html
│   │           ├── css
│   │           │   └── style.css
│   │           └── js
│   │               └── app.js
│   │
│   └── test
│       ├── java
│       │   └── com.example.employeemanagement
│       │       ├── controller
│       │       │   └── EmployeeControllerTest.java
│       │       └── service
│       │           └── EmployeeServiceTest.java
│       └── resources
│           └── application-test.properties
│
├── pom.xml
└── README.md
```

---

## Database Setup

1. Make sure **MySQL Server 8+** is installed and running.
2. Open your MySQL client (MySQL Workbench, DBeaver, or Command Line) and execute:

```sql
CREATE DATABASE employee_management;
```

> **Note**: Hibernate is configured with `spring.jpa.hibernate.ddl-auto=update`, so it will automatically create and update the `employees` table schema upon server startup.

---

## Configuration

Open `src/main/resources/application.properties` and set your MySQL credentials:

```properties
spring.application.name=employee-management-system

# MySQL Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/employee_management?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA / Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Web Server Port
server.port=8080
```

---

## How to Build and Run

### Prerequisites
- **JDK 17** or higher (`java -version`)
- **Apache Maven 3.8+** (`mvn -version`)
- **MySQL 8+**

### Steps

1. **Clone or navigate to project directory**:
   ```bash
   cd employee-management-system
   ```

2. **Compile and Build**:
   ```bash
   mvn clean install
   ```

3. **Run Unit Tests**:
   ```bash
   mvn test
   ```

4. **Start Spring Boot Application**:
   ```bash
   mvn spring-boot:run
   ```

5. **Access the Web Dashboard**:
   Open your browser and navigate to:
   ```text
   http://localhost:8080
   ```

---

## API Documentation

The REST APIs are mapped under `/api/employees`:

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/employees` | Retrieve all employees | `200 OK` |
| `GET` | `/api/employees/{id}` | Retrieve employee by ID | `200 OK` / `404 NOT FOUND` |
| `POST` | `/api/employees` | Create a new employee | `201 CREATED` / `400 BAD REQUEST` |
| `PUT` | `/api/employees/{id}` | Update existing employee | `200 OK` / `400 BAD REQUEST` / `404 NOT FOUND` |
| `DELETE` | `/api/employees/{id}` | Delete employee by ID | `204 NO CONTENT` / `404 NOT FOUND` |
| `GET` | `/api/employees/search?keyword=val` | Search employees by keyword | `200 OK` |
| `GET` | `/api/employees/department/{dept}` | Filter employees by department | `200 OK` |
| `GET` | `/api/employees/status/{status}` | Filter employees by status | `200 OK` |
| `GET` | `/api/employees/stats` | Retrieve KPI metrics summary | `200 OK` |

### Sample Create Employee Payload (`POST /api/employees`)
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "phone": "+1 (555) 019-2834",
  "department": "IT",
  "designation": "Senior Software Engineer",
  "salary": 95000.00,
  "dateOfJoining": "2024-01-15",
  "gender": "Male",
  "address": "100 Innovation Way",
  "city": "Austin",
  "state": "TX",
  "country": "USA",
  "status": "ACTIVE"
}
```

---

## Testing

The project includes thorough unit and integration test suites:
- **`EmployeeServiceTest`**: Mockito tests verifying business rules, duplicate email detection, DTO mapping, and exception throwing.
- **`EmployeeControllerTest`**: Spring `MockMvc` tests verifying HTTP status codes, validation responses, and REST endpoints using an isolated H2 database profile (`application-test.properties`).

Run tests using:
```bash
mvn test
```

---

## Screenshots & UI Preview

| Dashboard Overview | Add Employee Form Modal |
| :---: | :---: |
| ![Dashboard Overview](https://via.placeholder.com/600x350?text=Dashboard+Overview) | ![Add Employee Modal](https://via.placeholder.com/600x350?text=Add+Employee+Modal) |

| Employee Profile View | Delete Confirmation |
| :---: | :---: |
| ![Employee Profile View](https://via.placeholder.com/600x350?text=Employee+Profile+View) | ![Delete Confirmation](https://via.placeholder.com/600x350?text=Delete+Confirmation) |

---

## Future Enhancements

- [ ] JWT Authentication & Spring Security integration
- [ ] Role-Based Access Control (Admin vs Staff View)
- [ ] Server-side Pagination & Advanced Querying
- [ ] Employee Profile Photo Uploads (AWS S3 or Local Storage)
- [ ] Automated Email Notifications on Onboarding
- [ ] Attendance & Leave Request Tracking Module
