// Checkout Page JavaScript
let cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('myshop_user')) || null;

document.addEventListener('DOMContentLoaded', function() {
    console.log("Checkout page loaded");
    updateCartCount();
    updateNavbar();
    loadCheckoutItems();
    setupEventListeners();
    setupPaymentTabs();
    
    // Auto-fill user info if logged in
    if (currentUser) {
        autoFillUserInfo();
    }
});

// Update cart count
function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    }
}

// Update navbar
function updateNavbar() {
    const loginLink = document.getElementById('login-link');
    if (loginLink && currentUser) {
        loginLink.innerHTML = '<i class="fas fa-user"></i> Profile';
        loginLink.href = '#';
        loginLink.onclick = showProfileModal;
    }
}

// Load checkout items
function loadCheckoutItems() {
    const itemsContainer = document.getElementById('checkout-items');
    const subtotalElement = document.getElementById('checkout-subtotal');
    const shippingElement = document.getElementById('checkout-shipping');
    const taxElement = document.getElementById('checkout-tax');
    const discountElement = document.getElementById('checkout-discount');
    const totalElement = document.getElementById('checkout-total');
    const placeOrderBtn = document.getElementById('place-order-btn');
    
    if (cart.length === 0) {
        itemsContainer.innerHTML = `
            <div class="empty-cart" style="text-align: center; padding: 30px; color: #666;">
                <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 15px;"></i>
                <h3>Your cart is empty</h3>
                <p>Add some products to your cart first</p>
                <a href="/products.html" style="display: inline-block; margin-top: 15px; padding: 10px 20px; background: #4361ee; color: white; border-radius: 5px; text-decoration: none;">
                    <i class="fas fa-shopping-bag"></i> Go to Products
                </a>
            </div>
        `;
        
        subtotalElement.textContent = '$0.00';
        shippingElement.textContent = '$0.00';
        taxElement.textContent = '$0.00';
        discountElement.textContent = '0.00';
        totalElement.textContent = '$0.00';
        
        if (placeOrderBtn) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.innerHTML = '<i class="fas fa-lock"></i> Cart is Empty';
        }
        
        return;
    }
    
    // Calculate totals
    const subtotal = calculateSubtotal();
    const shipping = calculateShipping();
    const tax = calculateTax(subtotal);
    const discount = calculateDiscount();
    const total = subtotal + shipping + tax - discount;
    
    // Update summary
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    shippingElement.textContent = `$${shipping.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    discountElement.textContent = discount.toFixed(2);
    totalElement.textContent = `$${total.toFixed(2)}`;
    
    // Display items
    itemsContainer.innerHTML = '';
    cart.forEach(item => {
        const itemElement = createCheckoutItem(item);
        itemsContainer.appendChild(itemElement);
    });
    
    // Enable order button
    if (placeOrderBtn) {
        placeOrderBtn.disabled = false;
        placeOrderBtn.innerHTML = '<i class="fas fa-lock"></i> Place Order';
    }
}

// Create checkout item element
function createCheckoutItem(item) {
    const div = document.createElement('div');
    div.className = 'checkout-item';
    
    const itemTotal = (item.price * (item.quantity || 1)).toFixed(2);
    
    div.innerHTML = `
        <div class="checkout-item-image">
            ${item.image || '📦'}
        </div>
        <div class="checkout-item-details">
            <div class="checkout-item-name">${item.name}</div>
            <div class="checkout-item-price">$${item.price.toFixed(2)} × ${item.quantity || 1}</div>
            <div class="checkout-item-quantity">Total: $${itemTotal}</div>
        </div>
    `;
    
    return div;
}

// Calculate subtotal
function calculateSubtotal() {
    return cart.reduce((total, item) => {
        return total + (item.price * (item.quantity || 1));
    }, 0);
}

// Calculate shipping
function calculateShipping() {
    const subtotal = calculateSubtotal();
    const shippingMethod = document.querySelector('input[name="shipping"]:checked');
    
    if (!shippingMethod) return 5.00;
    
    switch(shippingMethod.value) {
        case 'express':
            return 15.00;
        case 'overnight':
            return 25.00;
        case 'standard':
        default:
            return subtotal > 100 ? 0 : 5.00;
    }
}

// Calculate tax
function calculateTax(subtotal) {
    return subtotal * 0.10; // 10% tax
}

// Calculate discount
function calculateDiscount() {
    // Check if coupon is applied
    const couponApplied = document.querySelector('.discount .discount-code');
    if (couponApplied) {
        const subtotal = calculateSubtotal();
        return subtotal * 0.10; // 10% discount
    }
    return 0;
}

// Auto-fill user information
function autoFillUserInfo() {
    if (!currentUser) return;
    
    // Fill email
    const emailInput = document.getElementById('email');
    if (emailInput && currentUser.email) {
        emailInput.value = currentUser.email;
    }
    
    // Fill name if available
    if (currentUser.full_name) {
        const names = currentUser.full_name.split(' ');
        const firstNameInput = document.getElementById('first-name');
        const lastNameInput = document.getElementById('last-name');
        
        if (firstNameInput && names[0]) {
            firstNameInput.value = names[0];
        }
        if (lastNameInput && names[1]) {
            lastNameInput.value = names.slice(1).join(' ');
        }
    }
    
    // Fill phone if available
    const phoneInput = document.getElementById('phone');
    if (phoneInput && currentUser.phone) {
        phoneInput.value = currentUser.phone;
    }
}

// Setup payment tabs
function setupPaymentTabs() {
    const tabs = document.querySelectorAll('.payment-tab');
    const contents = document.querySelectorAll('.payment-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding content
            contents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
            
            // Update shipping for COD
            if (tabId === 'cod') {
                updateShippingForCOD();
            } else {
                updateShipping();
            }
        });
    });
}

// Update shipping based on selection
function updateShipping() {
    const shippingElement = document.getElementById('checkout-shipping');
    const totalElement = document.getElementById('checkout-total');
    
    const shipping = calculateShipping();
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    const discount = calculateDiscount();
    const total = subtotal + shipping + tax - discount;
    
    shippingElement.textContent = `$${shipping.toFixed(2)}`;
    totalElement.textContent = `$${total.toFixed(2)}`;
}

// Update shipping for COD (adds $2 fee)
function updateShippingForCOD() {
    const shippingElement = document.getElementById('checkout-shipping');
    const totalElement = document.getElementById('checkout-total');
    
    let shipping = calculateShipping();
    shipping += 2.00; // COD fee
    
    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    const discount = calculateDiscount();
    const total = subtotal + shipping + tax - discount;
    
    shippingElement.textContent = `$${shipping.toFixed(2)}`;
    totalElement.textContent = `$${total.toFixed(2)}`;
}

// Setup event listeners
function setupEventListeners() {
    // Shipping method change
    const shippingRadios = document.querySelectorAll('input[name="shipping"]');
    shippingRadios.forEach(radio => {
        radio.addEventListener('change', updateShipping);
    });
    
    // Apply coupon button
    const applyCouponBtn = document.getElementById('apply-checkout-coupon');
    if (applyCouponBtn) {
        applyCouponBtn.addEventListener('click', applyCoupon);
    }
    
    // Place order button
    const placeOrderBtn = document.getElementById('place-order-btn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }
    
    // Continue shopping button
    const continueBtn = document.getElementById('continue-shopping');
    if (continueBtn) {
        continueBtn.addEventListener('click', function() {
            window.location.href = '/';
        });
    }
    
    // View order button
    const viewOrderBtn = document.getElementById('view-order');
    if (viewOrderBtn) {
        viewOrderBtn.addEventListener('click', function() {
            // In real app, redirect to order details page
            alert('This would show order details in a real application.');
        });
    }
    
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Form validation
    setupFormValidation();
}

// Apply coupon
function applyCoupon() {
    const couponInput = document.getElementById('checkout-coupon');
    const couponCode = couponInput.value.trim().toUpperCase();
    
    if (couponCode === 'SAVE10') {
        const discountRow = document.querySelector('.discount');
        if (!discountRow.querySelector('.discount-code')) {
            discountRow.innerHTML = `
                <span>Discount <span class="discount-code">SAVE10</span></span>
                <span>-$<span id="checkout-discount">0.00</span></span>
            `;
            showNotification('Coupon applied! 10% discount added.');
            updateCheckoutTotals();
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

// Update checkout totals
function updateCheckoutTotals() {
    const subtotal = calculateSubtotal();
    const shipping = calculateShipping();
    const tax = calculateTax(subtotal);
    const discount = calculateDiscount();
    const total = subtotal + shipping + tax - discount;
    
    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkout-discount').textContent = discount.toFixed(2);
    document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;
}

// Place order
async function placeOrder() {
    // Validate form
    if (!validateForm()) {
        showNotification('Please fill in all required fields correctly.');
        return;
    }
    
    // Check terms agreement
    const termsCheckbox = document.getElementById('terms-agreement');
    if (!termsCheckbox.checked) {
        showNotification('Please agree to the terms and conditions.');
        return;
    }
    
    const placeOrderBtn = document.getElementById('place-order-btn');
    const originalText = placeOrderBtn.innerHTML;
    placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    placeOrderBtn.disabled = true;
    
    try {
        // Gather order data
        const orderData = {
            userId: currentUser ? currentUser.id : null,
            items: cart.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity || 1
            })),
            totalAmount: parseFloat(document.getElementById('checkout-total').textContent.replace('$', '')),
            shippingAddress: getShippingAddress(),
            paymentMethod: getPaymentMethod(),
            contactEmail: document.getElementById('email').value,
            notes: document.getElementById('order-notes').value
        };
        
        // In real app, send to backend API
        // const response = await fetch('/api/orders/create', {
        //     method: 'POST',
        //     headers: {'Content-Type': 'application/json'},
        //     body: JSON.stringify(orderData)
        // });
        
        // For demo, simulate API call
        await simulateOrderAPI(orderData);
        
        // Show success modal
        showSuccessModal(orderData);
        
        // Clear cart after successful order
        cart = [];
        localStorage.removeItem('myshop_cart');
        updateCartCount();
        
    } catch (error) {
        console.error('Order error:', error);
        showNotification('Order failed. Please try again.');
        placeOrderBtn.innerHTML = originalText;
        placeOrderBtn.disabled = false;
    }
}

// Simulate API call for demo
function simulateOrderAPI(orderData) {
    return new Promise(resolve => {
        setTimeout(() => {
            console.log('Order placed:', orderData);
            resolve({
                success: true,
                orderId: Date.now(),
                orderNumber: 'ORD-' + Date.now()
            });
        }, 1500);
    });
}

// Show success modal
function showSuccessModal(orderData) {
    const modal = document.getElementById('success-modal');
    const orderNumber = 'ORD-' + Date.now();
    const totalAmount = document.getElementById('checkout-total').textContent;
    
    // Update modal content
    document.getElementById('modal-order-number').textContent = orderNumber;
    document.getElementById('modal-total-amount').textContent = totalAmount;
    
    // Add order items to modal
    const modalItems = document.getElementById('modal-order-items');
    modalItems.innerHTML = '';
    
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'modal-item';
        itemDiv.innerHTML = `
            <span>${item.name} × ${item.quantity || 1}</span>
            <span>$${(item.price * (item.quantity || 1)).toFixed(2)}</span>
        `;
        modalItems.appendChild(itemDiv);
    });
    
    // Show modal
    modal.style.display = 'flex';
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Validate form
function validateForm() {
    const requiredFields = [
        'email', 'first-name', 'last-name', 'address', 
        'city', 'state', 'zip', 'country', 'phone'
    ];
    
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            field.style.borderColor = '#ff4757';
            field.addEventListener('input', function() {
                this.style.borderColor = '#e0e0e0';
            });
            return false;
        }
    }
    
    // Validate email format
    const email = document.getElementById('email').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address.');
        return false;
    }
    
    return true;
}

// Get shipping address
function getShippingAddress() {
    return {
        firstName: document.getElementById('first-name').value,
        lastName: document.getElementById('last-name').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zip: document.getElementById('zip').value,
        country: document.getElementById('country').value,
        phone: document.getElementById('phone').value
    };
}

// Get payment method
function getPaymentMethod() {
    const activeTab = document.querySelector('.payment-tab.active');
    if (!activeTab) return 'card';
    
    return activeTab.dataset.tab;
}

// Setup form validation
function setupFormValidation() {
    const inputs = document.querySelectorAll('input[required], select[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.style.borderColor = '#ff4757';
            } else {
                this.style.borderColor = '#e0e0e0';
            }
        });
    });
}

// Show profile modal
function showProfileModal(event) {
    if (event) event.preventDefault();
    
    if (!currentUser) return;
    
    alert(`Welcome ${currentUser.username || currentUser.email}!\n\nProfile details would be shown here.`);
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