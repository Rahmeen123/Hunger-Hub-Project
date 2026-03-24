// Extended server with authentication, reservations, and orders
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage (replace with real database in production)
const users = {};
const orders = [];
const reservations = [];

// Demo restaurants with full menu structure
const restaurants = [
  {
    id: 'kfc',
    name: 'KFC',
    image: 'https://via.placeholder.com/250?text=KFC',
    cuisine: 'Fast Food',
    rating: 4.5,
    menu: [
      {
        id: 'bucket-combo',
        name: 'Bucket Combo',
        description: 'Crispy fried chicken bucket with fries and drink',
        price: 12.99,
        image: 'https://via.placeholder.com/200?text=Bucket+Combo'
      },
      {
        id: 'chicken-strips',
        name: 'Chicken Strips',
        description: '4 pieces of crispy chicken strips',
        price: 8.99,
        image: 'https://via.placeholder.com/200?text=Strips'
      },
      {
        id: 'wings',
        name: 'Spicy Wings',
        description: 'Hot and spicy chicken wings',
        price: 7.99,
        image: 'https://via.placeholder.com/200?text=Wings'
      }
    ]
  },
  {
    id: 'mcdonalds',
    name: 'McDonald\'s',
    image: 'https://via.placeholder.com/250?text=McDonalds',
    cuisine: 'Burgers',
    rating: 4.3,
    menu: [
      {
        id: 'big-mac',
        name: 'Big Mac',
        description: 'Two all-beef patties, special sauce, lettuce, cheese',
        price: 5.99,
        image: 'https://via.placeholder.com/200?text=Big+Mac'
      },
      {
        id: 'quarter-pounder',
        name: 'Quarter Pounder',
        description: 'Quarter pound beef with cheese',
        price: 4.99,
        image: 'https://via.placeholder.com/200?text=Quarter'
      }
    ]
  },
  {
    id: 'pizzamax',
    name: 'Pizza Max',
    image: 'https://via.placeholder.com/250?text=Pizza+Max',
    cuisine: 'Pizza',
    rating: 4.7,
    menu: [
      {
        id: 'margherita',
        name: 'Margherita Pizza',
        description: 'Fresh mozzarella, tomato, basil',
        price: 12.99,
        image: 'https://via.placeholder.com/200?text=Margherita'
      },
      {
        id: 'pepperoni',
        name: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni',
        price: 14.99,
        image: 'https://via.placeholder.com/200?text=Pepperoni'
      }
    ]
  },
  {
    id: 'hardees',
    name: 'Hardee\'s',
    image: 'https://via.placeholder.com/250?text=Hardees',
    cuisine: 'Burgers',
    rating: 4.2,
    menu: [
      {
        id: 'thickburger',
        name: 'Thickburger',
        description: 'Thick and juicy beef patty',
        price: 7.99,
        image: 'https://via.placeholder.com/200?text=Thickburger'
      }
    ]
  },
  {
    id: 'novu',
    name: 'Novu',
    image: 'https://via.placeholder.com/250?text=Novu',
    cuisine: 'Salads',
    rating: 4.6,
    menu: [
      {
        id: 'caesar-salad',
        name: 'Caesar Salad',
        description: 'Crisp romaine, parmesan, croutons',
        price: 9.99,
        image: 'https://via.placeholder.com/200?text=Caesar'
      }
    ]
  },
  {
    id: 'alkhan',
    name: 'Al Khan',
    image: 'https://via.placeholder.com/250?text=Al+Khan',
    cuisine: 'Desi',
    rating: 4.8,
    menu: [
      {
        id: 'biryani',
        name: 'Chicken Biryani',
        description: 'Fragrant basmati rice with spiced chicken',
        price: 11.99,
        image: 'https://via.placeholder.com/200?text=Biryani'
      }
    ]
  }
];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper function to hash passwords (basic, use bcrypt in production)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// ========== AUTHENTICATION endpoints ==========
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields required' });
  }

  if (users[email]) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  // Store user
  users[email] = {
    name,
    email,
    password: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  res.status(201).json({ success: true, message: 'Registration successful', email });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const user = users[email];
  if (!user || user.password !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Simple token (in production use JWT)
  const token = crypto.randomBytes(16).toString('hex');
  res.json({ success: true, token, user: { name: user.name, email: user.email } });
});

// ========== RESTAURANTS endpoints ==========
app.get('/api/restaurants', (req, res) => {
  res.json(restaurants.map(r => ({
    id: r.id,
    name: r.name,
    image: r.image,
    cuisine: r.cuisine,
    rating: r.rating
  })));
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurant = restaurants.find(r => r.id === req.params.id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  res.json(restaurant);
});

// ========== ORDERS endpoints ==========
app.post('/api/orders', (req, res) => {
  const { items, total, restaurant, user, paymentMethod } = req.body;

  if (!items || !total || !restaurant) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const order = {
    id: `ORD-${Date.now()}`,
    items,
    total,
    restaurantId: restaurant,
    userId: user,
    paymentMethod: paymentMethod || 'cash',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  res.status(201).json(order);
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

// ========== RESERVATIONS endpoints ==========
app.post('/api/reservations', (req, res) => {
  const { name, email, phone, restaurantId, date, time, guests, notes } = req.body;

  // Validation
  if (!name || !email || !phone || !restaurantId || !date || !time || !guests) {
    return res.status(400).json({ error: 'All fields required' });
  }

  const reservation = {
    id: `RES-${Date.now()}`,
    name,
    email,
    phone,
    restaurantId,
    date,
    time,
    guests,
    notes,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  reservations.push(reservation);
  res.status(201).json(reservation);
});

app.get('/api/reservations', (req, res) => {
  res.json(reservations);
});

app.listen(PORT, () => {
  console.log(`Hunger Hub server running on http://localhost:${PORT}`);
});
