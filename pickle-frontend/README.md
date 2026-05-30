# 🥒 Homemade Pickle Store — Frontend

React.js frontend for the Homemade Pickle Store ecommerce platform.

## Tech Stack
- React 18 + React Router v6
- Axios (API calls)
- React Hot Toast (notifications)
- Framer Motion (animations)
- CSS Modules (scoped styles)
- Razorpay (payments)

## Folder Structure
```
src/
├── components/
│   ├── layout/        Navbar, Footer
│   └── common/        ProductCard, WhatsAppFab
├── context/           AuthContext, CartContext
├── pages/             All page components
├── services/          api.js (all Axios calls)
└── index.css          Global styles + design tokens
```

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:8080/api" > .env
echo "REACT_APP_RAZORPAY_KEY_ID=rzp_test_xxxx" >> .env

# Start dev server
npm start
```

## Pages
| Route | Page | Auth |
|-------|------|------|
| `/` | Home | Public |
| `/products` | Products listing | Public |
| `/products/:id` | Product detail | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/cart` | Cart | 🔒 User |
| `/checkout` | Checkout | 🔒 User |
| `/order-success` | Success | 🔒 User |
| `/dashboard` | User dashboard | 🔒 User |
| `/admin` | Admin panel | 🔒 Admin |

## Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set env vars in Vercel dashboard:
# REACT_APP_API_URL = https://your-backend.onrender.com/api
# REACT_APP_RAZORPAY_KEY_ID = rzp_live_xxxx
```

## Default Test Accounts
- Admin: admin@pickleshop.com / Admin@123
- User: Register at /register

## Coupon Codes
- `PICKLE20` — 20% off
- `PICKLE10` — 10% off  
- `FIRST50`  — ₹50 off
