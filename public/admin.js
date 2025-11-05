// API Base URL
const API_URL = 'http://localhost:3000/api';

// State
let currentBrownies = [];
let currentOrders = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    loadBrownies();
    loadOrders();
    setupForms();
});

// Setup Tabs
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            
            // Update active tab button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update active tab content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

// Load Brownies
async function loadBrownies() {
    try {
        const response = await fetch(`${API_URL}/brownies`);
        currentBrownies = await response.json();
        displayBrownies();
    } catch (error) {
        console.error('Error loading brownies:', error);
        document.getElementById('admin-brownie-list').innerHTML = 
            '<div class="empty-state">Error loading brownies</div>';
    }
}

// Display Brownies
function displayBrownies() {
    const list = document.getElementById('admin-brownie-list');
    
    if (currentBrownies.length === 0) {
        list.innerHTML = '<div class="empty-state">No brownies yet. Add your first brownie!</div>';
        return;
    }

    list.innerHTML = '';
    currentBrownies.forEach(brownie => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div>
                <strong>${brownie.name}</strong> - $${brownie.price.toFixed(2)}
                <br>
                <small style="color: #666;">${brownie.description}</small>
                <br>
                <small style="color: ${brownie.available ? '#4CAF50' : '#f44336'};">
                    ${brownie.available ? '✓ Available' : '✗ Out of Stock'}
                </small>
            </div>
            <div class="admin-item-actions">
                <button class="btn-edit" onclick="editBrownie('${brownie._id}')">Edit</button>
                <button class="btn-delete" onclick="deleteBrownie('${brownie._id}')">Delete</button>
            </div>
        `;
        list.appendChild(item);
    });
}

// Load Orders
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        currentOrders = await response.json();
        displayOrders();
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('admin-order-list').innerHTML = 
            '<div class="empty-state">Error loading orders</div>';
    }
}

// Display Orders
function displayOrders() {
    const list = document.getElementById('admin-order-list');
    
    if (currentOrders.length === 0) {
        list.innerHTML = '<div class="empty-state">No orders yet.</div>';
        return;
    }

    list.innerHTML = '';
    currentOrders.forEach(order => {
        const orderDate = new Date(order.orderDate).toLocaleString();
        const item = document.createElement('div');
        item.className = 'order-item';
        item.innerHTML = `
            <div style="margin-bottom: 0.5rem;">
                <strong>Order #${order._id.slice(-6).toUpperCase()}</strong> - ${orderDate}
            </div>
            <div style="margin-bottom: 0.5rem;">
                <strong>Customer:</strong> ${order.customerName}<br>
                <strong>Email:</strong> ${order.email}<br>
                <strong>Phone:</strong> ${order.phone}<br>
                <strong>Address:</strong> ${order.address}
            </div>
            <div style="margin-bottom: 0.5rem;">
                <strong>Items:</strong>
                <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
                    ${order.items.map(item => `
                        <li>${item.name} x ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>
                    `).join('')}
                </ul>
            </div>
            <div style="margin-bottom: 0.5rem;">
                <strong>Total: $${order.totalAmount.toFixed(2)}</strong>
            </div>
            <div>
                <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
                <select onchange="updateOrderStatus('${order._id}', this.value)" style="margin-left: 1rem; padding: 0.3rem;">
                    <option value="">Change Status...</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                <button class="btn-delete" onclick="deleteOrder('${order._id}')" style="margin-left: 1rem;">Delete</button>
            </div>
        `;
        list.appendChild(item);
    });
}

// Setup Forms
function setupForms() {
    // Add Brownie Form
    document.getElementById('add-brownie-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const ingredients = document.getElementById('brownie-ingredients').value
            .split(',')
            .map(i => i.trim())
            .filter(i => i);

        const brownieData = {
            name: document.getElementById('brownie-name').value,
            description: document.getElementById('brownie-description').value,
            price: parseFloat(document.getElementById('brownie-price').value),
            image: document.getElementById('brownie-image').value || 'brownie-default.jpg',
            ingredients: ingredients,
            available: document.getElementById('brownie-available').checked
        };

        try {
            const response = await fetch(`${API_URL}/brownies`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(brownieData)
            });

            if (response.ok) {
                alert('Brownie added successfully!');
                e.target.reset();
                loadBrownies();
            } else {
                throw new Error('Failed to add brownie');
            }
        } catch (error) {
            console.error('Error adding brownie:', error);
            alert('Error adding brownie. Please try again.');
        }
    });

    // Edit Brownie Form
    document.getElementById('edit-brownie-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const id = document.getElementById('edit-brownie-id').value;
        const ingredients = document.getElementById('edit-brownie-ingredients').value
            .split(',')
            .map(i => i.trim())
            .filter(i => i);

        const brownieData = {
            name: document.getElementById('edit-brownie-name').value,
            description: document.getElementById('edit-brownie-description').value,
            price: parseFloat(document.getElementById('edit-brownie-price').value),
            image: document.getElementById('edit-brownie-image').value || 'brownie-default.jpg',
            ingredients: ingredients,
            available: document.getElementById('edit-brownie-available').checked
        };

        try {
            const response = await fetch(`${API_URL}/brownies/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(brownieData)
            });

            if (response.ok) {
                alert('Brownie updated successfully!');
                document.getElementById('edit-modal').style.display = 'none';
                loadBrownies();
            } else {
                throw new Error('Failed to update brownie');
            }
        } catch (error) {
            console.error('Error updating brownie:', error);
            alert('Error updating brownie. Please try again.');
        }
    });

    // Close edit modal
    document.querySelector('.close-edit').addEventListener('click', () => {
        document.getElementById('edit-modal').style.display = 'none';
    });
}

// Edit Brownie
async function editBrownie(id) {
    try {
        const response = await fetch(`${API_URL}/brownies/${id}`);
        const brownie = await response.json();

        document.getElementById('edit-brownie-id').value = brownie._id;
        document.getElementById('edit-brownie-name').value = brownie.name;
        document.getElementById('edit-brownie-description').value = brownie.description;
        document.getElementById('edit-brownie-price').value = brownie.price;
        document.getElementById('edit-brownie-image').value = brownie.image;
        document.getElementById('edit-brownie-ingredients').value = brownie.ingredients.join(', ');
        document.getElementById('edit-brownie-available').checked = brownie.available;

        document.getElementById('edit-modal').style.display = 'block';
    } catch (error) {
        console.error('Error loading brownie:', error);
        alert('Error loading brownie details.');
    }
}

// Delete Brownie
async function deleteBrownie(id) {
    if (!confirm('Are you sure you want to delete this brownie?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/brownies/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Brownie deleted successfully!');
            loadBrownies();
        } else {
            throw new Error('Failed to delete brownie');
        }
    } catch (error) {
        console.error('Error deleting brownie:', error);
        alert('Error deleting brownie. Please try again.');
    }
}

// Update Order Status
async function updateOrderStatus(orderId, newStatus) {
    if (!newStatus) return;

    try {
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });

        if (response.ok) {
            alert('Order status updated successfully!');
            loadOrders();
        } else {
            throw new Error('Failed to update order status');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Error updating order status. Please try again.');
    }
}

// Delete Order
async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Order deleted successfully!');
            loadOrders();
        } else {
            throw new Error('Failed to delete order');
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        alert('Error deleting order. Please try again.');
    }
}
