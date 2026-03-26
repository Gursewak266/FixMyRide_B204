// Cart Management and Toast Notifications
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countEl.textContent = totalItems;
        countEl.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function addToCart(serviceId, name, price, image) {
    const existing = cart.find(item => item.service_id === serviceId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({service_id: serviceId, name, price, image, quantity: 1});
    }
    saveCart();
    showToast(`Added ${name} to cart!`);
}

function removeFromCart(serviceId) {
    cart = cart.filter(item => item.service_id !== serviceId);
    saveCart();
}

function updateQuantity(serviceId, quantity) {
    const item = cart.find(i => i.service_id === serviceId);
    if (item) {
        item.quantity = Math.max(1, parseInt(quantity) || 1);
        saveCart();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Dispatch event so cart page can re-render if it's open
    window.dispatchEvent(new Event('cartUpdated'));
}

function clearCart() {
    cart = [];
    saveCart();
}

function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Navigation structure injector (so we don't repeat the glassmorphism navbar in every HTML file)
function injectNavbar() {
    const navHTML = `
        <nav>
            <a href="index.html" class="logo">FixMy<span style="color:var(--text-primary)">Ride</span></a>
            <div class="nav-links">
                <a href="index.html">Home</a>
                <a href="services.html">Services</a>
                <a href="orders.html">Orders</a>
                <a href="add-service.html">Add Service</a>
                <a href="cart.html" class="cart-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 20a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-7.8-2h8.6a2 2 0 0 0 2-1.6l1.6-8.4H6.6L5.2 3.6A2 2 0 0 0 3.2 2H1"/>
                    </svg>
                    <span class="cart-count" id="cart-count">0</span>
                </a>
            </div>
        </nav>
    `;
    document.body.insertAdjacentHTML('afterbegin', navHTML);
    updateCartCount();
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
    // Only inject if body does not already contain a nav tag to prevent duplicate injections during tests
    if(!document.querySelector('nav')) {
        injectNavbar();
    } else {
        updateCartCount();
    }
});
