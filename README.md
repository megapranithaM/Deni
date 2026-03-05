# 💎 Lumière Jewels — Luxury Jewellery Showroom

A premium, full-stack jewellery showroom application with an advanced admin dashboard for product and media management.

## 🚀 Quick Start Guide

Follow these steps to get the project running on your local machine.

### 1. Prerequisites
- **Node.js**: (v16.0 or higher recommended)
- **MongoDB**: (Local or Atlas instance)

### 2. Backend Setup
Navigate to the `server` directory and install dependencies:
```bash
cd server
npm install
```

Set up your environment variables by creating a `.env` file in the `server` folder:
```bash
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=admin@123
```

### 3. Database Seeding (First Time Only)
To populate the database with initial products, categories, and the admin user:
```bash
cd server
node utils/seed.js
```

### 4. Run the Project

#### Run the Server (Backend)
```bash
cd server
npm run dev
```
The server will be available at: `http://localhost:5000`

#### Run the Client (Frontend)
Open a new terminal, navigate to the `client` directory:
```bash
cd client
npm install
npm run dev
```
The frontend will be available at: `http://localhost:5173`

---

## 🔐 Admin Credentials

To manage products and homepage media, log in as an administrator:
- **URL**: [http://localhost:5173/login](http://localhost:5173/login)
- **Email**: `admin@gmail.com`
- **Password**: `admin@123`

---

## ✨ Features
- **Dynamic Homepage**: High-performance hero section with admin-managed video/image background.
- **Product Gallery**: Category filtering, sorting by price/rating, and detailed product views.
- **Admin Dashboard**:
  - **Product Management**: Full CRUD operations with multiple image support.
  - **Home Media Manager**: Direct video and image uploads for the hero section.
  - **Review Moderation**: Approve or delete customer feedback.
- **Live Metal Rates**: Real-time gold and silver pricing fetched via API.
- **Wishlist & Auth**: Persistent user accounts and product saving.

## 🛠️ Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Axios.
- **Backend**: Node.js, Express, MongoDB, Multer (Local Storage).
