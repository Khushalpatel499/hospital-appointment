# DentalConnect India

A platform connecting dentists and dental lab technicians in India.

## Overview

DentalConnect streamlines the workflow between dentists and dental lab technicians for ordering and managing dental prosthetics (crowns, veneers, mouthguards, etc.) with GST-compliant invoicing.

## Features

- Dentist & Lab Technician registration and login (separate roles)
- JWT Authentication (protected routes)
- Password hashing (bcrypt)
- Patient management (name, age, phone, email, gender)
- Order management (create, accept/reject, track production)
- Image upload for dental impressions
- Real-time notifications (Socket.io)
- Dashboard with analytics & charts
- GST-compliant PDF invoice generation (₹ INR)
- Production status tracking (Pending → In Progress → Completed)
- Password reset via secret code

## Tech Stack

- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Frontend:** React.js
- **Database:** MongoDB Atlas (free tier)
- **Real-time:** Socket.io
- **Auth:** JWT + bcrypt

## Installation

### Prerequisites

- Node.js (v16+)
- npm
- MongoDB Atlas account (free) — https://www.mongodb.com/atlas

### Database Setup (MongoDB Atlas - FREE)

1. Go to https://www.mongodb.com/atlas
2. Create a free account → Create a free cluster (M0 - Free Forever)
3. Create a database user (username + password)
4. Whitelist your IP (or allow 0.0.0.0/0 for all)
5. Click "Connect" → "Connect your application"
6. Copy the connection string
7. Paste it in `backend/.env` as `MONGODB_URI`

### Backend Setup

```bash
cd backend
npm install
# Edit .env with your MongoDB Atlas URI
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Free Deployment Options

| Service | What to deploy | Free tier |
|---------|---------------|-----------|
| **Render.com** | Backend | 750 hrs/month free |
| **Vercel** | Frontend | Unlimited for personal |
| **MongoDB Atlas** | Database | 512MB free forever |

### Deploy Backend to Render (free)
1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo → Select `backend` folder
4. Build command: `npm install`
5. Start command: `node index.js`
6. Add environment variables from `.env`

### Deploy Frontend to Vercel (free)
1. Go to https://vercel.com → Import project
2. Select `frontend` folder
3. It auto-detects React and deploys

## Environment Variables

```
PORT=3001
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/dental_lab_db
JWT_SECRET=your_secret_key_here
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/register/dentist | ❌ | Dentist registration |
| POST | /api/register/lab | ❌ | Lab tech registration |
| POST | /api/login | ❌ | Dentist login |
| POST | /api/login-lab | ❌ | Lab technician login |
| POST | /api/reset-password | ❌ | Dentist password reset |
| POST | /api/reset-password-lab | ❌ | Lab tech password reset |
| GET | /api/patients | ✅ | Get all patients |
| POST | /api/patients | ✅ | Add patient |
| PUT | /api/patients/:id | ✅ | Update patient |
| DELETE | /api/patients/:id | ✅ | Delete patient |
| GET | /api/orders/:dentistId | ✅ | Get orders by dentist |
| POST | /api/orders | ✅ | Create new order (multipart) |
| PUT | /api/orders/:id/status | ✅ | Accept/Reject order |
| GET | /api/orders/status/pending | ✅ | Get pending orders |
| GET | /api/orders/status/accepted | ✅ | Get accepted orders |
| PUT | /api/orders/:id/production | ✅ | Update production status |
| GET | /api/dashboard/dentist/:id | ✅ | Dentist analytics |
| GET | /api/dashboard/lab | ✅ | Lab analytics |
| GET | /api/invoices | ✅ | Get invoices by date |
| POST | /api/generate-pdf | ✅ | Generate PDF invoice |

## Default Flow

1. Register as Dentist or Lab Technician at `/register`
2. Login at `/`
3. Dentist: Add patients → Create orders → View invoices
4. Lab Tech: Accept/reject orders → Track production
