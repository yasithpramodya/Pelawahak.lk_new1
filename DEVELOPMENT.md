# Development Guide - Pelawahak.lk

## 🏗️ Architecture Overview

### MERN Stack
- **MongoDB**: NoSQL database
- **Express.js**: Backend framework
- **React**: Frontend library
- **Node.js**: JavaScript runtime

### Technology Stack
- **Backend**: Express, Mongoose, JWT, Stripe, PayHere
- **Frontend**: React, React Router, Zustand, Axios, Tailwind CSS
- **Tools**: Vite, Nodemon, ESLint (optional)

---

## 📡 Backend Architecture

### Folder Structure
```
backend/
├── models/          # MongoDB schemas
├── routes/          # API endpoints
├── controllers/     # Business logic
├── middleware/      # Auth, errors
├── config/         # Database
├── utils/          # Helper functions
└── server.js       # Entry point
```

### Adding a New Feature

1. **Create Model** (`models/Feature.js`)
   ```javascript
   import mongoose from 'mongoose';

   const FeatureSchema = new mongoose.Schema({
     name: String,
     description: String,
   }, { timestamps: true });

   export default mongoose.model('Feature', FeatureSchema);
   ```

2. **Create Controller** (`controllers/featureController.js`)
   ```javascript
   import Feature from '../models/Feature.js';

   export const createFeature = async (req, res) => {
     try {
       const feature = new Feature(req.body);
       await feature.save();
       res.status(201).json({ success: true, data: feature });
     } catch (error) {
       res.status(500).json({ success: false, message: error.message });
     }
   };
   ```

3. **Create Routes** (`routes/featureRoutes.js`)
   ```javascript
   import express from 'express';
   import { createFeature } from '../controllers/featureController.js';
   import { protect } from '../middleware/auth.js';

   const router = express.Router();
   router.post('/create', protect, createFeature);

   export default router;
   ```

4. **Register Routes** (`server.js`)
   ```javascript
   import featureRoutes from './routes/featureRoutes.js';
   app.use('/api/features', featureRoutes);
   ```

### Middleware Usage

```javascript
// Public route
app.get('/api/public', handler);

// Protected route
app.get('/api/protected', protect, handler);

// Admin only
app.get('/api/admin', protect, authorize('admin'), handler);
```

---

## 🎨 Frontend Architecture

### Folder Structure
```
frontend/src/
├── pages/          # Route pages
├── components/     # Reusable components
├── context/        # Zustand stores
├── utils/          # API, helpers
├── styles/         # CSS/Tailwind
└── App.jsx         # Main app
```

### State Management (Zustand)

```javascript
import { create } from 'zustand';

const useStore = create((set) => ({
  data: null,
  setData: (data) => set({ data }),
  fetchData: async () => {
    const response = await api.get('/data');
    set({ data: response.data });
  },
}));

// Usage in component
function Component() {
  const { data, fetchData } = useStore();
  
  useEffect(() => {
    fetchData();
  }, []);
  
  return <div>{data}</div>;
}
```

### Creating a New Page

1. **Create Page Component** (`pages/MyPage.jsx`)
   ```javascript
   import React, { useState, useEffect } from 'react';
   import useAuthStore from '../context/authStore';

   export default function MyPage() {
     const { user } = useAuthStore();

     return (
       <div className="max-w-7xl mx-auto px-4 py-12">
         <h1 className="heading-large">Page Title</h1>
         {/* Content */}
       </div>
     );
   }
   ```

2. **Add Route** (`App.jsx`)
   ```javascript
   <Route path="/my-page" element={<MyPage />} />
   ```

### Creating a Component

```javascript
import React from 'react';

// Props are passed as parameters
export default function MyComponent({ title, onAction }) {
  return (
    <div className="card p-4">
      <h3 className="font-semibold">{title}</h3>
      <button onClick={onAction} className="btn-primary mt-2">
        Action
      </button>
    </div>
  );
}
```

### API Integration Pattern

