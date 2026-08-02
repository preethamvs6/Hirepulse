# Hirepulse - Job Portal Spring Boot REST API

A modern, production-grade Spring Boot REST API for a **Job Portal System** built with Java 17, Spring Data JPA (Hibernate), MySQL, Spring Security with JWT Authentication, Bean Validation, File Storage, and Clean Layered Architecture.

---

## 🛠 Tech Stack

- **Java Version**: 17 LTS
- **Framework**: Spring Boot 3.3.2
- **Security**: Spring Security 6 with JWT (io.jsonwebtoken 0.12.6)
- **Persistence**: Spring Data JPA / Hibernate ORM
- **Database**: MySQL 8.x (with H2 in-memory profile support)
- **Validation**: Jakarta Bean Validation (`@Valid`, `@NotNull`, `@NotBlank`, etc.)
- **Build Tool**: Apache Maven
- **Boilerplate Reduction**: Project Lombok

---

## 🏗 Architecture & Project Structure

Follows a strict clean layered architecture: `Controller -> Service -> Repository -> Entity` with DTOs for request/response payloads to avoid exposing internal JPA entities.

```
com.jobportal
├── JobPortalApplication.java       # Main Spring Boot Launcher
├── config                          # Security & Static Resource Config
│   ├── SecurityConfig.java
│   └── FileStorageConfig.java
├── controller                      # REST API Endpoints
│   ├── AuthController.java
│   ├── JobController.java
│   ├── ApplicationController.java
│   └── CompanyProfileController.java
├── dto                             # Request & Response Transfer Objects
│   ├── request
│   │   ├── RegisterRequest.java
│   │   ├── LoginRequest.java
│   │   ├── JobCreateRequest.java
│   │   ├── JobUpdateRequest.java
│   │   ├── ApplicationStatusUpdateRequest.java
│   │   └── CompanyProfileRequest.java
│   └── response
│       ├── AuthResponse.java
│       ├── UserResponse.java
│       ├── JobResponse.java
│       ├── ApplicationResponse.java
│       ├── CompanyProfileResponse.java
│       ├── PageResponse.java
│       └── ErrorResponse.java
├── entity                          # JPA Entities & Enums
│   ├── User.java
│   ├── Role.java                   # Enum: EMPLOYER, CANDIDATE
│   ├── CompanyProfile.java
│   ├── Job.java
│   ├── JobType.java                # Enum: FULL_TIME, INTERNSHIP, REMOTE
│   ├── ExperienceLevel.java         # Enum: FRESHER, ONE_TO_THREE_YEARS, THREE_TO_FIVE_YEARS
│   ├── Application.java
│   └── ApplicationStatus.java      # Enum: APPLIED, SHORTLISTED, REJECTED, HIRED
├── exception                       # Global Exception Handling
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── UnauthorizedAccessException.java
│   ├── InvalidFileException.java
│   └── InvalidStateTransitionException.java
├── init                            # Sample Data Seeder
│   └── DataInitializer.java
├── repository                      # Spring Data JPA Repositories & Specifications
│   ├── UserRepository.java
│   ├── CompanyProfileRepository.java
│   ├── JobRepository.java
│   ├── JobSpecification.java       # Dynamic JPA criteria query generator
│   ├── CompanyProfileRepository.java
│   └── ApplicationRepository.java
├── security                        # JWT Authentication & Authorization Filter
│   ├── CustomUserDetailsService.java
│   ├── JwtAuthenticationEntryPoint.java
│   ├── JwtAuthenticationFilter.java
│   ├── JwtTokenProvider.java
│   └── UserPrincipal.java
└── service                         # Business Logic Interfaces & Implementations
    ├── AuthService.java
    ├── JobService.java
    ├── ApplicationService.java
    ├── CompanyProfileService.java
    ├── FileStorageService.java
    └── impl/
```

---

## ⚡ Seeded Test Accounts

Upon startup, sample data is automatically seeded:

| Role | Email | Password | Description |
| :--- | :--- | :--- | :--- |
| **EMPLOYER** | `employer@techcorp.com` | `password123` | Employer at TechCorp Global |
| **EMPLOYER** | `hiring@innovate.io` | `password123` | Employer at Innovate AI Labs |
| **CANDIDATE** | `candidate@dev.com` | `password123` | Alice Candidate |
| **CANDIDATE** | `john.doe@gmail.com` | `password123` | John Doe Candidate |

---

## 🚀 Getting Started & Running locally

