// Hunger Hub - Comprehensive Frontend Application
const API_BASE = '/api';

// Fallback data so UI works even if backend isn't reachable
const DEFAULT_RESTAURANTS = [
  {
    id: 'kfc',
    name: 'KFC',
    image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80',
    cuisine: 'Fast Food',
    rating: 4.5
  },
  {
    id: 'mcdonalds',
    name: 'McDonald\'s',
    image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80',
    cuisine: 'Burgers',
    rating: 4.3
  },
  {
    id: 'pizzamax',
    name: 'Pizza Max',
    image: 'https://images.unsplash.com/photo-1548365328-1dec22f21b18?auto=format&fit=crop&w=800&q=80',
    cuisine: 'Pizza',
    rating: 4.7
  }
];

const app = {
  currentUser: null,
  currentRestaurant: null,
  cart: [],
  currentPage: 'splash',
  detailQuantity: 1,
  countdownTimer: null,
  restaurants: [],

  // Initialize app
  init() {
    console.log('Hunger Hub initialized');

    // Restore user session if present
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
        document.getElementById('user-welcome').textContent = `Welcome, ${this.currentUser.name}!`;
      } catch (err) {
        console.warn('Failed to parse stored user', err);
      }
    }

    this.loadRestaurants();
    this.goToPage('splash');
  },

  // Navigation
  goToPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    // Show target page
    const page = document.getElementById(pageName);
    if (page) {
      page.classList.remove('hidden');
      this.currentPage = pageName;

      // Page-specific initialization
      if (pageName === 'restaurants') {
        this.renderRestaurants();
      } else if (pageName === 'menu') {
        this.renderMenu();
      } else if (pageName === 'cart') {
        this.renderCart();
      } else if (pageName === 'reservation') {
        this.loadReservationForm();
      }
    }
  },

  // ========== AUTHENTICATION ==========
  handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Client-side validation
    if (!email || !password) {
      alert('Please fill all fields');
      return;
    }

    // Simulate login (in real app, validate against server)
    this.currentUser = { email, name: email.split('@')[0] };
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    
    document.getElementById('user-welcome').textContent = `Welcome, ${this.currentUser.name}!`;
    this.goToPage('restaurants');
  },

  handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    // Client-side validation
    if (!name || !email || !password || password.length < 6) {
      alert('Please fill all fields correctly');
      return;
    }

    // Simulate registration
    this.currentUser = { email, name };
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    
    document.getElementById('user-welcome').textContent = `Welcome, ${this.currentUser.name}!`;
    this.goToPage('restaurants');
  },

  handleLogout() {
    this.currentUser = null;
    this.cart = [];
    localStorage.removeItem('currentUser');
    this.goToPage('splash');
  },

  // ========== RESTAURANTS ==========
  loadRestaurants() {
    fetch(`${API_BASE}/restaurants`)
      .then(res => res.json())
      .then(data => {
        this.restaurants = data;

        // Populate reservation form dropdown
        const select = document.getElementById('reservation-restaurant');
        if (select) {
          select.innerHTML = '<option value="">Select a restaurant</option>' + 
            data.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
        }

        // If user is already on the restaurants page, re-render once data arrives
        if (this.currentPage === 'restaurants') {
          this.renderRestaurants();
        }
      })
      .catch(err => {
        console.error('Failed to load restaurants', err);

        // Fallback: show a few default restaurants so UI still works offline
        this.restaurants = DEFAULT_RESTAURANTS;
        if (this.currentPage === 'restaurants') {
          this.renderRestaurants();
        }
      });
  },

  renderRestaurants() {
    const grid = document.getElementById('restaurants-grid');
    grid.innerHTML = this.restaurants.map(r => `
      <div class="restaurant-card" onclick="app.selectRestaurant('${r.id}')">
        <img src="${r.image}" alt="${r.name}" />
        <div class="restaurant-card-content">
          <h3>${r.name}</h3>
          <p>${r.cuisine} Cuisine</p>
          <p class="restaurant-rating">⭐ ${r.rating}</p>
          <div style="display: flex; gap: 1rem; margin-top: 1rem;">
            <button class="btn btn-small btn-primary" onclick="event.stopPropagation(); app.selectRestaurant('${r.id}')">View Menu</button>
            <button class="btn btn-small btn-secondary" onclick="event.stopPropagation(); app.goToReservation('${r.id}')">Reserve</button>
          </div>
        </div>
      </div>
    `).join('');
  },

  selectRestaurant(id) {
    const restaurant = this.restaurants.find(r => r.id === id);
    if (restaurant) {
      this.currentRestaurant = restaurant;
      fetch(`${API_BASE}/restaurants/${id}`)
        .then(res => res.json())
        .then(data => {
          this.currentRestaurant = data;
          document.getElementById('menu-title').textContent = `${data.name} - Menu`;
          this.goToPage('menu');
        })
        .catch(err => console.error('Failed to load restaurant menu', err));
    }
  },

  // ========== MENU ==========
  renderMenu() {
    if (!this.currentRestaurant) return;

    const grid = document.getElementById('menu-grid');
    grid.innerHTML = this.currentRestaurant.menu.map(item => `
      <div class="menu-card" onclick="app.showItemDetail('${item.id}')">
        <img src="${item.image}" alt="${item.name}" />
        <div class="menu-card-content">
          <h3>${item.name}</h3>
          <p>${item.description}</p>
          <p class="menu-price">$${item.price.toFixed(2)}</p>
          <button class="btn btn-primary btn-sm btn-block" onclick="event.stopPropagation(); app.addToCart('${item.id}')">Add to Cart</button>
        </div>
      </div>
    `).join('');
  },

  showItemDetail(itemId) {
    const item = this.currentRestaurant.menu.find(m => m.id === itemId);
    if (item) {
      document.getElementById('detail-image').src = item.image;
      document.getElementById('detail-name').textContent = item.name;
      document.getElementById('detail-description').textContent = item.description;
      document.getElementById('detail-price').textContent = `$${item.price.toFixed(2)}`;
      document.getElementById('detail-quantity').value = 1;
      this.detailQuantity = 1;
      this.detailItemId = itemId;
      this.goToPage('item-detail');
    }
  },

  incrementQuantity() {
    this.detailQuantity++;
    document.getElementById('detail-quantity').value = this.detailQuantity;
  },

  decrementQuantity() {
    if (this.detailQuantity > 1) {
      this.detailQuantity--;
      document.getElementById('detail-quantity').value = this.detailQuantity;
    }
  },

  addToCartFromDetail() {
    const item = this.currentRestaurant.menu.find(m => m.id === this.detailItemId);
    if (item) {
      for (let i = 0; i < this.detailQuantity; i++) {
        this.addToCart(item.id);
      }
      alert('Added to cart!');
      this.goToPage('menu');
    }
  },

  // ========== CART ==========
  addToCart(itemId) {
    const item = this.currentRestaurant.menu.find(m => m.id === itemId);
    if (item) {
      const existingItem = this.cart.find(c => c.id === itemId);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        this.cart.push({ ...item, quantity: 1 });
      }
      this.updateCartCount();
    }
  },

  renderCart() {
    const container = document.getElementById('cart-items');
    if (this.cart.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #718096;">Your cart is empty</p>';
      document.getElementById('cart-subtotal').textContent = '$0.00';
      document.getElementById('cart-total').textContent = '$0.00';
      return;
    }

    container.innerHTML = this.cart.map((item, idx) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-image" />
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p>$${item.price.toFixed(2)} each</p>
          <p>Quantity: ${item.quantity}</p>
        </div>
        <div class="cart-item-actions">
          <button class="btn btn-sm" onclick="app.removeFromCart(${idx})">Remove</button>
          <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      </div>
    `).join('');

    this.updateCartSummary();
  },

  removeFromCart(index) {
    this.cart.splice(index, 1);
    this.updateCartCount();
    this.renderCart();
  },

  updateCartCount() {
    const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
  },

  updateCartSummary() {
    const subtotal = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery = 2.00;
    const total = subtotal + delivery;

    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;
  },

  // ========== CHECKOUT ==========
  handleCheckout() {
    if (this.cart.length === 0) {
      alert('Cart is empty');
      return;
    }

    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    const subtotal = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal + 2.00;

    // Create order
    const order = {
      items: this.cart,
      total: total,
      restaurant: this.currentRestaurant.id,
      user: this.currentUser.email,
      paymentMethod: paymentMethod
    };

    fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    })
      .then(res => res.json())
      .then(data => {
        // Show confirmation
        document.getElementById('confirmation-id').textContent = data.id;
        document.getElementById('confirmation-total').textContent = `$${data.total.toFixed(2)}`;
        document.getElementById('confirmation-message').textContent = 
          `Your order has been placed successfully! Expected delivery: ${paymentMethod === 'cash' ? '30-45 minutes' : 'Instant'}`;
        document.getElementById('confirmation-delivery').textContent = 
          `Payment: ${paymentMethod === 'cash' ? 'Cash on Delivery' : 'Online Payment'}`;
        
        this.cart = [];
        this.updateCartCount();
        this.goToPage('confirmation');
      })
      .catch(err => {
        console.error('Order failed', err);
        alert('Failed to place order. Please try again.');
      });
  },

  // ========== RESERVATIONS ==========
  loadReservationForm() {
    // Function is already setting up restaurants in loadRestaurants
  },

  goToReservation(restaurantId) {
    document.getElementById('reservation-restaurant').value = restaurantId;
    this.goToPage('reservation');
  },

  handleReservation(event) {
    event.preventDefault();

    const restaurantId = document.getElementById('reservation-restaurant').value;
    const date = document.getElementById('reservation-date').value;
    const time = document.getElementById('reservation-time').value;
    const guests = document.getElementById('reservation-guests').value;
    const name = document.getElementById('reservation-name').value;
    const email = document.getElementById('reservation-email').value;
    const phone = document.getElementById('reservation-phone').value;
    const notes = document.getElementById('reservation-notes').value;

    // Validation
    if (!restaurantId || !date || !time || !guests || !name || !email || !phone) {
      alert('Please fill all required fields');
      return;
    }

    const reservation = {
      restaurantId,
      date,
      time,
      guests,
      name,
      email,
      phone,
      notes
    };

    fetch(`${API_BASE}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservation)
    })
      .then(res => res.json())
      .then(data => {
        // Show confirmation with countdown
        document.getElementById('res-confirmation-id').textContent = data.id;
        document.getElementById('res-confirmation-date').textContent = date;
        document.getElementById('res-confirmation-time').textContent = time;
        document.getElementById('res-confirmation-guests').textContent = guests;

        this.goToPage('reservation-confirmation');
        this.startCountdown(600); // 10 minutes

        // Auto-cancel after 10 minutes
        setTimeout(() => {
          if (this.currentPage === 'reservation-confirmation') {
            alert('Reservation auto-cancelled due to timeout.');
            this.goToPage('splash');
          }
        }, 600000);
      })
      .catch(err => {
        console.error('Reservation failed', err);
        alert('Failed to create reservation. Please try again.');
      });
  },

  startCountdown(seconds) {
    let remaining = seconds;
    const display = document.getElementById('countdown');

    const update = () => {
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      display.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      remaining--;

      if (remaining >= 0) {
        this.countdownTimer = setTimeout(update, 1000);
      }
    };

    update();
  }
};

// Initialize when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}
