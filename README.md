# Pelawahak.lk - Sri Lankan Wedding Planning & Matchmaking Platform

A comprehensive, production-ready MERN stack application that combines a wedding services marketplace with a partner matching system.

## 🎯 Features

### 1. **Wedding Services Marketplace**
- Browse wedding services (photography, catering, venues, decorations, etc.)
- Vendor profiles with portfolios
- Booking request system
- Rating and review system
- Featured/promoted listings

### 2. **Partner Matching System**
- Create detailed partner profiles
- Advanced search with filters
- Send interest (❤️)
- Mutual interest notifications
- Auto-unlock on mutual match
- Contact visibility control

### 3. **Freemium System**
- **FREE**: Basic profile viewing, search, send interest
- **PREMIUM**: Full profile access, view photos, see contact numbers, monthly subscription

### 4. **Payment Integration**
- 🌍 **Stripe**: International credit cards
- 🇱🇰 **PayHere**: Sri Lankan local payments (LKR)
- Profile unlock payments
- Monthly subscriptions
- Ad boost payments

### 5. **Vendor Management**
- Free ad posting (limit: 3 ads)
- Premium unlimited ads
- Ad analytics and views
- Booking requests management
- Profile verification

### 6. **Admin Dashboard**
- User management
- Ad approval workflow
- Payment statistics
- Platform analytics
- Content moderation

---

## 📁 Project Structure

```
Pelawahak/
├── backend/                 # Node.js + Express
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── controllers/        # Business logic
│   ├── middleware/         # Auth & error handling
│   ├── config/            # Database config
│   ├── utils/             # Helper functions
│   ├── server.js          # Main server
│   ├── package.json
│   └── .env.example
│
└── frontend/               # React + Vite
    ├── src/
    │   ├── pages/         # Route pages
    │   ├── components/    # Reusable components
    │   ├── context/       # Zustand stores
    │   ├── utils/         # API calls, helpers
    │   ├── styles/        # Tailwind CSS
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── .env.example
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v16+
- MongoDB local or MongoDB Atlas
- npm or yarn

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables**
   ```
   MONGODB_URI=mongodb://localhost:27017/pelawahak
   JWT_SECRET=your-secret-key
   STRIPE_SECRET_KEY=sk_test_xxx
   PAYHHERE_MERCHANT_ID=xxx
   FRONTEND_URL=http://localhost:3000
   NODE_ENV=development
   PORT=5000
   ```

4. **Start server**
   ```bash
   npm run dev
   ```

Server runs on `http://localhost:5000`

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Start dev server**
   ```bash
   npm run dev
   ```

App runs on `http://localhost:3000`

---

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Partner Profiles
- `POST /api/partners/profile` - Create/update profile
- `GET /api/partners/my-profile` - Get my profile
- `GET /api/partners/view/:profileId` - View partner profile
- `GET /api/partners/search` - Search profiles
- `POST /api/partners/add-photo` - Add photos

### Interests
- `POST /api/interests/send` - Send interest
- `GET /api/interests/received` - Get received interests
- `GET /api/interests/sent` - Get sent interests  
- `POST /api/interests/:id/accept` - Accept interest
- `POST /api/interests/:id/reject` - Reject interest
- `GET /api/interests/matches` - Get mutual matches

### Wedding Services (Ads)
- `POST /api/ads/create` - Create ad (vendor)
- `GET /api/ads` - Get all ads (marketplace)
- `GET /api/ads/:adId` - Get single ad
- `GET /api/ads/my-ads` - Get my ads (vendor)
- `PUT /api/ads/:adId` - Update ad (vendor)
- `DELETE /api/ads/:adId` - Delete ad (vendor)
- `POST /api/ads/:adId/boost` - Boost ad (featured)
- `POST /api/ads/:adId/book` - Request booking

### Payments
- `POST /api/payments/unlock-profile` - Create unlock payment
- `POST /api/payments/subscribe` - Subscribe to premium
- `POST /api/payments/verify-stripe` - Verify Stripe payment
- `GET /api/payments/history` - Payment history

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId/deactivate` - Deactivate user
- `GET /api/admin/ads/pending` - Get pending ads
- `PUT /api/admin/ads/:adId/approve` - Approve ad
- `PUT /api/admin/ads/:adId/reject` - Reject ad
- `GET /api/admin/stats` - Platform statistics

---

## 🎨 Design System

### Wedding Theme Colors
- **Gold**: `#d4af37` - Primary
- **Soft Pink**: `#f5e6e0` - Accent
- **Dark**: `#2d3436` - Text
- **Light**: `#f8f9fa` - Background

### Typography
- **Headings**: Bold, 24-48px
- **Body**: Regular, 14-16px
- **Buttons**: Semibold, 14-16px

---

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcryptjs with salt rounds
- **Role-Based Access**: User, Vendor, Admin roles
- **CORS Protection**: Cross-origin requests control
- **Input Validation**: express-validator
- **Secure Payments**: PCI-compliant payment gateways

---

## 📊 Database Schema

### Users
```json
{
  "_id": ObjectId,
  "name": String,
  "email": String (unique),
  "password": String (hashed),
  "role": "user|vendor|admin",
  "isPremium": Boolean,
  "premiumExpiresAt": Date,
  "vendorAdsCount": Number,
  "createdAt": Timestamp
}
```

### PartnerProfiles
```json
{
  "_id": ObjectId,
  "userId": ObjectId (ref),
  "age": Number,
  "gender": String,
  "religion": String,
  "location": String,
  "education": String,
  "job": String,
  "photos": Array,
  "contactNumber": String,
  "preferences": Object,
  "profileCompletion": Number,
  "createdAt": Timestamp
}
```

### VendorAds
```json
{
  "_id": ObjectId,
  "vendorId": ObjectId (ref),
  "title": String,
  "description": String,
  "category": String,
  "basePriceFrom": Number,
  "basePriceTo": Number,
  "images": Array,
  "location": String,
  "isApproved": Boolean,
  "isFeatured": Boolean,
  "views": Number,
  "averageRating": Number,
  "bookingRequests": Array,
  "createdAt": Timestamp
}
```

---

## 🧪 Testing

```bash
# Backend tests (when added)
cd backend
npm run test

# Frontend tests (when added)
cd frontend
npm run test
```

---

## 📦 Build & Deployment

### Frontend Build
```bash
cd frontend
npm run build
# Output: dist/
```

### Deploy Frontend to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy Backend to Render/AWS
- Connect GitHub repo
- Set environment variables
- Deploy

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 📞 Support

For support, email info@pelawahak.lk or open an issue on GitHub.

---

## 🚀 Future Enhancements

- [ ] Real-time chat system (Socket.io)
- [ ] Video call consultations
- [ ] AI-powered matching algorithm
- [ ] Mobile app (React Native)
- [ ] WhatsApp integration
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Vendor verification system
- [ ] Price guarantee program
- [ ] Cancellation insurance

---

**Made with ❤️ for Sri Lankan weddings**

Pelawahak.lk © 2024. All rights reserved.
