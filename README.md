# Taski - Task Management Application

A full-stack task management application built with Laravel and React, featuring JWT authentication and a modern, responsive UI.

---

## Screenshots

### Login Page

<img src="./screenshots/login.png" alt="Login" width="100%"/>

### Register Page

<img src="./screenshots/register.png" alt="Register" width="100%"/>

### Task List

<img src="./screenshots/task-list.png" alt="Task List" width="100%"/>

### Create Task

<img src="./screenshots/create-task.png" alt="Create Task" width="100%"/>

### Edit Task Modal

<img src="./screenshots/edit-task.png" alt="Edit Task" width="100%"/>

---

## Tech Stack

| Component      | Technology                               |
| -------------- | ---------------------------------------- |
| Backend        | Laravel 12, PHP 8.2+                     |
| Frontend       | React 19, React Router                   |
| Database       | MySql                                    |
| Authentication | JWT                                      |
| HTTP Client    | Axios                                    |
| UI             | Custom CSS, React Icons, React Hot Toast |

---

## Features

**Authentication**

- User registration with validation
- JWT-based login/logout
- Protected routes on both frontend and backend

**Task Management**

- Create, read, update, and delete tasks
- Status workflow: Pending → In Progress → Done
- Filter tasks by status
- Pagination with configurable page size
- Edit tasks via modal

**User Experience**

- Clean, modern interface
- Fully responsive design
- Loading indicators
- Toast notifications for feedback

---

## Project Structure

```
task-management-app/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/
│   │   └── Policies/
│   ├── database/migrations/
│   ├── routes/api.php
│   └── tests/
│
├── frontend/                # React App
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── config/
│   └── public/
│
├── screenshots/
└── README.md
```

---

## Getting Started

### Docker Setup (Recommended)

The easiest way to run the application:

```bash
# Build and start all services
docker-compose up --build -d

# Run migrations (first time only)
docker-compose exec backend php artisan migrate

# Stop services
docker-compose down
```

Services:

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000`
- **MySQL**: `localhost:3307`

---

### Manual Setup (Alternative)

#### Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- npm
- MySQL

#### Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate
php artisan serve
```

API runs at `http://127.0.0.1:8000`

#### Frontend Setup

```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`

---

## API Reference

### Authentication

| Method | Endpoint        | Description      | Auth Required |
| ------ | --------------- | ---------------- | ------------- |
| POST   | `/api/register` | Register user    | No            |
| POST   | `/api/login`    | Login            | No            |
| POST   | `/api/logout`   | Logout           | Yes           |
| GET    | `/api/me`       | Get current user | Yes           |

### Tasks

| Method | Endpoint          | Description | Auth Required |
| ------ | ----------------- | ----------- | ------------- |
| GET    | `/api/tasks`      | List tasks  | Yes           |
| POST   | `/api/tasks`      | Create task | Yes           |
| PUT    | `/api/tasks/{id}` | Update task | Yes           |
| DELETE | `/api/tasks/{id}` | Delete task | Yes           |

**Query Parameters:** `per_page` (default: 25)

---

## Request Examples

**Register**

```json
POST /api/register
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

**Login**

```json
POST /api/login
{
    "email": "john@example.com",
    "password": "password123"
}

// Response
{
    "success": true,
    "data": {
        "token": "eyJ0eXAiOiJKV1Q...",
        "user": { "id": 1, "name": "John Doe", "email": "john@example.com" }
    }
}
```

**Create Task**

```json
POST /api/tasks
Authorization: Bearer {token}
{
    "title": "Complete project",
    "description": "Finish all features"
}
```

**Update Task Status**

```json
PUT /api/tasks/1
Authorization: Bearer {token}
{
    "status": "in_progress"
}
```

---

## Database Schema

**Users**

| Column     | Type      | Notes            |
| ---------- | --------- | ---------------- |
| id         | BIGINT    | Primary key      |
| name       | VARCHAR   | Required         |
| email      | VARCHAR   | Required, unique |
| password   | VARCHAR   | Hashed           |
| created_at | TIMESTAMP |                  |
| updated_at | TIMESTAMP |                  |

**Tasks**

| Column      | Type      | Notes                      |
| ----------- | --------- | -------------------------- |
| id          | BIGINT    | Primary key                |
| user_id     | BIGINT    | Foreign key                |
| title       | VARCHAR   | Required                   |
| description | TEXT      | Optional                   |
| status      | ENUM      | pending, in_progress, done |
| created_at  | TIMESTAMP |                            |
| updated_at  | TIMESTAMP |                            |

---

## Testing

```bash
cd backend
php artisan test
```

---

## Additional Features

- Pagination with customizable page size
- Protected frontend routes
- Backend feature tests
- Modal-based task editing
- Status filtering
- Real-time UI updates
