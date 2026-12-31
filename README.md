# LearnSmart — Online Learning Platform

LearnSmart is a responsive **MERN stack** online learning platform where students can browse courses, view details, and enroll for free in one click, while administrators manage the course catalog from a dedicated dashboard.

> Built with a clean white, blue (`#2563EB`), and purple (`#7C3AED`) interface using the `Inter` font. No payment gateway is required — all enrollments are free.

---

## Features

### Student
- Register a new account (always assigned `role: "student"`)
- Log in and stay signed in across refreshes (`GET /api/auth/me` verification)
- Browse courses and filter with live search
- View complete course details and enroll for free
- Prevent duplicate enrollments (`409 Conflict` + MongoDB unique compound index)
- Responsive sidebar dashboard displaying enrolled courses and enrollment dates
- Secure logout

### Admin
- Log in using the seeded admin account (created via script, never via public signup)
- Responsive sidebar dashboard with course statistics
- Add, view, edit, and delete courses (`CourseFormModal` with live thumbnail preview and inline validation)
- Custom accessible delete confirmation dialog (`ConfirmDeleteModal`)
- Mobile stacked course cards and tablet/desktop table layout

### UI/UX & Accessibility
- Responsive across `360px`, `768px`, and `1280px` with zero horizontal scrolling
- Equal-height course cards with consistent thumbnails, duration, price, and action buttons
- Loading skeletons, empty states, and dismissible success/error alerts
- Field-level inline validation with `aria-invalid` / `aria-describedby`
- Show/hide password toggles, visible blue `:focus-visible` outlines, Skip-to-Content link, and `Escape`-to-close menus/modals

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`/client`)** | React 18, Vite, Tailwind CSS v3, React Router v6, Axios, Lucide React |
| **Backend (`/server`)** | Node.js, Express 4, MongoDB Atlas, Mongoose 8, JWT, bcrypt, CORS, dotenv |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Folder Structure

```text
LearnSmart/
├── .gitignore
├── render.yaml
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/db.js
│       ├── models/
│       │   ├── User.js
│       │   ├── Course.js
│       │   └── Enrollment.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorMiddleware.js
│       ├── validators/validators.js
│       ├── utils/
│       │   ├── AppError.js
│       │   └── asyncHandler.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── courseController.js
│       │   └── enrollmentController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── courseRoutes.js
│       │   └── enrollmentRoutes.js
│       └── scripts/seedAdmin.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vercel.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── ConfirmDeleteModal.jsx
        │   ├── CourseCard.jsx
        │   ├── CourseFormModal.jsx
        │   ├── DashboardLayout.jsx
        │   ├── ErrorAlert.jsx
        │   ├── Footer.jsx
        │   ├── Loader.jsx
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── Sidebar.jsx
        └── pages/
            ├── AdminDashboard.jsx
            ├── CourseDetails.jsx
            ├── Home.jsx
            ├── Login.jsx
            ├── NotFound.jsx
            ├── Register.jsx
            └── StudentDashboard.jsx
```

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new student account (forces `role: "student"`) |
| `POST` | `/api/auth/login` | Public | Authenticate student or admin and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Return current logged-in user profile |
| `GET` | `/api/courses` | Public | List all courses (supports `?search=` query) |
| `GET` | `/api/courses/:id` | Public | Fetch single course by MongoDB ID |
| `POST` | `/api/courses` | Admin only | Create a new course |
| `PUT` | `/api/courses/:id` | Admin only | Update an existing course |
| `DELETE` | `/api/courses/:id` | Admin only | Delete a course and its linked enrollments |
| `POST` | `/api/enrollments` | Student only | Enroll in a course (free, blocks duplicates) |
| `GET` | `/api/enrollments/my` | Student only | List logged-in student's enrollments |

---

## Security Highlights

- **Forced Student Registration:** `POST /api/auth/register` ignores any client-supplied `role` field and always saves `role: "student"`.
- **Seeded Admin Only:** Admin accounts are created exclusively by `server/src/scripts/seedAdmin.js` using `.env` credentials.
- **Password Protection:** Passwords are hashed with `bcrypt` (`genSalt(10)`), excluded from queries via `select: false`, and stripped in `toJSON` transforms.
- **Two-Layer Duplicate Enrollment Guard:** Controller checks for an existing enrollment (`409 Conflict`), and `Enrollment` enforces a unique compound index `{ student: 1, course: 1 }` to prevent race conditions.
- **Validation & Error Handling:** Pure JS input validators, safe regex escaping for search, and centralized Express error middleware (`CastError`, `ValidationError`, `11000`, JWT errors, malformed JSON).
- **CORS Allowlist:** Only origins listed in `CLIENT_URL` (comma-separated) are permitted in browsers.
- **Environment Hygiene:** `.env` files are excluded via `.gitignore`; `.env.example` templates are provided in both `/server` and `/client`.

---

## Local Setup

### Prerequisites
- Node.js `>= 18`
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (or local MongoDB URI)

### 1. Backend (`/server`)
```bash
cd server
npm install
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
```
Fill in `server/.env`:
- `PORT` (default `5000`)
- `MONGO_URI` (or `MONGODB_URI`)
- `JWT_SECRET` (long random string)
- `CLIENT_URL` (e.g. `http://localhost:5173,http://localhost:5174`)
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

Seed the admin account and 6 sample courses (idempotent — safe to re-run):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend (`/client`)
```bash
cd client
npm install
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
```
Confirm `VITE_API_URL` in `client/.env` matches your backend port (e.g. `http://localhost:5000/api`), then start Vite:
```bash
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

---

## Environment Variables

### `server/.env`
| Variable | Purpose |
| :--- | :--- |
| `PORT` | Express server port (`5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB Atlas connection string (`MONGODB_URI` also supported) |
| `JWT_SECRET` | Secret key used to sign/verify JWTs |
| `JWT_EXPIRES_IN` | Token expiration window (default `7d`) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `ADMIN_NAME` | Seeded admin display name |
| `ADMIN_EMAIL` | Seeded admin email address |
| `ADMIN_PASSWORD` | Seeded admin password (min 6 chars) |

### `client/.env`
| Variable | Purpose |
| :--- | :--- |
| `VITE_API_URL` | Backend API base URL ending with `/api` (no trailing slash) |

---

## Deployment Summary

1. **MongoDB Atlas:** Allow `0.0.0.0/0` in Network Access, confirm database user credentials, and run `npm run seed` once against Atlas.
2. **GitHub:** Push the repository after verifying `server/.env` and `client/.env` are ignored by `git status`.
3. **Render (Backend):** Deploy `server/` (`buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`) and configure all environment variables (`render.yaml` included).
4. **Vercel (Frontend):** Deploy `client/` (`Vite`, `npm run build`, output `dist`, SPA rewrite handled by `client/vercel.json`) with `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
5. **Update CORS:** Set `CLIENT_URL` on Render to your exact Vercel URL and redeploy.

---

## Future Industry-Standard Enhancements
- Move JWT auth to `HttpOnly`, `Secure`, `SameSite` cookies with refresh tokens
- Add `helmet`, login rate limiting, email verification, and password reset
- Add course lessons, video streaming, progress tracking, quizzes, and certificates
- Add server-side pagination, category filters, and Cloudinary/S3 thumbnail uploads
- Add Jest + Supertest integration tests and Playwright E2E tests in GitHub Actions CI
