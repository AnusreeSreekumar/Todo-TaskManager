# Todo-TaskManager

A full-stack MERN Todo / Task Manager application with `httpOnly` cookie-based JWT authentication, full task CRUD, server-side search/filtering/pagination, and live dashboard summary statistics.

---

## Features

* **Authentication & Authorization:** User registration, login, logout, session check (`/user/me`), and protected dashboard routes.
* **Full Task CRUD:** Create tasks via modal, update status inline in the table, edit full task details in a modal, and soft-delete tasks (`isDeleted: true`).
* **Server-Side Search, Filtering & Pagination:** Filter by status (including multi-status `Todo,In-Progress` for pending tasks), priority, and category; 300ms debounced text search across task name and description with `AbortController` cancellation; paginated responses (`page`, `limit`).
* **Live Dashboard Stats:** Server-side MongoDB aggregation (`GET /tasks/stats`) powering Total, In Progress, Completed, and High Priority cards.
* **Notifications & Confirmation Modals:** Custom React Toast notifications (`ToastProvider`, capped at 3) and a Tailwind `ConfirmDeleteModal` replacing native browser popups.
* **Automated E2E Testing:** Playwright browser suite covering auth, dashboard stats, task CRUD, search/filtering, and logout.

---

## Tech Stack

### Frontend
* **React 19** — Custom `useTasks` / `useToast` hooks, 300ms debounced search, `AbortController` request cancellation, and reusable modal/filter/pagination/toast components.
* **React Router v7** — Nested `DashboardLayout` (`<Outlet />`), active sidebar navigation, and `ProtectedRoute` auth guard.
* **Vite** — Fast dev server and production bundling (`@tailwindcss/vite`, `@/` path alias, `VITE_API_URL` env support).
* **Tailwind CSS v4 & Lucide Icons** — Responsive layout, status/priority badges, and action icons.
* **Base UI / shadcn Table** — Accessible table primitives in `TaskTable`.
* **Playwright** — End-to-end Chromium functional testing (`tests/e2e.spec.js`).

### Backend
* **Node.js & Express 5** — REST API routing (`/user`, `/tasks`) and cookie-based auth middleware.
* **MongoDB & Mongoose** — User/Task schemas, compound index (`{ userId: 1, isDeleted: 1, status: 1, createdAt: -1 }`), escaped regex search, pagination, and `$group` aggregation for `/tasks/stats`.
* **`bcrypt`, `jsonwebtoken`, `cookie-parser`** — Password hashing and `httpOnly` JWT cookie authentication.
* **`cors` & `dotenv`** — Credentialed cross-origin requests (`http://localhost:5173`) and environment configuration.

---

## Project Structure

```text
Todo-TaskManager/
├── backend/
│   ├── index.js                # Express app, MongoDB connection, CORS & route mounting
│   ├── middleware/
│   │   └── auth.js             # JWT cookie verification middleware
│   ├── routes/
│   │   ├── userRoute.js        # User registration, login, profile & admin routes
│   │   └── taskRoute.js        # Task CRUD, search/filter/pagination & stats routes
│   ├── schema/
│   │   ├── userSchema.js       # User Mongoose schema
│   │   └── taskSchema.js       # Task Mongoose schema & compound index
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── tasksApi.js     # Centralized fetch helpers for task endpoints
    │   ├── components/
    │   │   ├── CreateTaskModal.jsx
    │   │   ├── Pagination.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── Sidebar.jsx
    │   │   ├── TaskFilters.jsx
    │   │   ├── TaskTable.jsx
    │   │   └── ui/table.jsx
    │   ├── hooks/
    │   │   └── useTasks.jsx    # Task fetching, pagination, abort & refresh hook
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx
    │   ├── pages/
    │   │   ├── AllTasks.jsx
    │   │   ├── CompletedTasks.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Landingpage.jsx
    │   │   ├── PendingTasks.jsx
    │   │   └── SignUp.jsx
    │   └── App.jsx
    └── package.json
```

---

## Prerequisites & Local Setup

### Prerequisites
* Node.js (v18+ recommended)
* A running MongoDB instance (local or MongoDB Atlas)

### 1. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` with (see `backend/.env.example`):
```env
PORT=3000
MONGODB_URL=mongodb://localhost:27017/todo-taskmanager
JWT_SECRET_KEY=your_jwt_secret_key
CORS_ORIGIN=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Optionally create `frontend/.env` (see `frontend/.env.example`) to override the default backend URL:
```env
VITE_API_URL=http://localhost:3000
```

The frontend runs on `http://localhost:5173` and communicates with the backend at `http://localhost:3000`.

---

## API Endpoints

### User Routes (`/user`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/user/register` | Public | Register a new user |
| `POST` | `/user/login` | Public | Authenticate user and set `authtoken` cookie |
| `GET` | `/user/me` | Required | Get logged-in user details |
| `GET` | `/user/allUsers` | Admin | List all users |
| `PATCH` | `/user/updateUser/:id` | Owner / Admin | Update user email, password, or role |
| `POST` | `/user/logout` | Public | Clear `authtoken` cookie |

### Task Routes (`/tasks`)
All `/tasks` routes require authentication (`authtoken` cookie).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/tasks/addtasks` | Create a new task |
| `GET` | `/tasks/alltasks` | List tasks (`?status=&priority=&category=&search=&page=&limit=`) |
| `GET` | `/tasks/stats` | Get aggregated task counts (`total`, `inProgress`, `completed`, `highPriority`) |
| `GET` | `/tasks/viewtask/:id` | Get a single non-deleted task |
| `PATCH` | `/tasks/updatetasks/:id` | Update task fields (`taskName`, `taskDescription`, `status`, `priority`, `category`, `dueDate`) |
| `DELETE` | `/tasks/deletetask/:id` | Soft-delete a task (`isDeleted: true`) |

---

## Available Scripts

### Backend (`backend/`)
* `npm run dev` — Start the Express server (`node index.js`).

### Frontend (`frontend/`)
* `npm run dev` — Start the Vite development server.
* `npm run build` — Build the production bundle into `frontend/dist/`.
* `npm run lint` — Run ESLint across the frontend.
* `npm run preview` — Preview the production build locally.
* `npm run test:e2e` — Run Playwright end-to-end tests in headless Chromium (requires MongoDB).
* `npm run test:e2e:ui` — Run Playwright tests in interactive UI mode.

---

## Current Limitations & Notes

* `POST /user/register` accepts `role` directly from the request body; in production, public signups should default to `"User"` rather than allowing self-assigned `"Admin"` accounts.
