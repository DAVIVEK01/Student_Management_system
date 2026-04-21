# 🎓 Academia — Student Management System

A production-quality, full-stack Student Management System built with:
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Spring Boot 3 + Spring JDBC
- **Database**: MySQL (3NF normalized schema)
- **Auth**: JWT (Bearer token)

---

## 📁 Project Structure

```
sms/
├── database/
│   └── schema.sql              # MySQL schema + seed data
├── backend/                    # Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/sms/
│       ├── StudentManagementApplication.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   ├── StudentController.java
│       │   └── DashboardController.java
│       ├── service/
│       │   ├── AuthService.java
│       │   ├── StudentService.java
│       │   ├── DashboardService.java
│       │   └── JwtService.java
│       ├── repository/
│       │   ├── StudentRepository.java    ← explicit JDBC/PreparedStatement
│       │   ├── CourseRepository.java
│       │   ├── AdminUserRepository.java
│       │   └── ActivityLogRepository.java
│       ├── model/
│       │   ├── Student.java
│       │   ├── Course.java
│       │   ├── AdminUser.java
│       │   └── ActivityLog.java
│       ├── dto/
│       │   └── DTOs.java
│       ├── config/
│       │   ├── SecurityConfig.java
│       │   └── JwtAuthFilter.java
│       └── exception/
│           └── GlobalExceptionHandler.java
└── frontend/                   # React + Vite application
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── services/
        │   └── api.js
        ├── context/
        │   └── AuthContext.jsx
        └── components/
            ├── layout/Layout.jsx
            ├── auth/LoginPage.jsx
            ├── dashboard/Dashboard.jsx
            └── students/
                ├── StudentsPage.jsx
                ├── StudentModal.jsx
                └── DeleteModal.jsx
```

---

## 🗄️ Step 1 — Database Setup

### Prerequisites
- MySQL 8.0+ running locally
- MySQL client or Workbench

### Run the schema

```bash
mysql -u root -p < database/schema.sql
```

Or manually in MySQL shell:
```sql
source /path/to/sms/database/schema.sql;
```

This creates:
- `student_management` database
- `courses` table
- `admin_users` table (with seeded admin)
- `students` table
- `activity_log` table
- Sample data (12 students, 8 courses)

**Default admin credentials:**
| Field    | Value    |
|----------|----------|
| Username | `admin`  |
| Password | `admin123` |

---

## ⚙️ Step 2 — Backend Setup

### Prerequisites
- Java 17+
- Maven 3.8+

### Configure database connection

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/student_management?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### Run the backend

```bash
cd backend
mvn spring-boot:run
```

Or build and run the JAR:
```bash
mvn clean package -DskipTests
java -jar target/student-management-system-1.0.0.jar
```

The API will be available at: **http://localhost:8080**

### API Endpoints

| Method | Endpoint              | Auth     | Description             |
|--------|-----------------------|----------|-------------------------|
| POST   | /api/auth/login       | Public   | Login, returns JWT      |
| GET    | /api/dashboard        | Required | Dashboard stats         |
| GET    | /api/courses          | Required | List all courses        |
| GET    | /api/students         | Required | List students (paginated, filterable) |
| GET    | /api/students/{id}    | Required | Get single student      |
| POST   | /api/students         | Required | Create student          |
| PUT    | /api/students/{id}    | Required | Update student          |
| DELETE | /api/students/{id}    | Required | Delete student          |

---

## 🖥️ Step 3 — Frontend Setup

### Prerequisites
- Node.js 18+ and npm

### Install and run

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

The Vite dev server proxies `/api` → `http://localhost:8080` automatically.

### Build for production

```bash
npm run build
```

Output in `frontend/dist/`

---

## 🔐 Authentication Flow

1. POST `/api/auth/login` with `{ "username": "admin", "password": "admin123" }`
2. Receive JWT token in response
3. All subsequent requests include `Authorization: Bearer <token>` header
4. Token expires after 24 hours (configurable in `application.properties`)

---

## 🛠️ Tech Stack Details

### Backend
- **Spring Boot 3.2** — application framework
- **Spring JDBC / JdbcTemplate** — all DB access uses `PreparedStatement` explicitly
- **Spring Security** — JWT-based stateless authentication
- **BCrypt** — password hashing
- **JJWT** — JWT token generation/validation
- **Bean Validation** — request DTO validation

### Frontend
- **React 18** — UI library
- **Vite** — build tool
- **React Router v6** — client-side routing
- **Tailwind CSS 3** — utility-first styling
- **Axios** — HTTP client with interceptors
- **Recharts** — charts (bar + pie)
- **react-hot-toast** — toast notifications
- **lucide-react** — icons

### Database (3NF)
- `courses` — normalized course data (separate from students)
- `students` — references `courses.id` via FK
- `admin_users` — admin accounts with BCrypt passwords
- `activity_log` — audit trail of all actions

---

## 📋 Features

- **Dashboard** — total students, average marks, active count, charts, top performers, recent activity
- **Students List** — paginated table with avatar initials, grade labels
- **Search** — debounced search by name/email
- **Filters** — filter by year, course name, mark range
- **Add Student** — form with full validation
- **Edit Student** — pre-filled form
- **Delete Student** — confirmation modal
- **Authentication** — JWT login/logout with token persistence
- **Responsive** — mobile sidebar, responsive table columns
- **Activity Logging** — every CRUD action is logged in DB

---

## 🐛 Troubleshooting

**Backend won't start:**
- Check MySQL is running on port 3306
- Verify `application.properties` credentials
- Ensure Java 17+ is installed: `java -version`

**Frontend can't reach API:**
- Ensure backend is running on port 8080
- Check Vite proxy in `vite.config.js`

**Login fails:**
- Run the schema.sql again to ensure seed data exists
- Password is BCrypt-hashed `admin123`

**CORS errors:**
- Verify `app.cors.allowed-origins` in `application.properties` includes your frontend URL
