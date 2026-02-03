# Comic Book Reading Platform

A complete MERN stack web application for comic book reading with Admin and User portals, featuring JWT authentication, Razorpay payment integration, and Cloudinary file storage.

## 🚀 Features

### User Portal
- **Browse Comics** - View all available comics with filtering and search
- **Preview Pages** - Read first 2-3 pages of any comic for free
- **Rent Comics** - Pay ₹100 to access individual comics for 30 days
- **Subscribe** - Pay ₹499/month for unlimited access to all comics
- **Secure Payments** - Razorpay integration for safe transactions

### Admin Portal
- **Dashboard** - View statistics (users, comics, revenue)
- **Comic Management** - Create, update, delete comics
- **Upload Pages** - Upload comic pages to Cloudinary
- **User Management** - View all registered users
- **Purchase Tracking** - Monitor rentals and subscriptions

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Payments**: Razorpay
- **File Storage**: Cloudinary
- **Styling**: Custom CSS with modern design

## 📁 Project Structure

```
comic-platform/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── comicController.js
│   │   └── paymentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── admin.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Comic.js
│   │   └── Purchase.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── comics.js
│   │   └── payment.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── user/
    │   │   └── admin/
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## ⚙️ Setup Instructions

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (or local MongoDB)
- Razorpay account (test mode)
- Cloudinary account

### 1. Clone and Setup

```bash
cd comic-platform
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/comic-platform

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your-secret-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs on: http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on: http://localhost:5173

## 🔐 Creating Admin User

Create an admin user by running this in MongoDB shell or using MongoDB Compass:

```javascript
db.users.insertOne({
  name: "Admin User",
  email: "admin@example.com",
  password: "$2a$10$xxxxxxxxxxx", // Use bcrypt to hash password
  role: "admin",
  createdAt: new Date()
})
```

Or use the register endpoint and then update role to "admin" manually.

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Comics (Public)
- `GET /api/comics` - List all comics
- `GET /api/comics/:id` - Get comic details
- `GET /api/comics/:id/read` - Read comic pages

### Payments
- `POST /api/payment/rent/:comicId` - Create rent order
- `POST /api/payment/subscribe` - Create subscription order
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/check-access/:comicId` - Check access
- `GET /api/payment/history` - Payment history

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/purchases` - List purchases
- `POST /api/admin/comics` - Create comic
- `PUT /api/admin/comics/:id` - Update comic
- `DELETE /api/admin/comics/:id` - Delete comic
- `POST /api/admin/comics/:id/pages` - Upload pages

## 💳 Payment Flow

1. User clicks "Rent" or "Subscribe"
2. Frontend requests order creation from backend
3. Backend creates Razorpay order
4. Razorpay checkout opens
5. User completes payment
6. Frontend sends payment details to verify endpoint
7. Backend verifies signature and creates Purchase record
8. User gains access to comic(s)

## 🎨 Access Control Logic

- **Non-paying users**: Can read only preview pages (2-3 pages)
- **Rented comic**: User can read full comic for 30 days
- **Subscription**: User can read ALL comics for 30 days

## 📱 Routes

### User Portal
- `/` - Home page
- `/login` - User login
- `/register` - User registration
- `/comics` - Browse comics
- `/comics/:id` - Comic details
- `/comics/:id/read` - Comic reader
- `/profile` - User profile
- `/payments` - Payment history

### Admin Portal (Hidden)
- `/admin/login` - Admin login
- `/admin/dashboard` - Dashboard
- `/admin/comics` - Comic management
- `/admin/comics/new` - Add new comic
- `/admin/users` - User management
- `/admin/purchases` - Purchase management

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Admin-only route protection
- Razorpay signature verification
- CORS configuration
- Input validation

## 📄 License

MIT License
