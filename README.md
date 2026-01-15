# 🎬 Movie App

A premium, full-stack Movie Management application built with **Next.js 16**, **Redux**, **TypeORM**, and **Swagger**. Designed with modern aesthetics, robust security architecture, and automated Blue-Green deployment.

---

## 🚀 Key Features

-   **Secure Authentication (Safe Auth)**: Implements Next.js 16 "Safe Auth" pattern using Route Handlers for explicit cookie persistence.
-   **Email availability Check**: Real-time debounced check during signup to verify if an email is already registered.
-   **Robust Validation**: High-accuracy email validation using regex across all authentication forms.
-   **Multi-Device Support**: JWT-based auth with access/refresh token rotation, allowing independent sessions per device.
-   **Movie Management**: Full CRUD operations with high-quality image uploads powered by Cloudinary.
-   **Interactive API Docs**: Fully documented REST API via Swagger UI (`/api-doc`).
-   **Internationalization**: Full multi-language support (English/Spanish) using `next-intl`.

---

## 🛠 Tech Stack

| Component | Technology |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, Redux Toolkit, Tailwind CSS |
| **Backend** | Route Handlers (API) & Server Actions |
| **Database** | PostgreSQL, TypeORM (Migrations enabled) |
| **Proxy** | Custom Middleware for Header/Cookie preservation |
| **Storage** | Cloudinary (Image Hosting) |
| **Auth** | JWT, HttpOnly Cookies (Dynamic Security) |

---

## 🔐 Advanced Security Patterns

### Next.js 16 Safe Auth Pattern
To prevent authentication cookies from being dropped during redirections (a known behavior in Next.js 16), this application uses **API Route Handlers** to commit cookies. By using `NextResponse` to explicitly set `Set-Cookie` headers before the client performs a `router.push()`, we ensure session stability.

### Dynamic Cookie Security
The application automatically detects the production environment's protocol. Cookies are marked as `Secure` only if served over HTTPS, ensuring connectivity remains stable on HTTP-only deployments (like initial EC2 setups) while remaining locked-down on SSL-enabled production environments.

---

## 🚢 Deployment Strategy (AWS EC2)

The application is architected for **Blue-Green Deployment** on AWS EC2 to ensure zero downtime.

### 1. Initial AWS Setup
1.  **Launch Instance**: Create an EC2 instance (Ubuntu 22.04+ recommended) on AWS.
2.  **Elastic IP**: Assign an Elastic IP to your instance to ensure a persistent public address.
3.  **Security Group**: 
    -   Allow **SSH (Port 22)** from your IP.
    -   Allow **HTTP (Port 80)** and **HTTPS (Port 443)** from anywhere.

### 2. Instance Provisioning
Connect to your instance via SSH:
```bash
ssh -i your-key.pem ubuntu@your-elastic-ip
```
Copy and run the setup script:
```bash
# Upload and run the setup script
chmod +x scripts/setup.sh
./setup.sh
```
This script handles the installation of Node.js, PM2, Nginx (pre-configured for Blue-Green), Swap space, and security hardening (UFW, Fail2Ban).

### 3. Automated CI/CD (GitHub Actions)
The project includes a fully automated pipeline in `.github/workflows/deploy.yml`.

**Required GitHub Secrets:**
-   `EC2_HOST`: Your Elastic IP.
-   `EC2_USERNAME`: Usually `ubuntu`.
-   `EC2_SSH_PRIVATE_KEY`: Content of your `.pem` file.
-   `EC2_APP_PATH`: Target directory (e.g., `/home/ubuntu/nextjs-app`).
-   `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database credentials.
-   `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`: Security keys.
-   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Media storage.

### 4. Deployment Flow
-   Each push to `main` triggers the workflow.
-   **Migrations**: Database migrations run automatically during the build step.
-   **Build**: Next.js app is built in `standalone` mode and packaged into a tarball.
-   **Switch**: The `deploy.sh` script on the server performs an atomic switch between Blue and Green environments using Nginx symlinks and PM2.

---

## 🏁 Development

### Prerequisites
-   Node.js (v20+)
-   PostgreSQL
-   Cloudinary Account

### Local Setup
```bash
npm install
npm run db:setup
npm run dev
```

---

## 📜 License
This project is private and intended for demonstration purposes.
