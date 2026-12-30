
<div align="center">

# 🩺 CareSync

### Next-Gen Telehealth & Specialist Care Booking Platform

**Better Care. Connected Healthcare.**

A modern healthcare platform connecting patients with verified medical specialists through intelligent discovery, seamless appointment booking, secure payments, and AI-powered health assistance.

<br />

[![Live Website](https://img.shields.io/badge/Live%20Website-Visit%20CareSync-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://caresync-seven-neon.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)

</div>

---

## 📖 About the Project

**CareSync** is a full-stack, role-based telehealth and specialist care booking platform developed to simplify access to healthcare services.

Finding the right medical specialist, checking availability, and managing appointments can be challenging. CareSync brings these essential healthcare activities together in one digital ecosystem.

Patients can discover medical specialists, explore departments, compare consultation fees, check available appointment slots, and book online or in-person consultations.

The platform also integrates an AI-powered Health Assistant that provides initial health guidance and helps users identify potentially relevant medical departments.

With dedicated dashboards for Patients, Doctors (Operators), and Administrators, CareSync provides an organized healthcare management experience.

## 🌐 Live Application

| Resource | Link |
|:---|:---|
| **Live Website** | https://caresync-seven-neon.vercel.app |
| Frontend Repository | Add Client Repository URL |
| Backend Repository | Add Server Repository URL |

---

## ✨ Core Features

### 👨‍⚕️ Specialist Discovery

- Browse available medical specialists.
- Search specialists by name and relevant medical information.
- Filter doctors by department and consultation fee.
- Explore specialist profiles and professional information.
- View available consultation slots.
- Access specialist booking options.

### 📅 Appointment Management

- Book specialist consultations.
- Choose between online and in-person consultation modes.
- Select available dates and time slots.
- View appointment information.
- Track appointment status.
- Manage personal appointment records.
- Prevent conflicting appointment bookings through backend validation.

### 💳 Secure Payment Integration

- Stripe payment gateway integration.
- Secure checkout session creation.
- Backend payment verification.
- Appointment payment status management.
- Transaction record management.

### 🤖 AI Health Assistant

- Interactive AI-powered healthcare chat interface.
- Ask general health-related questions.
- Receive initial health guidance.
- Get suggestions for relevant medical departments.
- Discover appropriate specialists available on the platform.
- Healthcare safety disclaimers.

### 🛡️ Role-Based Authentication

CareSync supports three account roles:

| Role | Responsibilities |
|:---|:---|
| **Admin** | Platform administration and management |
| **Operator** | Doctor profile and consultation schedule management |
| **User** | Specialist discovery and appointment booking |

- Secure authentication using Better Auth.
- Role-based dashboard access.
- Protected application routes.
- Google authentication integration.
- User profile management.

---

## 📊 Dashboard Overview

### 01. Patient Dashboard

Designed to help patients manage their healthcare activities.

- View personal appointments.
- Track upcoming and completed consultations.
- Monitor appointment statuses.
- Review appointment information.
- Manage personal profile details.
- Access healthcare services.

### 02. Doctor / Operator Dashboard

Provides specialists with tools to manage their consultation activities.

- Manage professional profile information.
- Create consultation availability slots.
- Update and delete existing slots.
- Configure consultation dates and times.
- Set consultation fees.
- Choose online or in-person consultation modes.
- View patient appointment information.
- Monitor appointment statistics and earnings.

### 03. Admin Dashboard

Provides centralized platform management.

- Review pending doctor applications.
- Approve or reject doctor verification requests.
- Manage registered doctors.
- Manage platform users and account statuses.
- Manage medical departments.
- Monitor appointments.
- Review payment transactions.
- View platform revenue and user analytics.

---

## 🧠 Technical Implementation

CareSync addresses the four mandatory technical challenges specified in the assignment.

| Challenge | Implementation |
|:---|:---|
| MongoDB Aggregation Pipeline | Analytical endpoints using `$match`, `$group`, and `$project` |
| Slot Collision Prevention | Backend validation to prevent conflicting confirmed bookings |
| Role-Based Token Middleware | Authentication and authorization for protected API routes |
| Compound Filtering & Pagination | Multi-field filtering, sorting, `.skip()`, and `.limit()` |

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|:---|:---|
| Next.js | React framework and application routing |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| shadcn/ui | Reusable interface components |
| Framer Motion | UI animations |
| Lucide React | Interface icons |
| Better Auth | Authentication |
| Sonner | Toast notifications |

### Backend

| Technology | Purpose |
|:---|:---|
| Node.js | Server-side runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Better Auth | Authentication integration |
| JWT | Protected API authorization |
| Stripe | Payment processing |
| Google Gemini | AI integration |

### Deployment & Services

- Vercel — Frontend deployment.
- Render / Vercel — Backend deployment.
- MongoDB Atlas — Database hosting.
- Stripe — Payment gateway.
- Google AI Studio — AI integration.

---

## 📁 Frontend Installation Guide

Follow the steps below to run CareSync locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- Access to the CareSync backend API

### Step 01 — Clone the Repository

```bash
git clone <YOUR_FRONTEND_REPOSITORY_URL>
```

### Step 02 — Navigate to the Project

```bash
cd caresync
```

### Step 03 — Install Dependencies

```bash
npm install
```

### Step 04 — Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
```

| Variable | Description |
|:---|:---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `BETTER_AUTH_URL` | Better Auth application URL |

Configure any additional environment variables required by your local project setup.

**Security:** Never commit environment files containing credentials, API keys, database URLs, or private secrets.

### Step 05 — Run the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### Step 06 — Build for Production

```bash
npm run build
```

### Step 07 — Start Production Server

```bash
npm run start
```

---

## 🔌 Backend Integration

CareSync Frontend communicates with a separate Express.js backend through REST APIs.

The backend handles:

- Authentication and authorization.
- User and doctor management.
- Medical department information.
- Appointment and slot management.
- Payment processing and verification.
- Dashboard analytics.
- AI Health Assistant requests.

For complete backend configuration, refer to the server-side repository documentation.

---

## 🔐 Security & Environment Configuration

Security is an important part of the CareSync architecture.

- Sensitive configuration is managed through environment variables.
- Protected operations require appropriate authentication.
- Role-based authorization restricts access to private resources.
- Appointment booking is validated by the backend.
- Payment verification is handled server-side.
- Database credentials and private API keys are not exposed in frontend code.
- CORS is configured to allow the appropriate frontend origin.

---

## 🚀 Deployment

The CareSync frontend is deployed using **Vercel**.

**Production Website:**

https://caresync-seven-neon.vercel.app

### Deployment Configuration

1. Connect the frontend GitHub repository to Vercel.
2. Configure the required environment variables.
3. Set the production backend API URL.
4. Configure the backend CORS origin.
5. Deploy the application.
6. Verify authentication, protected routes, appointment booking, and payment functionality.

---

## 📋 Assignment Information

| Information | Details |
|:---|:---|
| Assignment ID | `Assignment-10_CAT_0001` |
| Project Name | CareSync |
| Project Type | Full-Stack Web Application |
| Frontend Framework | Next.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| Authentication | Better Auth |
| Payment Gateway | Stripe |
| AI Integration | Google Gemini |
| Frontend Hosting | Vercel |

### GitHub Commit Requirements

The assignment specifies the following minimum meaningful commits:

| Repository | Required Commits |
|:---|---:|
| Client-side Repository | 20+ |
| Server-side Repository | 12+ |

---

## ⚠️ Medical Disclaimer

CareSync and its AI Health Assistant are designed for informational and healthcare service management purposes.

AI-generated responses do not constitute medical diagnosis, professional medical advice, or treatment recommendations.

Patients should consult qualified healthcare professionals for medical decisions. In emergencies, seek immediate medical assistance.

---

<div align="center">

## 💙 CareSync

### Better Care. Connected Healthcare.

Making specialist healthcare more accessible through technology.

**Live Website:** [caresync-seven-neon.vercel.app](https://caresync-seven-neon.vercel.app)

Developed with care for Assignment-10_CAT_0001.

</div>
