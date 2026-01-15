// Products Page JavaScript
let allProducts = [];
let filteredProducts = [];

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    loadAllProducts();
    setupFilters();
    setupEventListeners();
});

// Load all products from API - FIXED VERSION
async function loadAllProducts() {
    const productsGrid = document.getElementById('products-grid');
    
    try {
        console.log("Loading products for products page...");
        
        let products = [];
        
        // Try API
        try {
            const response = await fetch('/api/products/all');
            if (response.ok) {
                products = await response.json();
                console.log("API success:", products.length, "products");
            } else {
                throw new Error('API response not ok');
            }
        } catch (apiError) {
            console.log("API failed, using fallback:", apiError.message);
            products = await getSampleProducts();
        }
        
        // Make sure products is an array
        if (!Array.isArray(products)) {
            console.log("Products is not array, converting...");
            products = [];
        }
        
        // Process products to ensure all fields exist
        allProducts = products.map(product => ({
            id: product.id || 0,
            name: product.name || 'Unnamed Product',
            price: typeof product.price === 'number' ? product.price : 0,
            description: product.description || 'No description available',
            category: product.category || 'general',
            image: product.image || product.image_url || '📦',
            rating: product.rating || 0,
            reviews: product.reviews || product.reviews_count || 0,
            badge: product.badge || (product.rating >= 4.5 ? 'hot' : 
                  product.stock < 20 ? 'sale' : 
                  product.reviews > 100 ? 'new' : '')
        }));
        
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        
    } catch (error) {
        console.error('Error loading products:', error);
        if (productsGrid) {
            productsGrid.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Unable to load products</h3>
                    <p>Please try again later</p>
                    <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #4361ee; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        <i class="fas fa-redo"></i> Reload Page
                    </button>
                </div>
            `;
        }
    }
}
// Get sample products (Fallback function)
async function getSampleProducts() {
    return new Promise(resolve => {
        setTimeout(() => {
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
                },
                {
                    id: 7,
                    name: "JavaScript Book",
                    price: 29.99,
                    description: "Complete guide to modern JavaScript",
                    category: "books",
                    image: "📘",
                    rating: 4.8,
                    reviews: 78,
                    badge: "hot"
                },
                {
                    id: 8,
                    name: "Coffee Maker",
                    price: 89.99,
                    description: "Automatic coffee maker with timer",
                    category: "home",
                    image: "☕",
                    rating: 4.1,
                    reviews: 34,
                    badge: ""
                }
            ]);
        }, 100);
    });
}

// Display products in grid
function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    
    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try different search or filter criteria</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Badge HTML
    let badgeHTML = '';
    if (product.badge) {
        badgeHTML = `<div class="product-badge ${product.badge}">${product.badge.toUpperCase()}</div>`;
    }
    
    // Rating stars
    const starsHTML = createStars(product.rating);
    
    card.innerHTML = `
        ${badgeHTML}
        <div class="product-image">
            <div class="image-placeholder">${product.image}</div>
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            
            <div class="product-rating">
                <div class="stars">${starsHTML}</div>
                <span class="rating-count">(${product.reviews})</span>
            </div>
            
            <div class="product-price">
                <span class="current-price">$${product.price.toFixed(2)}</span>
            </div>
            
            <div class="product-actions">
                <button class="add-to-cart-btn" data-product-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `;
    
    // Add event listener
    const addToCartBtn = card.querySelector('.add-to-cart-btn');
    addToCartBtn.addEventListener('click', () => addToCart(product));
    
    return card;
}

// Create star rating HTML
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

// Setup filters
function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    
    // Search filter
    searchInput.addEventListener('input', function(e) {
        filterProducts();
    });
    
    // Category filter
    categoryFilter.addEventListener('change', function() {
        filterProducts();
    });
    
    // Sort filter
    sortFilter.addEventListener('change', function() {
        sortProducts();
    });
}

// Filter products based on search and category
function filterProducts() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    
    filteredProducts = allProducts.filter(product => {
        // Search filter
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                            product.description.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchesCategory = !selectedCategory || product.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });
    
    displayProducts(filteredProducts);
}

// Sort products
function sortProducts() {
    const sortFilter = document.getElementById('sort-filter');
    const sortValue = sortFilter.value;
    
    switch(sortValue) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        default:
            // Default sorting
            filteredProducts = [...allProducts];
            filterProducts();
            return;
    }
    
    displayProducts(filteredProducts);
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
                z-index: 1000;
            `;
        }
    }
}

// Add to cart function (shared with main.js)
function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];
    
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
    
    // Save to localStorage
    localStorage.setItem('myshop_cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Show notification
    showNotification(`${product.name} added to cart!`);
}

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('myshop_cart')) || [];
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = cart.reduce((total, item) => total + (item.quantity || 1), 0);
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