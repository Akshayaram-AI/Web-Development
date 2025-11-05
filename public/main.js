// API Base URL
const API_URL = 'http://localhost:3000/api';

// Cart State
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM Elements
const brownieGrid = document.getElementById('brownie-grid');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const checkoutModal = document.getElementById('checkout-modal');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutForm = document.getElementById('checkout-form');
const checkoutItems = document.getElementById('checkout-items');
const checkoutTotal = document.getElementById('checkout-total');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadBrownies();
    updateCartUI();
    setupEventListeners();
});

// Load Brownies
async function loadBrownies() {
    try {
        brownieGrid.innerHTML = '<div class="loading">Loading delicious brownies...</div>';
        const response = await fetch(`${API_URL}/brownies`);
        const brownies = await response.json();
        
        if (brownies.length === 0) {
            brownieGrid.innerHTML = '<div class="empty-state">No brownies available yet. Check back soon!</div>';
            return;
        }

        brownieGrid.innerHTML = '';
        brownies.forEach(brownie => {
            const card = createBrownieCard(brownie);
            brownieGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading brownies:', error);
        brownieGrid.innerHTML = '<div class="empty-state">Error loading brownies. Please try again later.</div>';
    }
}

// Create Brownie Card
function createBrownieCard(brownie) {
    const card = document.createElement('div');
    card.className = 'brownie-card';
    
    const imageDisplay = brownie.image && brownie.image !== 'brownie-default.jpg' 
        ? `<img src="${brownie.image}" alt="${brownie.name}" class="brownie-image" style="object-fit: cover; display: block;">`
        : `<div class="brownie-image">🍫</div>`;

    card.innerHTML = `
        ${imageDisplay}
        <div class="brownie-info">
            <h3>${brownie.name}</h3>
            <p>${brownie.description}</p>
            ${brownie.ingredients && brownie.ingredients.length > 0 ? 
                `<p style="font-size: 0.9rem; color: #888;"><em>${brownie.ingredients.join(', ')}</em></p>` : ''}
            <p class="brownie-price">$${brownie.price.toFixed(2)}</p>
            <button class="add-to-cart" onclick="addToCart('${brownie._id}')" ${!brownie.available ? 'disabled' : ''}>
                ${brownie.available ? '🛒 Add to Cart' : 'Out of Stock'}
            </button>
        </div>
    `;
    
    return card;
}

// Add to Cart
async function addToCart(brownieId) {
    try {
        const response = await fetch(`${API_URL}/brownies/${brownieId}`);
        const brownie = await response.json();
        
        const existingItem = cart.find(item => item._id === brownieId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                _id: brownie._id,
                name: brownie.name,
                price: brownie.price,
                quantity: 1
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
        showNotification('Added to cart!');
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Error adding to cart. Please try again.');
    }
}

// Update Cart UI
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Display Cart
function displayCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-state">Your cart is empty</div>';
        cartTotal.textContent = '0.00';
        return;
    }

    cartItems.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                $${item.price.toFixed(2)} x ${item.quantity}
            </div>
            <div>
                <button onclick="updateQuantity(${index}, -1)" style="padding: 0.3rem 0.6rem; margin: 0 0.3rem;">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${index}, 1)" style="padding: 0.3rem 0.6rem; margin: 0 0.3rem;">+</button>
                <button onclick="removeFromCart(${index})" class="btn-delete" style="margin-left: 1rem; padding: 0.3rem 0.8rem;">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });

    cartTotal.textContent = total.toFixed(2);
}

// Update Quantity
function updateQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    displayCart();
}

// Remove from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    displayCart();
}

// Display Checkout
function displayCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    checkoutItems.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const orderItem = document.createElement('div');
        orderItem.style.cssText = 'display: flex; justify-content: space-between; padding: 0.5rem 0;';
        orderItem.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>$${itemTotal.toFixed(2)}</span>
        `;
        checkoutItems.appendChild(orderItem);
    });

    checkoutTotal.textContent = total.toFixed(2);
}

// Submit Order
async function submitOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const orderData = {
        customerName: document.getElementById('customer-name').value,
        email: document.getElementById('customer-email').value,
        phone: document.getElementById('customer-phone').value,
        address: document.getElementById('customer-address').value,
        items: cart.map(item => ({
            brownieId: item._id,
            name: item.name,
            quantity: item.quantity,
            price: item.price
        })),
        totalAmount: parseFloat(checkoutTotal.textContent)
    };

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert('Order placed successfully! We will contact you soon.');
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartUI();
            checkoutModal.style.display = 'none';
            checkoutForm.reset();
        } else {
            throw new Error('Order failed');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order. Please try again.');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Cart button
    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        displayCart();
        cartModal.style.display = 'block';
    });

    // Close cart modal
    document.querySelector('.close-modal').addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    // Checkout button
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        cartModal.style.display = 'none';
        displayCheckout();
        checkoutModal.style.display = 'block';
    });

    // Close checkout modal
    document.querySelector('.close-checkout').addEventListener('click', () => {
        checkoutModal.style.display = 'none';
    });

    // Submit order
    checkoutForm.addEventListener('submit', submitOrder);

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            cartModal.style.display = 'none';
        }
        if (e.target === checkoutModal) {
            checkoutModal.style.display = 'none';
        }
    });

    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Show Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 2000);
}
