# 🎬 Movie App

A premium, full-stack Movie Management application built with **Next.js 16**, **Redux**, **TypeORM**, and **Swagger**. Designed with modern aesthetics and a robust security architecture.

---

## 🚀 Key Features

-   **Secure Authentication**: JWT-based auth with access/refresh token rotation.
-   **Multi-Device Support**: Securely log in from multiple devices with independent sessions.
-   **Movie Management**: Full CRUD operations with high-quality image uploads (Cloudinary).
-   **Intelligent Date Selection**: Custom DatePicker with automatic UTC/Local timezone synchronization.
-   **Interactive API Docs**: Fully documented REST API via Swagger UI.
-   **Internationalization**: Multi-language support using `next-intl`.
-   **Premium UI**: Responsive design built with Tailwind CSS and custom grid layouts.

---

## 🛠 Tech Stack

| Component | Technology |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, Redux Toolkit, Tailwind CSS |
| **Backend** | Next.js Server Actions & API Routes (REST) |
| **Database** | PostgreSQL, TypeORM |
| **Storage** | Cloudinary (Image Hosting) |
| **Documentation** | Swagger (OpenAPI 3.0), JSDoc |
| **Auth** | JWT (jsonwebtoken), Bcrypt.js |

---

## 🔐 Authentication System

The application implements a state-of-the-art **Token Rotation** mechanism, providing both security and a seamless experience across multiple devices.

### Multi-Device Support
-   Each device/session receives a unique `refreshToken`.
-   When a token is used to refresh an `accessToken`, it is rotated (revoked and replaced).
-   Users can remain logged in on multiple devices simultaneously without session interference.
-   Security: If a refresh token is reused, the entire session chain can be flagged or revoked.

---

## 📅 UTC & Timezone Synchronization

The app ensures consistent date handling regardless of user location:
1.  **Selection**: Users select a year/date in their **Local Timezone** using the custom `DatePicker`.
2.  **Transmission**: Data is converted to **UTC ISO strings** before being sent to the server.
3.  **Storage**: PostgreSQL stores dates as `timestamptz` (Timezone-aware timestamps) in UTC.
4.  **Display**: Dates are retrieved in UTC and converted back to the **Local Timezone** on the client for "pixel-perfect" accuracy.

---

## 🏁 Getting Started

### 1. Prerequisites
-   Node.js (v18+)
-   PostgreSQL Database
-   Cloudinary Account

### 2. Environment Variables
Create a `.env` file in the root and fill in the following:
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/mydb

# JWT
JWT_ACCESS_SECRET=your_access_secret
JWT_SECRET=your_refresh_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

### 3. Installation & Run
```bash
# Install dependencies
npm install

# Setup Database (Migrations & Seed)
npm run db:setup

# Run development server
npm run dev
```

---

## 🗺 API Reference

Interactive dynamic documentation is available locally:
-   **Swagger UI**: [http://localhost:3000/api-doc](http://localhost:3000/api-doc)
-   **OpenAPI Spec**: [http://localhost:3000/api/swagger](http://localhost:3000/api/swagger)

### Available Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new account |
| `POST` | `/api/auth/signin` | Authenticate and get session |
| `GET` | `/api/movies` | List all user movies |
| `POST` | `/api/movies` | Create a new movie with image |
| `GET` | `/api/movies/{id}` | Get movie details |
| `PUT` | `/api/movies/{id}` | Update movie and/or image |
| `DELETE` | `/api/movies/{id}` | Remove movie |

---

## 📂 Project Structure

```text
src/
├── app/               # Next.js App Router (Pages, API, Layouts)
│   ├── [locale]/      # Localized routes
│   └── api/           # REST Endpoints
├── components/        # Reusable UI Components (DatePicker, Input, etc.)
├── entities/          # TypeORM Database Entities
├── lib/               # Shared logic (Auth, Database, Cloudinary, Swagger)
├── providers/         # Global Context Providers (Redux, Auth, Intl)
├── store/             # Redux Toolkit Slices & Store Configuration
└── types/             # TypeScript Definitions
```

---

## 📜 License
This project is private and intended for demonstration purposes.
