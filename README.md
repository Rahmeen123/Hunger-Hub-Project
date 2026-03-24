# Hunger Hub (Demo)

A simple demo scaffold for **Hunger Hub**: a food ordering and table reservation platform.

## 🧩 Tech Stack
- **Frontend:** Plain HTML/CSS/JavaScript
- **Backend:** Node.js + Express
- **Payments:** PayPal (sandbox via @paypal/checkout-server-sdk)

## 🚀 Setup
1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Set your PayPal sandbox credentials in `.env`:
   - `PAYPAL_CLIENT_ID`
   - `PAYPAL_CLIENT_SECRET`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Open your browser at: `http://localhost:3000`

## 🎯 Features
- **Splash Screen:** Welcome screen with Order Food / Make Reservation options
- **Restaurant Selection:** Browse and select from 6 sample restaurants
- **Menu Browsing:** View menu items by category, add to cart
- **Cart Management:** View cart, remove items, checkout with PayPal
- **Table Reservations:** Submit reservation requests with details
- **Responsive Design:** Mobile-friendly UI

## 🧪 Notes
- This is a demo scaffold with in-memory storage (no database). Replace the in-memory arrays in `server.js` with a real database for production.
- The PayPal payment flow is simplified for demo purposes (create + capture endpoints). For a production-ready checkout experience, integrate the PayPal JS SDK on the frontend.

## ✅ Next Improvements
- Add a database (PostgreSQL / MongoDB)
- Add authentication and user/session management
- Add restaurant management dashboard
- Add real-time updates (WebSockets)
- Add image uploads for restaurant photos and menu items
