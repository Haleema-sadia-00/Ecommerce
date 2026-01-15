// Main JavaScript file for MyShop E-commerce

// Cart functionality
let cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];

// Current user
let currentUser = JSON.parse(localStorage.getItem('myshop_user')) || null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log("MyShop loaded");
    updateCartCount();
    updateNavbar();
    loadProducts();
    setupEventListeners();
});

// Debug helper
function debugAPI() {
    console.log("Testing API connection...");
    
    fetch('/api/products/all')
        .then(response => {
            console.log("API Status:", response.status);
            return response.json();
        })
        .then(data => {
            console.log("API Data:", data);
            if (Array.isArray(data)) {
                console.log("Number of products:", data.length);
                console.log("First product:", data[0]);
                console.log("Keys in first product:", Object.keys(data[0] || {}));
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}

// Make debug function available globally
window.debugAPI = debugAPI;

// Load featured products - SIMPLE WORKING VERSION
async function loadProducts() {
    try {
        const productsGrid = document.getElementById('featured-products');
        
        if (!productsGrid) {
            console.log("No products grid found on this page");
            return;
        }
        
        console.log("Loading products for home page...");
        
        // Use fallback products for now (API will be fixed later)
        const products = await getFallbackProducts();
        
        // Display only 4 featured products
        const featuredProducts = products.slice(0, 4);
        
        if (featuredProducts.length === 0) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #666;">
                    <i class="fas fa-box-open" style="font-size: 3rem; margin-bottom: 20px;"></i>
                    <h3>No products available</h3>
                    <p>Check back later for amazing products!</p>
                </div>
            `;
            return;
        }
        
        productsGrid.innerHTML = '';
        
        featuredProducts.forEach(product => {
            const productCard = createProductCard(product);
            productsGrid.appendChild(productCard);
        });
        
        console.log("Products loaded successfully");
        
    } catch (error) {
        console.error('Error loading products:', error);
        const productsGrid = document.getElementById('featured-products');
        if (productsGrid) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #dc3545;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Unable to load products. Please try again later.</p>
                    <button onclick="loadProducts()" style="margin-top: 10px; padding: 8px 16px; background: #4361ee; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Retry
                    </button>
                </div>
            `;
        }
    }
}

// Fallback products function (guaranteed to work)
async function getFallbackProducts() {
    return [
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
        },
        {
            id: 5,
            name: "Headphones",
            price: 79.99,
            description: "Noise cancelling wireless headphones",
            category: "electronics",
            image: "🎧",
            rating: 4.6,
            reviews: 167,
            badge: "sale"
        },
        {
            id: 6,
            name: "T-Shirt",
            price: 24.99,
            description: "100% Cotton premium t-shirt",
            category: "clothing",
            image: "👕",
            rating: 4.3,
            reviews: 45,
            badge: ""
        }
    ];
}

// Create product card
function createProductCard(product) {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    
    // Make sure all required fields exist
    const productName = product.name || 'Unnamed Product';
    const productPrice = typeof product.price === 'number' ? product.price : 0;
    const productDescription = product.description || 'Great product!';
    const productImage = product.image || product.image_url || '📦';
    const productRating = product.rating || 0;
    const productReviews = product.reviews || product.reviews_count || 0;
    
    productCard.innerHTML = `
        <div class="product-image">
            <div class="image-placeholder">${productImage}</div>
        </div>
        <div class="product-info">
            <h3 class="product-title">${productName}</h3>
            <p class="product-description">${productDescription}</p>
            
            <div class="product-rating">
                <div class="stars">${createStars(productRating)}</div>
                <span class="rating-count">(${productReviews})</span>
            </div>
            
            <div class="product-price">$${productPrice.toFixed(2)}</div>
            
            <button class="add-to-cart-btn" data-product-id="${product.id}">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    
    // Add event listener
    const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
    addToCartBtn.addEventListener('click', () => addToCart(product));
    
    return productCard;
}

// Create stars for rating
function createStars(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Add product to cart
function addToCart(product) {
    // Check if product already in cart
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            description: product.description,
            image: product.image || product.image_url,
            category: product.category,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
    }
    
    // Save to localStorage
    localStorage.setItem('myshop_cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    showNotification(`${product.name} added to cart!`);
}

// Update cart count in navbar
function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cart.reduce((total, item) => total + (item.quantity || 1), 0);
    }
}

// Update navbar based on login status
function updateNavbar() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    
    const loginLink = navLinks.querySelector('a[href="/login.html"]');
    
    if (currentUser && loginLink) {
        // User is logged in
        loginLink.innerHTML = '<i class="fas fa-user"></i> Profile';
        loginLink.href = '#';
        loginLink.onclick = showProfileModal;
    }
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Add styles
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
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }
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
            `;
        }
    }
}

// Show profile modal (simplified)
function showProfileModal(event) {
    event.preventDefault();
    
    if (!currentUser) return;
    
    alert(`Welcome ${currentUser.username || currentUser.email}!\n\nThis is a simplified profile view. In a full implementation, this would show a detailed profile modal.`);
}

// Handle window resize
window.addEventListener('resize', function() {
    const navLinks = document.querySelector('.nav-links');
    if (window.innerWidth > 768 && navLinks) {
        navLinks.style.display = 'flex';
        navLinks.style.cssText = '';
    }
});

// Make functions available globally
window.addToCart = addToCart;
window.showProfileModal = showProfileModal;
window.loadProducts = loadProducts;