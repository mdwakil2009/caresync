
# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

<p align="center">
  <strong>Connected Healthcare. Simplified Access.</strong>
  <br />
  Discover verified specialists, book consultations, and manage your healthcare journey in one place.
</p>

<p align="center">
  <a href="https://caresync-seven-neon.vercel.app">
    <strong>🌐 Live Website</strong>
  </a>
</p>

---

## 📌 Project Overview

CareSync is a full-stack, role-based healthcare platform designed to make specialist healthcare more accessible and convenient.

Patients can explore verified medical specialists, search by department, location, and consultation fee, check available appointment slots, and book online or in-person consultations.

The platform also provides an AI-powered Health Assistant for general health guidance and department recommendations.

Doctors (Operators) can manage their professional profiles and consultation schedules, while administrators can manage doctors, users, appointments, and platform analytics.

## 🌐 Live Website

**Live URL:** https://caresync-seven-neon.vercel.app

**Client Repository:** [Add Frontend GitHub URL]

**Server Repository:** [Add Backend GitHub URL]

---

## ✨ Key Features

### 👤 Patient / User

- Browse verified medical specialists.
- Search doctors by specialty and location.
- Filter doctors by consultation fees.
- Explore medical departments.
- View detailed doctor profiles.
- Check available appointment slots.
- Book online and in-person consultations.
- Complete secure appointment payments using Stripe.
- View and manage personal appointments.
- Update personal profile information.
- Access the AI Health Assistant.
- Receive general health guidance and department suggestions.

### 🩺 Doctor / Operator

- Register as a healthcare professional.
- Submit professional information for verification.
- Access a dedicated Operator Dashboard after approval.
- Create and manage consultation schedules.
- Set consultation dates, times, fees, and consultation modes.
- View upcoming appointments.
- Manage professional activities.
- Track appointment statistics and earnings.

### 🛡️ Administrator

- Access a dedicated Admin Dashboard.
- Review pending doctor applications.
- Approve or reject doctor verification requests.
- Manage doctors and user accounts.
- Suspend and reactivate accounts.
- Manage medical departments.
- Monitor platform appointments.
- Review payment transactions.
- View platform-wide analytics and revenue statistics.

### 🤖 AI Health Assistant

- Interactive AI-powered chat interface.
- Answer general healthcare-related questions.
- Provide initial health guidance.
- Suggest relevant medical departments.
- Help users discover appropriate specialists.
- Include medical safety disclaimers.

**Medical Disclaimer:** AI-generated responses are informational only and do not replace professional medical advice, diagnosis, or treatment.

---

## 📄 Main Pages

| Page | Description |
|---|---|
| Home | Platform introduction and specialist discovery |
| Find Specialists | Browse and search medical specialists |
| Departments | Explore medical specialties |
| About | Learn about CareSync |
| How It Works | Understand the booking process |
| AI Assistant | AI-powered health guidance |
| Contact | Contact and support information |
| Patient Dashboard | Manage appointments and profile |
| Operator Dashboard | Manage consultation schedules |
| Admin Dashboard | Manage the entire platform |

---

## 🛠️ Technology Stack

### Frontend

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Framer Motion
- Better Auth
- Sonner
- Stripe Integration

### Backend

- Node.js
- Express.js
- MongoDB
- Better Auth
- Stripe API
- JWT Authentication
- Google Gemini AI Integration

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- MongoDB access
- CareSync Backend API

### 1. Clone the Repository

```bash
git clone <YOUR_FRONTEND_REPOSITORY_URL>
```

### 2. Navigate to the Project Directory

```bash
cd caresync
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_URL=http://localhost:3000
```

**Environment Variables:**

| Variable | Description |
|---|---|
| NEXT_PUBLIC_API_URL | Backend API URL |
| BETTER_AUTH_URL | Better Auth application URL |

Add any additional variables required by your project configuration.

Never expose private API keys or database credentials in frontend code.

