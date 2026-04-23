# Deployment Guide - Pelawahak.lk

## 🌐 Frontend Deployment (Vercel)

### Prerequisites
- Vercel account (free at vercel.com)
- GitHub account with code pushed

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/pelawahak.git
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repo
   - Select `frontend` folder as root
   - Add environment variables:
     ```
     VITE_API_URL=https://your-backend-url/api
     ```
   - Click "Deploy"

3. **Custom Domain**
   - Add domain in Vercel settings
   - Update DNS records

---

## 🚀 Backend Deployment (Render)

### Prerequisites
- Render account (free at render.com)
- MongoDB Atlas account (cloud database)

### Steps

1. **Setup MongoDB Atlas**
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Create free cluster
   - Create database user
   - Get connection string
   - Whitelist IP: `0.0.0.0/0` (or specific)

2. **Deploy to Render**
   - Create new "Web Service"
   - Connect GitHub repository
   - Settings:
     ```
     Build Command: npm install
     Start Command: npm start
     ```
   - Add environment variables:
     ```
     NODE_ENV=production
     MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/pelawahak
     JWT_SECRET=your-secret-key
     STRIPE_SECRET_KEY=sk_live_xxx
     PAYHHERE_MERCHANT_ID=xxx
     FRONTEND_URL=https://your-frontend-url
     ```
   - Click "Create Web Service"

3. **Setup Cron Jobs** (if needed)
   - Remove expired features
   - Send notifications

---

## 💳 Payment Gateway Setup

### Stripe (International)

1. **Create Stripe Account**
   - Go to [stripe.com](https://stripe.com)
   - Sign up and verify

2. **Get API Keys**
   - Dashboard → API keys
   - Copy Publishable and Secret keys

3. **Environment Variables**
   ```
   STRIPE_PUBLIC_KEY=pk_live_xxx
   STRIPE_SECRET_KEY=sk_live_xxx
   ```

4. **Webhook Setup**
   - Endpoint: `https://your-backend/webhooks/stripe`
   - Events: `payment_intent.succeeded`

### PayHere (Sri Lanka)

1. **Create PayHere Account**
   - Go to [payhhere.lk](https://payhhere.lk)
   - Register as merchant

2. **Get Credentials**
   - Dashboard → Settings
   - Merchant ID and Secret

3. **Environment Variables**
   ```
   PAYHHERE_MERCHANT_ID=xxx
   PAYHHERE_MERCHANT_SECRET=xxx
   ```

---

## 📊 Database Optimization

### Indexes
```bash
# Improve query performance
db.users.createIndex({ email: 1 })
db.users.createIndex({ role: 1 })
db.vendorads.createIndex({ vendorId: 1 })
db.vendorads.createIndex({ category: 1 })
db.vendorads.createIndex({ location: 1 })
db.interests.createIndex({ senderId: 1 })
db.interests.createIndex({ receiverId: 1 })
db.partnerprofiles.createIndex({ userId: 1 })
```

### Backup
```bash
# Backup database
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/pelawahak"

# Restore database
mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net/pelawahak" ./dump
```

---

## 🔒 Security Checklist

- [ ] Enable HTTPS only
- [ ] Set JWT_SECRET to strong value
- [ ] Enable password hashing
- [ ] Setup email verification
- [ ] Enable rate limiting
- [ ] Setup CORS properly
- [ ] Use environment variables
- [ ] Enable HTTPS on all APIs
- [ ] Setup API authentication
- [ ] Monitor security logs
- [ ] Regular security audits

---

## 📈 Performance Optimization

### Frontend
```bash
# Build size analysis
npm run build -- --report

# Optimize images
- Use WebP format
- Lazy load images
- Use CDN for static assets
```

### Backend
```bash
# Add caching
- Redis for sessions
- Cache API responses
- Database query optimization

# Add compression
- gzip compression
- minify responses
```

---

## 🔍 Monitoring

### Tools
- **Sentry**: Error tracking
- **Datadog**: Performance monitoring
- **LogRocket**: User session replay
- **New Relic**: APM monitoring

### Setup
```bash
# Install Sentry
npm install @sentry/react @sentry/node

# Setup in code
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: "production",
});
```

---

## 🚨 Incident Response

1. **Check server status**
   - Render status page
   - Vercel status page
   - MongoDB Atlas status

2. **Review logs**
   - Backend logs
   - Frontend error logs
   - Database logs

3. **Scale if needed**
   - Increase server capacity
   - Enable auto-scaling
   - Migrate to larger instance

4. **Communicate**
   - Update status page
   - Notify users
   - Post incident report

---

## 📚 Additional Resources

- [Vercel Docs](https://vercel.com/docs)
- [Render Docs](https://render.com/docs)
- [MongoDB Atlas](https://docs.mongodb.com/atlas)
- [Stripe API](https://stripe.com/docs/api)
- [Node.js Best Practices](https://nodejs.org/en/docs/guides/)
- [React Best Practices](https://react.dev/learn)

---

**Deployment complete! 🎉**
