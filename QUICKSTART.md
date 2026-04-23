# Quick Start Guide - Pelawahak.lk

## 🚀 5-Minute Setup

### Step 1: Start MongoDB
```bash
# Local MongoDB
mongosh

# OR use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env
```

### Step 2: Setup Backend
```bash
cd backend
npm install
cp .env.example .env

# Edit .env and add:
# - MONGODB_URI
# - JWT_SECRET (generate random string)
# - Stripe/PayHere keys (optional for testing)

npm run dev
# Runs on http://localhost:5000
```

### Step 3: Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env

npm run dev
# Runs on http://localhost:3000
```

## 🧪 Test the App

### 1. Register User
- Go to `http://localhost:3000/signup`
- Register as "User"

### 2. Create Partner Profile
- Go to Dashboard
- Complete your profile
- Add photos

### 3. Register Vendor
- Go to `http://localhost:3000/signup`
- Register as "Vendor"
- Go to Vendor Dashboard
- Create wedding service ad

### 4. Browse Services
- Go to Services page
- See listings
- Click to view details
- Send booking request

### 5. Test Matching
- Create 2 user accounts
- Create partner profiles
- Search for each other
- Send interests
- Test mutual match

## 📝 Default Admin

Create an admin account via signup, then manually update in MongoDB:
```bash
db.users.updateOne(
  { email: "admin@pelawahak.lk" },
  { $set: { role: "admin" } }
)
```

## 🛠️ Useful Commands

### Backend
```bash
npm run dev      # Start dev server
npm start        # Start production server
```

### Frontend
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 📱 API Testing

Use Postman or VS Code REST Client:

```http
### Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}

### Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

## ❌ Troubleshooting

### "Cannot connect to MongoDB"
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Use MongoDB Atlas if local fails

### "CORS Error"
- Backend CORS is enabled for localhost:3000
- Check backend/server.js for CORS config

### "JWT Secret Error"
- Set JWT_SECRET in backend/.env
- Restart backend server

### "Port Already in Use"
- Change PORT in .env
- Or kill process: `lsof -i :5000`

## 📚 Next Steps

1. **Implement Real Features**
   - Complete partner search filters
   - Add image upload (Cloudinary)
   - Real payment processing

2. **Add Real-time Features**
   - Socket.io for chat
   - Notifications system
   - Live status updates

3. **Security Hardening**
   - Rate limiting
   - Email verification
   - Two-factor auth

4. **Performance**
   - Database indexing
   - Caching (Redis)
   - CDN for images

5. **Mobile App**
   - React Native setup
   - PWA version
   - Native push notifications

---

**Happy coding! 🎉**