### 5. Start Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### 6. Build for Production

```bash
npm run build
```

### 7. Run Production Server

```bash
npm run start
```

---

## 🔐 Authentication & Authorization

CareSync uses Better Auth for authentication and role-based access control.

Supported account roles:

- **Admin:** Platform administration.
- **Operator:** Doctor and specialist management.
- **User:** Patient account and appointment management.

Protected dashboards and sensitive operations require appropriate authentication and authorization.

---

## 💳 Payment Integration

CareSync integrates Stripe for secure appointment payments.

Payment workflow:

1. Patient selects an available consultation slot.
2. Patient proceeds to appointment booking.
3. Backend creates a Stripe Checkout Session.
4. Patient completes payment through Stripe.
5. Backend verifies the payment.
6. Appointment and payment records are updated.

Stripe secret keys and webhook secrets are stored securely on the backend.

---

## 🤖 AI Integration

CareSync includes an AI Health Assistant powered by Google Gemini.

The AI Assistant helps users:

- Understand general health concerns.
- Receive initial health guidance.
- Identify potentially relevant medical departments.
- Discover available specialists.

All AI requests are processed through the backend API.

AI-generated guidance does not replace professional medical consultation.

---

## 🔒 Security

- Environment variables for sensitive configuration.
- Role-based access control.
- Protected backend API endpoints.
- Secure authentication.
- Server-side payment verification.
- Slot collision and double-booking prevention.
- CORS configuration.
- Secure handling of API credentials.

---

## 👨‍💻 Demo Credentials

### Admin Account

| Field | Credentials |
|---|---|
| Email | admin@caresync.com |
| Password | Admin@1234 |

### Doctor / Operator Account

| Field | Credentials |
|---|---|
| Email | [Add Doctor Email] |
| Password | [Add Doctor Password] |

### Patient Account

| Field | Credentials |
|---|---|
| Email | [Add Patient Email] |
| Password | [Add Patient Password] |

**Note:** Replace the Doctor and Patient placeholders with working demo account credentials before submitting the assignment.

---

## 🌍 Deployment

Frontend Deployment: **Vercel**

Live Website:

https://caresync-seven-neon.vercel.app

Deployment configuration:

1. Connect the frontend GitHub repository to Vercel.
2. Configure environment variables.
3. Set the deployed backend API URL.
4. Configure the backend CORS origin.
5. Deploy the application.
6. Test authentication, dashboards, appointments, and payment functionality.

---

## 🎯 Assignment Requirements

CareSync is developed according to the core requirements of Assignment-10_CAT_0001.

| Requirement | Implementation |
|---|---|
| Role-Based Authentication | Better Auth |
| MongoDB Integration | MongoDB |
| Doctor Search & Filtering | Backend API |
| Pagination | Server-side pagination |
| Appointment Booking | Appointment API |
| Slot Collision Prevention | Backend validation |
| JWT Middleware | Protected API routes |
| MongoDB Aggregation | Analytics API |
| Payment Integration | Stripe |
| AI Health Assistant | Gemini API |
| Responsive Design | Tailwind CSS |

---

## 📊 GitHub Commit Requirements

The assignment requires meaningful commits in both repositories.

| Repository | Minimum Commits |
|---|---:|
| Frontend Repository | 20 |
| Backend Repository | 12 |

Use meaningful commit messages that describe actual development changes.

---

## 🔮 Future Improvements

- Downloadable PDF consultation invoices.
- Saved specialist / wishlist functionality.
- Persistent dark and light theme preferences.
- Enhanced patient consultation history.

---

## ⚖️ Disclaimer

CareSync is an educational healthcare platform developed for Assignment-10_CAT_0001.

The platform and its AI Health Assistant are not substitutes for professional medical advice, diagnosis, or treatment.

---

<p align="center">
  <strong>CareSync — Better Care, Connected.</strong>
  <br />
  Making specialist healthcare more accessible through technology.
</p>
