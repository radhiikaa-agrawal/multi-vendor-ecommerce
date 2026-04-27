# Multi-Vendor E-Commerce Platform

A full-stack Multi-Vendor E-Commerce Web Application built with React.js, Node.js, Express.js, MongoDB, REST APIs, and JWT Authentication.

## 🚀 Features

### Customer Features
- Browse products with search, filter by category, price, and rating
- Shopping cart with quantity management
- Coupon code system
- Secure checkout with Stripe payment or Cash on Delivery
- Order tracking with status timeline
- Product reviews and ratings
- Wishlist management
- Profile & address management

### Vendor Features
- Vendor registration & admin approval flow
- Vendor dashboard with revenue charts (Recharts)
- Product CRUD with image upload (Cloudinary)
- Order management and status updates
- Earnings analytics

### Admin Features
- Platform dashboard with analytics
- User management (ban/activate)
- Vendor approval/rejection system
- Full order management
- Analytics charts

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Zustand, React Router, Recharts, Axios
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Auth**: JWT (Access + Refresh tokens in httpOnly cookies)
- **Payments**: Stripe
- **File Upload**: Cloudinary

## 📂 Project Structure
```
multi-vendor-ecommerce/
├── backend/          # Express.js API
│   ├── config/       # DB, Cloudinary
│   ├── controllers/  # Business logic
│   ├── middleware/   # Auth & role guards
│   ├── models/       # Mongoose schemas
│   ├── routes/       # REST API routes
│   └── server.js
└── frontend/         # React.js app
    └── src/
        ├── api/      # Axios instance
        ├── components/  # Navbar, Footer, ProductCard
        ├── pages/    # Customer, Vendor, Admin, Auth pages
        └── store/    # Zustand state (auth, cart)
```

## ⚙️ Setup

### 1. Configure Backend Environment
Edit `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/multivendor
ACCESS_TOKEN_SECRET=your_secret_key
REFRESH_TOKEN_SECRET=your_refresh_key
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
STRIPE_SECRET_KEY=...
CLIENT_URL=http://localhost:5173
```

### 2. Configure Frontend Environment
Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=your_stripe_pub_key
```

### 3. Install Dependencies
```bash
# Backend
cd backend && npm install

# Frontend  
cd frontend && npm install
```

### 4. Run Development Servers
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

## 🌐 API Endpoints

| Route | Description |
|-------|-------------|
| `POST /api/auth/signup` | Register user |
| `POST /api/auth/login` | Login |
| `GET /api/products` | List products |
| `POST /api/vendors/register` | Register as vendor |
| `GET /api/vendors/dashboard` | Vendor stats |
| `POST /api/orders` | Create order |
| `GET /api/admin/dashboard` | Admin analytics |
