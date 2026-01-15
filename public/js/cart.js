// Cart Page JavaScript
let cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];

document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ Cart page loaded successfully");
    updateCartCount();
    loadCartItems();
    setupEventListeners();
    loadSuggestions();
});

// Load cart items
function loadCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    
    // Update cart count
    cartCount.textContent = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some products to your cart</p>
                <a href="/products.html" class="btn btn-primary">
                    <i class="fas fa-shopping-bag"></i> Continue Shopping
                </a>
            </div>
        `;
        updateOrderSummary();
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItem = createCartItem(item, index);
        cartItemsContainer.appendChild(cartItem);
    });
    
    updateOrderSummary();
}

// Create cart item element
function createCartItem(item, index) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.dataset.index = index;
    
    const itemTotal = (item.price * (item.quantity || 1)).toFixed(2);
    
    cartItem.innerHTML = `
        <div class="item-image">
            <div class="image-placeholder">${item.image || '📦'}</div>
        </div>
        
        <div class="item-details">
            <h3 class="item-title">${item.name}</h3>
            <p class="item-category">${item.category || 'General'}</p>
            <p class="item-price">$${item.price.toFixed(2)} each</p>
            
            <div class="item-quantity">
                <button class="quantity-btn minus" data-action="decrease">
                    <i class="fas fa-minus"></i>
                </button>
                <input type="number" class="quantity-input" value="${item.quantity || 1}" min="1" max="99">
                <button class="quantity-btn plus" data-action="increase">
                    <i class="fas fa-plus"></i>
                </button>
                <span class="quantity-label">quantity</span>
            </div>
        </div>
        
        <div class="item-total">
            <div class="item-total-price">$${itemTotal}</div>
            <button class="item-remove" data-action="remove">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `;
    
    // Add event listeners
    const minusBtn = cartItem.querySelector('.minus');
    const plusBtn = cartItem.querySelector('.plus');
    const removeBtn = cartItem.querySelector('.item-remove');
    const quantityInput = cartItem.querySelector('.quantity-input');
    
    minusBtn.addEventListener('click', () => updateQuantity(index, -1));
    plusBtn.addEventListener('click', () => updateQuantity(index, 1));
    removeBtn.addEventListener('click', () => removeFromCart(index));
    quantityInput.addEventListener('change', (e) => updateQuantityDirect(index, parseInt(e.target.value)));
    
    return cartItem;
}

// Update quantity
function updateQuantity(index, change) {
    if (cart[index]) {
        const newQuantity = (cart[index].quantity || 1) + change;
        
        if (newQuantity < 1) {
            removeFromCart(index);
        } else {
            cart[index].quantity = newQuantity;
            saveCart();
            loadCartItems();
        }
    }
}

// Update quantity directly from input
function updateQuantityDirect(index, newQuantity) {
    if (cart[index] && newQuantity >= 1 && newQuantity <= 99) {
        cart[index].quantity = newQuantity;
        saveCart();
        loadCartItems();
    }
}

// Remove item from cart
function removeFromCart(index) {
    if (confirm('Are you sure you want to remove this item from your cart?')) {
        cart.splice(index, 1);
        saveCart();
        loadCartItems();
        showNotification('Item removed from cart');
    }
}

// Clear entire cart
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('Are you sure you want to clear your entire cart?')) {
        cart = [];
        saveCart();
        loadCartItems();
        showNotification('Cart cleared successfully');
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('myshop_cart', JSON.stringify(cart));
    updateCartCount();
}

// Update cart count in navbar
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Update order summary
function updateOrderSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const shippingElement = document.getElementById('shipping');
    const taxElement = document.getElementById('tax');
    const discountElement = document.getElementById('discount');
    const totalElement = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    // Calculate subtotal
    const subtotal = cart.reduce((total, item) => {
        return total + (item.price * (item.quantity || 1));
    }, 0);
    
    // Calculate shipping (free for orders over $100)
    const shipping = subtotal > 100 ? 0 : 5.00;
    
    // Calculate tax (10%)
    const tax = subtotal * 0.10;
    
    // Calculate discount (10% if coupon applied)
    const discount = document.querySelector('.discount-code') ? subtotal * 0.10 : 0;
    
    // Calculate total
    const total = subtotal + shipping + tax - discount;
    
    // Update elements
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    shippingElement.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    discountElement.textContent = discount.toFixed(2);
    totalElement.textContent = `$${total.toFixed(2)}`;
    
    // Enable/disable checkout button
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
        console.log("✅ Checkout button status:", checkoutBtn.disabled ? "disabled" : "enabled");
    }
}

// Load suggestions
async function loadSuggestions() {
    const suggestionsContainer = document.getElementById('suggestions');
    
    try {
        // Try to get products from API
        const response = await fetch('/api/products/all');
        let products = [];
        
        if (response.ok) {
            products = await response.json();
        } else {
            // Fallback to sample products
            products = await getSampleProducts();
        }
        
        // Get random 4 products that are not in cart
        const cartIds = cart.map(item => item.id);
        const availableProducts = products.filter(product => !cartIds.includes(product.id));
        const randomProducts = availableProducts
            .sort(() => 0.5 - Math.random())
            .slice(0, 4);
        
        if (randomProducts.length === 0) return;
        
        suggestionsContainer.innerHTML = '';
        
        randomProducts.forEach(product => {
            const suggestionItem = document.createElement('div');
            suggestionItem.className = 'suggestion-item';
            
            suggestionItem.innerHTML = `
                <div class="suggestion-image">
                    ${product.image || '📦'}
                </div>
                <h4 class="suggestion-name">${product.name}</h4>
                <p class="suggestion-price">$${product.price.toFixed(2)}</p>
                <button class="btn-add-suggestion" data-product-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            `;
            
            const addButton = suggestionItem.querySelector('.btn-add-suggestion');
            addButton.addEventListener('click', () => addSuggestionToCart(product));
            
            suggestionsContainer.appendChild(suggestionItem);
        });
        
    } catch (error) {
        console.error('Error loading suggestions:', error);
    }
}

// Add suggestion to cart
function addSuggestionToCart(product) {
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        cart.push({
            ...product,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
    }
    
    saveCart();
    loadCartItems();
    showNotification(`${product.name} added to cart!`);
}

// Get sample products (same as products.js)
async function getSampleProducts() {
    return new Promise(resolve => {
        resolve([
            {
                id: 1,
                name: "Premium Laptop",
                price: 999.99,
                description: "High performance laptop for developers and gamers",
                category: "electronics",
                image: "💻",
                rating: 4.5,
                reviews: 128,
                badge: "hot"
            },
            {
                id: 2,
                name: "Wireless Mouse",
                price: 19.99,
                description: "Ergonomic wireless mouse with precision tracking",
                category: "electronics",
                image: "🖱️",
                rating: 4.2,
                reviews: 56,
                badge: "sale"
            },
            {
                id: 3,
                name: "Mechanical Keyboard",
                price: 49.99,
                description: "RGB mechanical keyboard with customizable keys",
                category: "electronics",
                image: "⌨️",
                rating: 4.7,
                reviews: 89,
                badge: "new"
            },
            {
                id: 4,
                name: "Smartphone",
                price: 699.99,
                description: "Latest smartphone with amazing camera features",
                category: "electronics",
                image: "📱",
                rating: 4.4,
                reviews: 203,
                badge: ""
            }
        ]);
    });
}

// Setup event listeners - FIXED VERSION
function setupEventListeners() {
    console.log("🔧 Setting up event listeners...");
    
    // Clear cart button
    const clearCartBtn = document.getElementById('clear-cart');
    if (clearCartBtn) {
        console.log("✅ Clear cart button found");
        clearCartBtn.addEventListener('click', clearCart);
    } else {
        console.log("❌ Clear cart button NOT found");
    }
    
    // Apply coupon button
    const applyCouponBtn = document.getElementById('apply-coupon');
    if (applyCouponBtn) {
        console.log("✅ Apply coupon button found");
        applyCouponBtn.addEventListener('click', applyCoupon);
    } else {
        console.log("❌ Apply coupon button NOT found");
    }
    
    // Checkout button - MOST IMPORTANT!
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        console.log("✅ Checkout button found - ID:", checkoutBtn.id);
        console.log("✅ Checkout button text:", checkoutBtn.textContent);
        console.log("✅ Checkout button disabled:", checkoutBtn.disabled);
        
        // Remove any existing event listeners
        checkoutBtn.replaceWith(checkoutBtn.cloneNode(true));
        const newCheckoutBtn = document.getElementById('checkout-btn');
        
        // Add new event listener
        newCheckoutBtn.addEventListener('click', function(e) {
            console.log("🎯 Checkout button CLICKED!");
            e.preventDefault();
            proceedToCheckout();
        });
        
        // Also add onclick attribute for backup
        newCheckoutBtn.setAttribute('onclick', 'proceedToCheckout()');
        
    } else {
        console.log("❌❌❌ Checkout button NOT found!");
        console.log("Available buttons:", document.querySelectorAll('button').length);
    }
    
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }
}

// Apply coupon
function applyCoupon() {
    const couponInput = document.getElementById('coupon-code');
    const couponCode = couponInput.value.trim().toUpperCase();
    
    if (couponCode === 'CODE10') {
        const discountRow = document.querySelector('.discount');
        if (!discountRow.querySelector('.discount-code')) {
            discountRow.innerHTML = `
                <span>Discount <span class="discount-code">CODE10</span></span>
                <span>-$<span id="discount">0.00</span></span>
            `;
            showNotification('Coupon applied! 10% discount added.');
            updateOrderSummary();
        } else {
            showNotification('Coupon already applied!');
        }
    } else if (couponCode === '') {
        showNotification('Please enter a coupon code');
    } else {
        showNotification('Invalid coupon code');
    }
    
    couponInput.value = '';
}

// Proceed to checkout - SINGLE VERSION (NO DUPLICATE)
function proceedToCheckout() {
    console.log("🚀 proceedToCheckout function called!");
    
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    
    console.log("Redirecting to checkout page...");
    console.log("Cart items:", cart.length);
    
    // Direct redirect - guaranteed to work
    window.location.href = '/checkout.html';
}

// Toggle mobile menu
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        
        if (navLinks.style.display === 'flex') {
            navLinks.style.cssText = `
                display: flex;
                flex-direction: column;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: white;
                padding: 20px;
                box-shadow: 0 10px 20px rgba(0,0,0,0.1);
                z-index: 1000;
            `;
        }
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Handle window resize
window.addEventListener('resize', function() {
    const navLinks = document.querySelector('.nav-links');
    if (window.innerWidth > 768 && navLinks) {
        navLinks.style.display = 'flex';
        navLinks.style.cssText = '';
    }
});

// Make function globally available (backup)
window.proceedToCheckout = proceedToCheckout;