```javascript
import api from '../utils/api';
import useAuthStore from '../context/authStore';

function MyComponent() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/endpoint');
        setData(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return <div>{/* Render data */}</div>;
}
```

---

## 🔐 Authentication Flow

### Register/Login
1. User submits form
2. Frontend validates input
3. API creates user and returns JWT
4. Token stored in localStorage
5. Axios interceptor adds token to requests

### Protected Routes
1. Frontend checks if token exists
2. If no token, redirect to login
3. Backend verifies token on protected routes
4. If invalid, returns 401

### Logout
1. Clear localStorage
2. Clear user state
3. Redirect to home

---

## 💾 Database Operations

### Querying
```javascript
// Find one
const user = await User.findById(id);

// Find with filter
const users = await User.find({ role: 'vendor' });

// Find and update
const updated = await User.findByIdAndUpdate(
  id,
  { isPremium: true },
  { new: true }
);

// Find and delete
await User.findByIdAndDelete(id);

// Aggregate
const stats = await User.aggregate([
  { $match: { role: 'vendor' } },
  { $group: { _id: null, count: { $sum: 1 } } },
]);
```

### Creating Indexes
```javascript
// In model
FeatureSchema.index({ vendorId: 1 });
FeatureSchema.index({ category: 1, location: 1 });

// Unique constraint
FeatureSchema.index({ email: 1 }, { unique: true });
```

---

## 🧪 Testing Guidelines

### Backend Testing (with Jest/Mocha)
```javascript
describe('User Controller', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John',
        email: 'john@test.com',
        password: 'password123',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });
});
```

### Frontend Testing (with Vitest/React Testing Library)
```javascript
import { render, screen } from '@testing-library/react';
import MyComponent from './MyComponent';

test('renders component', () => {
  render(<MyComponent title="Test" />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});
```

---

## 🎯 Best Practices

### Backend
- ✅ Use async/await
- ✅ Validate input with express-validator
- ✅ Use meaningful variable names
- ✅ Add error handling
- ✅ Use consistent status codes
- ✅ Document with comments
- ❌ Avoid nested callbacks
- ❌ Don't expose sensitive data
- ❌ Don't use global variables

### Frontend
- ✅ Use functional components
- ✅ Lift state when needed
- ✅ Use custom hooks
- ✅ Memoize expensive computations
- ✅ Lazy load components
- ✅ Use semantic HTML
- ❌ Avoid inline styles
- ❌ Don't manipulate DOM directly
- ❌ Don't pass too many props

---

## 🐛 Debugging Tips

### Backend
```javascript
// Console logging
console.log('Value:', value);
console.error('Error:', error);

// Middleware debugging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// MongoDB query logging
mongoose.set('debug', true);
```

### Frontend
```javascript
// React DevTools browser extension
// React Query DevTools
// Axios interceptor debugging
api.interceptors.response.use(
  response => {
    console.log('Response:', response);
    return response;
  },
  error => {
    console.error('Error:', error);
  }
);
```

---

## 📚 Common Patterns

### Error Handling
```javascript
// Consistent error response
{
  success: false,
  message: 'Error description',
  errors: [] // Optional field details
}
```

### Pagination
```javascript
const page = req.query.page || 1;
const limit = req.query.limit || 10;
const skip = (page - 1) * limit;

const data = await Model.find().skip(skip).limit(limit);
const total = await Model.countDocuments();

res.json({
  data,
  pagination: {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
  },
});
```

### File Upload
```javascript
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('file'), (req, res) => {
  console.log(req.file); // { filename, path, mimetype, size }
});
```

---

## 🚀 Performance Tips

### Backend
- Use database indexes
- Implement caching (Redis)
- Use pagination for large datasets
- Optimize queries (select specific fields)
- Use compression middleware

### Frontend
- Code splitting with lazy loading
- Image optimization
- Memoization (useMemo, useCallback)
- Virtual lists for large datasets
- Service workers for PWA

---

## 📖 Learning Resources

- [Express.js Guide](https://expressjs.com/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [React Docs](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [MDN Web Docs](https://developer.mozilla.org/)

---

**Happy developing! 🚀**