### Prerequisites
- **JDK 17** installed and configured (`JAVA_HOME`).
- **MySQL 8.x** running on `localhost:3306` with database `job_portal_db` (or user `root`/`root`).
  *(Note: The app is configured with `createDatabaseIfNotExist=true` so MySQL will automatically create `job_portal_db` if it doesn't exist)*

### Running with Maven
```bash
mvn spring-boot:run
```

The application will start on **`http://localhost:8080`**.

---

## 📂 File Upload & Future AWS S3 Upgrade

Resumes submitted by candidates during job application are stored locally under the `/uploads/resumes` directory.
Uploaded files are validated for:
1. **Allowed extensions**: `.pdf`, `.doc`, `.docx`
2. **Maximum File Size**: 5MB
3. **Unique Naming**: Generated with timestamps + UUIDs to prevent file name collisions.

### 🔮 Future S3 Upgrade Path (Documented Architecture)
To upgrade from local file storage to AWS S3 in production:
1. Add `software.amazon.awssdk:s3` SDK dependency to `pom.xml`.
2. Implement a new class `S3FileStorageServiceImpl implements FileStorageService`.
3. Replace local `Files.copy()` with `S3Client.putObject(PutObjectRequest, RequestBody)`.
4. Configure `@Profile("prod")` or a custom property `app.file.storage-provider=s3` to inject `S3FileStorageServiceImpl` dynamically without modifying controllers or business logic.

---

## 📡 REST API Reference & Endpoints

### 1. Authentication Endpoints

#### Register User
`POST /api/auth/register`
```json
{
  "name": "Sarah Connor",
  "email": "sarah@cyberdyne.com",
  "password": "password123",
  "role": "EMPLOYER"
}
```

#### Login User
`POST /api/auth/login`
```json
{
  "email": "employer@techcorp.com",
  "password": "password123"
}
```
*Response:*
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": 1,
    "name": "TechCorp Employer",
    "email": "employer@techcorp.com",
    "role": "EMPLOYER"
  }
}
```

---

### 2. Jobs Endpoints

#### Search & Filter Jobs (Public)
`GET /api/jobs?location=New York&jobType=FULL_TIME&experienceLevel=THREE_TO_FIVE_YEARS&keyword=Java&page=0&size=10&sortBy=postedDate&sortDir=desc`

#### Get Job By ID (Public)
`GET /api/jobs/{id}`

#### Create Job Posting (EMPLOYER Only)
`POST /api/jobs`
*Header:* `Authorization: Bearer <EMPLOYER_JWT_TOKEN>`
```json
{
  "title": "Lead DevOps Architect",
  "description": "Oversee Kubernetes clusters, Terraform infrastructure, and CI/CD pipelines.",
  "requirements": "AWS Certified, Kubernetes, Docker, Terraform, Jenkins",
  "location": "Austin, TX",
  "jobType": "FULL_TIME",
  "experienceLevel": "THREE_TO_FIVE_YEARS",
  "salaryMin": 140000,
  "salaryMax": 180000
}
```

#### Update Job Posting (EMPLOYER Only - Ownership enforced)
`PUT /api/jobs/{id}`
*Header:* `Authorization: Bearer <EMPLOYER_JWT_TOKEN>`

#### Delete Job Posting (EMPLOYER Only - Ownership enforced)
`DELETE /api/jobs/{id}`

---

### 3. Application Endpoints

#### Apply for a Job (CANDIDATE Only - Multipart Request)
`POST /api/jobs/{id}/apply`
*Header:* `Authorization: Bearer <CANDIDATE_JWT_TOKEN>`
*Body (multipart/form-data):*
- `resume`: [File upload - PDF/DOC/DOCX up to 5MB]
- `coverNote`: "I have 4 years of experience building Java Spring microservices."

#### View My Applications (CANDIDATE Only)
`GET /api/applications/me?page=0&size=10`
*Header:* `Authorization: Bearer <CANDIDATE_JWT_TOKEN>`

#### View Applicants for a Job (EMPLOYER Only - Ownership enforced)
`GET /api/jobs/{id}/applications?page=0&size=10`
*Header:* `Authorization: Bearer <EMPLOYER_JWT_TOKEN>`

#### Update Applicant Status (EMPLOYER Only - State transition validated)
`PUT /api/applications/{id}/status`
*Header:* `Authorization: Bearer <EMPLOYER_JWT_TOKEN>`
```json
{
  "status": "SHORTLISTED"
}
```
*Allowed Status Transitions:*
- `APPLIED` ➔ `SHORTLISTED` or `REJECTED`
- `SHORTLISTED` ➔ `HIRED` or `REJECTED`
- Terminal States: `HIRED` and `REJECTED` cannot transition back to `APPLIED`.

---

### 4. Company Profile Endpoints

#### Get Company Profile (EMPLOYER Only)
`GET /api/employer/profile`

#### Update Company Profile (EMPLOYER Only)
`PUT /api/employer/profile`
```json
{
  "companyName": "TechCorp Solutions International",
  "description": "Global enterprise software and cloud transformation partner.",
  "website": "https://techcorp.global",
  "location": "New York, NY"
}
```

---

## 📮 Postman Collection Sample JSON

You can import the following raw JSON as a Postman Collection:

```json
{
  "info": {
    "name": "Job Portal API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register Candidate",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Bob Candidate\",\n  \"email\": \"bob@example.com\",\n  \"password\": \"password123\",\n  \"role\": \"CANDIDATE\"\n}"
            },
            "url": {"raw": "http://localhost:8080/api/auth/register", "protocol": "http", "host": ["localhost"], "port": "8080", "path": ["api", "auth", "register"]}
          }
        },
        {
          "name": "Login Employer",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"employer@techcorp.com\",\n  \"password\": \"password123\"\n}"
            },
            "url": {"raw": "http://localhost:8080/api/auth/login", "protocol": "http", "host": ["localhost"], "port": "8080", "path": ["api", "auth", "login"]}
          }
        }
      ]
    },
    {
      "name": "Jobs",
      "item": [
        {
          "name": "Get All Jobs (Filtered)",
          "request": {
            "method": "GET",
            "url": {"raw": "http://localhost:8080/api/api/jobs?keyword=Java&page=0&size=10", "protocol": "http", "host": ["localhost"], "port": "8080", "path": ["api", "jobs"], "query": [{"key": "keyword", "value": "Java"}]}
          }
        }
      ]
    }
  ]
}
```

