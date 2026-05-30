# 🥒 Homemade Pickle Store — Complete Deployment Guide

## STEP 1: Local Setup
### MySQL
```bash
mysql -u root -p
source schema.sql
```
### Backend
```bash
cd pickle-store-backend
mvn spring-boot:run
```
### Frontend
```bash
cd pickle-store-frontend
npm install
REACT_APP_API_URL=http://localhost:8080/api npm start
```

## STEP 2: Deploy Backend → Render
1. Push to GitHub
2. render.com → New Web Service
3. Environment: Java, Build: `mvn clean package -DskipTests`
4. Start: `java -jar target/pickle-store-backend-1.0.0.jar`
5. Add env vars: DB_URL, JWT_SECRET, CLOUDINARY_*, RAZORPAY_*

## STEP 3: Deploy Frontend → Vercel
1. vercel.com → Import GitHub repo
2. Add env: REACT_APP_API_URL=https://your-backend.onrender.com/api
3. Deploy

## API Endpoints Summary
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/products
- POST /api/cart
- POST /api/orders
- POST /api/payment/verify
- GET  /api/admin/analytics
