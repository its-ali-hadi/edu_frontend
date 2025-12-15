# EduCopilot - Modern Educational Video Platform

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Vue.js](https://img.shields.io/badge/vue.js-3.5.18-green.svg)
![Node.js](https://img.shields.io/badge/node.js-25.2.1-green.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0.32-blue.svg)

**EduCopilot** is a robust, full-stack educational platform designed to bridge the gap between teachers and students. It offers a seamless experience for video content delivery, course management, and interactive learning through comments and likes. Built with reliability, security, and scalability in mind using the Vue.js and Node.js ecosystem.

---

## � Table of Contents
- [✨ Key Features](#-key-features)
- [🏗️ Architecture & Tech Stack](#-architecture--tech-stack)
- [📂 Project Structure](#-project-structure)
- [🚀 Installation & Setup](#-installation--setup)
- [🏃 How to Run](#-how-to-run)
- [💾 Database Schema](#-database-schema)
- [🔌 API Endpoints](#-api-endpoints)
- [📸 Screenshots](#-screenshots)
- [🛡️ Security & Performance](#-security--performance)

---

## ✨ Key Features

### 🎓 For Students
- **Course Enrollment**: Browse and enroll in various courses.
- **Video Streaming**: High-quality video playback with description and details.
- **Interactive Learning**: Like videos and post comments to engage with instructors.
- **Profile Management**: Customize profile details and upload avatars.

### �‍🏫 For Teachers
- **Profile Page**: Dedicated pages showcasing teacher bio and courses.
- **Content Management**: (Planned) Interface to manage course content.

### �️ For Administrators
- **Dashboard**: View platform statistics (Users, Teachers, Courses, Videos).
- **Promo Codes**: Generate and manage discount codes for courses.
- **User Management**: Control user access and roles (Admin, Superadmin).

### ⚙️ Core System
- **Secure Authentication**: JWT-based auth with secure cookie/header handling.
- **File Uploads**: Local storage strategy for profile pictures and thumbnails.
- **Rate Limiting**: Protects against brute-force attacks on login and general API usage.

---

## 🏗️ Architecture & Tech Stack

### Frontend (Client-Side)
- **Framework**: [Vue.js 3](https://vuejs.org/) (Composition API)
- **Build Tool**: [Vite](https://vitejs.dev/) for lightning-fast HMR and bundling.
- **Routing**: [Vue Router 4](https://router.vuejs.org/) for SPA navigation.
- **HTTP Client**: [Axios](https://axios-http.com/) for API communication.
- **Asset Management**: Static assets served from `public` and `assets`.

### Backend (Server-Side)
- **Runtime**: [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/).
- **Database**: [MySQL](https://www.mysql.com/) with `mysql2` driver (Prepared Statements).
- **Security**:
  - `helmet`: Sets secure HTTP headers.
  - `cors`: Handles Cross-Origin Resource Sharing.
  - `express-rate-limit`: Prevents abuse.
  - `bcryptjs`: Secure password hashing.
  - `hpp` & `csurf`: Protection against parameter pollution and CSRF.
- **Utilities**:
  - `jsonwebtoken`: Stateless authentication.
  - `multer`: Handling `multipart/form-data` for uploads.
  - `morgan`: Request logging.
  - `compression`: Gzip compression for responses.

### DevOps & Infrastructure
- **Environment**: Managed via `.env` variables.
- **File Storage**: Local filesystem (`/uploads`) with static serving.
- **Process Management**: Compatible with PM2 for production.

---

## 📂 Project Structure

```bash
educational-website/
├── backend/                  # Node.js/Express Server
│   ├── config/               # DB connection configurations
│   ├── controllers/          # Business logic (User, Video, Auth)
│   ├── middleware/           # Auth, Security, Error handling
│   ├── models/               # Data access layer
│   ├── routes/               # API route definitions
│   ├── uploads/              # Stored user uploads (images/videos)
│   ├── utils/                # Helper functions (Email, Formatter)
│   ├── app.js                # Application entry point
│   └── package.json          # Backend dependencies
├── frontend/                 # Vue.js 3 Client
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── assets/           # Images and styles
│   │   ├── components/       # Reusable Vue components
│   │   ├── views/            # Page components (Home, Profile, etc.)
│   │   ├── router/           # Route definitions
│   │   ├── App.vue           # Root component
│   │   └── main.js           # Entry point
│   └── vite.config.js        # Vite configuration
├── schema.sql                # Database initialization script
└── README.md                 # Project documentation
```

---

## � Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MySQL Server** (v8.0 recommended)

### 1. Database Setup
1. Create a MySQL database named `edu-copilot`.
2. Import the schema to create tables.
   ```bash
   mysql -u root -p edu-copilot < schema.sql
   ```
   *Alternatively, use a tool like MySQL Workbench or phpMyAdmin to import `schema.sql`.*

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   - Create a `.env` file based on `.env.example.txt` (or create new).
   - Add your database credentials and secrets:
     ```env
     PORT=3000
     DB_HOST=localhost
     DB_USER=root
     DB_PASS=your_password
     DB_NAME=edu-copilot
     JWT_SECRET=your_super_secure_secret
     NODE_ENV=development
     ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *Server should run at `http://localhost:3000`*

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Client should run at `http://localhost:5173`*

---

## 🏃 How to Run

1. **Start Database**: Ensure MySQL service is running.
2. **Start Backend**: `cd backend && npm run dev`
3. **Start Frontend**: `cd frontend && npm run dev`
4. **Access App**: Open your browser at `http://localhost:5173`.

---

## � Database Schema

The core database consists of the following relational tables:
- **`users`**: Stores student accounts.
- **`teachers`**: Stores instructor profiles.
- **`admins`**: Stores administrative accounts with roles (`admin`, `superadmin`).
- **`courses`**: Linked to `teachers`. Contains course metadata.
- **`videos`**: Content links, storage paths, and metadata. Linked to `courses`.
- **`comments`**: User interactions on videos.
- **`user_likes`**: Tracks liked videos (Many-to-Many).
- **`user_courses`**: Tracks enrollments (Many-to-Many).
- **`promo_codes`**: Discount logic for courses.

---

## 🔌 API Endpoints

The backend exposes a RESTful API at `http://localhost:3000/api`.

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| **Auth** | | | |
| `POST` | `/api/auth/register` | Register a new user | ❌ |
| `POST` | `/api/auth/login` | Login user/teacher/admin | ❌ |
| **Courses** | | | |
| `GET` | `/api/courses` | List all courses | ❌ |
| `GET` | `/api/courses/:id` | Get course details | ❌ |
| **Videos** | | | |
| `GET` | `/api/videos/:id` | Get video details | ❌ |
| `POST` | `/api/videos` | Upload a new video | ✅ (Teacher/Admin) |
| **Users** | | | |
| `GET` | `/api/users/profile` | Get current user's profile | ✅ |
| `PUT` | `/api/users/profile` | Update user profile | ✅ |
| **Admin** | | | |
| `GET` | `/api/stats` | Get dashboard statistics | ✅ (Admin) |

*(Refer to route files in `backend/routes/` for the complete list)*

---

## 📸 Screenshots

*(Placeholders - Add your actual application screenshots here)*

| Landing Page | Course Player |
|:---:|:---:|
| ![Landing Page](./readme-assets/landing.png) | ![Course Player](./readme-assets/course-player.png) |

| User Dashboard | Teacher Panel |
|:---:|:---:|
| ![User Dashboard](./readme-assets/user-dashboard.png) | ![Teacher Panel](./readme-assets/teacher-panel.png) |

---

## 🛡️ Security & Performance

### Security Measures
- **Rate Limiting**: `express-rate-limit` is configured to limit repeated requests to API endpoints, preventing DOS attacks.
- **Helmet**: Adds various HTTP headers to securing the app (e.g., XSS Protection, No-Sniff).
- **Data Validation**: Inputs are validated to prevent SQL Injection and XSS (using `express-validator` logic where applicable).
- **CORS Policy**: Strictly configured to allow requests only from the frontend origin.

### Performance Optimizations
- **Compression**: `compression` middleware reduces the size of the response body (Gzip) to increase speed.
- **Database Indexing**: Foreign keys and frequently queried columns (like `email`, `course_id`) are indexed for faster lookups.
- **Static Asset Caching**: Uploads are served efficiently via Express static middleware.

### Scaling & Future Ops
- **Containerization**: Ready for Docker (add `Dockerfile`).
- **Load Balancing**: Can be scaled horizontally using Nginx or Node cluster module.
- **Cloud Storage**: Future integration with AWS S3 / Cloudinary for video storage is recommended instead of local `uploads/`.

---

*Generated by EduCopilot Dev Team.*
