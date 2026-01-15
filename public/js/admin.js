// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log("Admin panel loaded");
    loadDashboardStats();
    loadProducts();
    loadOrders();
    loadUsers();
    setupEventListeners();
});

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        // Load products count
        const productsResponse = await fetch('/api/products/all');
        const products = await productsResponse.json();
        document.getElementById('total-products').textContent = products.length;
        
        // Calculate total sales (in real app, from orders)
        let totalSales = 0;
        products.forEach(product => {
            totalSales += product.price * (product.sales || 0);
        });
        document.getElementById('total-sales').textContent = `$${totalSales.toFixed(2)}`;
        
        // For demo, set other stats
        document.getElementById('total-orders').textContent = '0';
        document.getElementById('total-users').textContent = '0';
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load products for management
async function loadProducts() {
    const tableBody = document.getElementById('products-table-body');
    
    try {
        const response = await fetch('/api/products/all');
        const products = await response.json();
        
        if (products.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 30px;">
                        <i class="fas fa-box-open"></i>
                        <p>No products found. Add your first product!</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tableBody.innerHTML = '';
        
        products.forEach(product => {
            const row = createProductRow(product);
            tableBody.appendChild(row);
        });
        
    } catch (error) {
        console.error('Error loading products:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 30px; color: #e74c3c;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Error loading products</p>
                </td>
            </tr>
        `;
    }
}

// Create product table row
function createProductRow(product) {
    const row = document.createElement('tr');
    
    row.innerHTML = `
        <td>${product.id}</td>
        <td>
            <div class="product-image-cell">
                <div class="product-image-small">
                    ${product.image || '📦'}
                </div>
            </div>
        </td>
        <td>
            <strong>${product.name}</strong><br>
            <small style="color: #7f8c8d;">${product.description?.substring(0, 50)}...</small>
        </td>
        <td>
            <span class="category-badge">${product.category || 'General'}</span>
        </td>
        <td><strong>$${product.price.toFixed(2)}</strong></td>
        <td>
            <span class="stock-badge ${product.stock > 10 ? 'in-stock' : 'low-stock'}">
                ${product.stock || 0}
            </span>
        </td>
        <td>
            <div class="action-buttons">
                <button class="btn-edit" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete" onclick="deleteProduct(${product.id}, '${product.name}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </td>
    `;
    
    // Add CSS for badges
    const style = document.createElement('style');
    style.textContent = `
        .category-badge {
            background: #e3f2fd;
            color: #1976d2;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.8rem;
            font-weight: 500;
        }
        .stock-badge {
            padding: 4px 10px;
            border-radius: 12px;
            font-weight: bold;
            font-size: 0.9rem;
        }
        .stock-badge.in-stock {
            background: #d4edda;
            color: #155724;
        }
        .stock-badge.low-stock {
            background: #fff3cd;
            color: #856404;
        }
    `;
    document.head.appendChild(style);
    
    return row;
}

// Load orders (for demo)
async function loadOrders() {
    // In real app, fetch from /api/orders
    // For demo, show empty state
}

// Load users (for demo)
async function loadUsers() {
    // In real app, fetch from /api/users
    // For demo, show empty state
}

// Show add product form
function showAddProductForm() {
    document.getElementById('add-product').style.display = 'block';
    document.getElementById('products').style.display = 'none';
    document.getElementById('orders').style.display = 'none';
    document.getElementById('users').style.display = 'none';
    document.getElementById('dashboard').style.display = 'none';
    
    // Scroll to form
    document.getElementById('add-product').scrollIntoView({ behavior: 'smooth' });
}

// Hide add product form
function hideAddProductForm() {
    document.getElementById('add-product').style.display = 'none';
    document.getElementById('products').style.display = 'block';
    document.getElementById('orders').style.display = 'block';
    document.getElementById('users').style.display = 'block';
    document.getElementById('dashboard').style.display = 'block';
}

// Setup event listeners
function setupEventListeners() {
    // Product form submission
    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', handleAddProduct);
    }
    
    // Navigation links
    const navLinks = document.querySelectorAll('.sidebar a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            
            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Show target section
            showSection(target);
        });
    });
}

// Show specific section
function showSection(sectionId) {
    // Hide all sections
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('products').style.display = 'none';
    document.getElementById('add-product').style.display = 'none';
    document.getElementById('orders').style.display = 'none';
    document.getElementById('users').style.display = 'none';
    
    // Show selected section
    if (sectionId === 'dashboard') {
        document.getElementById('dashboard').style.display = 'block';
    } else if (sectionId === 'products') {
        document.getElementById('products').style.display = 'block';
        loadProducts();
    } else if (sectionId === 'add-product') {
        showAddProductForm();
    } else if (sectionId === 'orders') {
        document.getElementById('orders').style.display = 'block';
        loadOrders();
    } else if (sectionId === 'users') {
        document.getElementById('users').style.display = 'block';
        loadUsers();
    }
}

// Handle add product form submission
async function handleAddProduct(event) {
    event.preventDefault();
    
    const submitBtn = document.getElementById('submit-product');
    const originalText = submitBtn.innerHTML;
    
    // Gather form data
    const productData = {
        name: document.getElementById('product-name').value,
        price: parseFloat(document.getElementById('product-price').value),
        description: document.getElementById('product-description').value,
        category: document.getElementById('product-category').value,
        stock: parseInt(document.getElementById('product-stock').value),
        rating: parseFloat(document.getElementById('product-rating').value) || 0,
        reviews_count: parseInt(document.getElementById('product-reviews').value) || 0,
        image_url: document.getElementById('product-image').value || '📦'
    };
    
    // Validation
    if (!productData.name || !productData.price || !productData.category) {
        alert('Please fill in all required fields (Name, Price, Category)');
        return;
    }
    
    // Show loading
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;
    
    try {
        // In real app, send to backend API
        // const response = await fetch('/api/admin/products/add', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(productData)
        // });
        
        // For demo, simulate API call
        await simulateAddProduct(productData);
        
        // Show success
        alert(`✅ Product "${productData.name}" added successfully!`);
        
        // Reset form
        document.getElementById('product-form').reset();
        
        // Reload products list
        loadProducts();
        
        // Go back to products list
        hideAddProductForm();
        
    } catch (error) {
        console.error('Error adding product:', error);
        alert('❌ Error adding product. Please try again.');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Simulate adding product (for demo)
function simulateAddProduct(productData) {
    return new Promise(resolve => {
        setTimeout(() => {
            console.log('Product added:', productData);
            
            // In real app, this would update the database
            // For demo, just log to console
            
            resolve({
                success: true,
                message: 'Product added successfully',
                productId: Date.now()
            });
        }, 1000);
    });
}

// Edit product
async function editProduct(productId) {
    try {
        // Fetch product details
        const response = await fetch(`/api/products/${productId}`);
        const data = await response.json();
        
        if (data.success) {
            showEditModal(data.product);
        }
    } catch (error) {
        console.error('Error fetching product:', error);
        alert('Error loading product details');
    }
}

// Show edit modal
function showEditModal(product) {
    const modalBody = document.getElementById('edit-modal-body');
    
    modalBody.innerHTML = `
        <form id="edit-product-form" class="admin-form">
            <input type="hidden" id="edit-product-id" value="${product.id}">
            
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-product-name">Product Name *</label>
                    <input type="text" id="edit-product-name" value="${product.name}" required>
                </div>
                
                <div class="form-group">
                    <label for="edit-product-price">Price *</label>
                    <input type="number" id="edit-product-price" value="${product.price}" step="0.01" required>
                </div>
            </div>
            
            <div class="form-group">
                <label for="edit-product-description">Description</label>
                <textarea id="edit-product-description" rows="3">${product.description || ''}</textarea>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-product-category">Category *</label>
                    <select id="edit-product-category" required>
                        <option value="electronics" ${product.category === 'electronics' ? 'selected' : ''}>Electronics</option>
                        <option value="clothing" ${product.category === 'clothing' ? 'selected' : ''}>Clothing</option>
                        <option value="books" ${product.category === 'books' ? 'selected' : ''}>Books</option>
                        <option value="home" ${product.category === 'home' ? 'selected' : ''}>Home & Kitchen</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="edit-product-stock">Stock Quantity *</label>
                    <input type="number" id="edit-product-stock" value="${product.stock || 0}" required>
                </div>
            </div>
            
            <div class="form-group">
                <label for="edit-product-image">Image URL / Emoji</label>
                <input type="text" id="edit-product-image" value="${product.image || product.image_url || '📦'}">
            </div>
            
            <div class="form-actions">
                <button type="button" class="btn-cancel" onclick="closeEditModal()">
                    Cancel
                </button>
                <button type="submit" class="btn-submit">
                    <i class="fas fa-save"></i> Update Product
                </button>
            </div>
        </form>
    `;
    
    // Add event listener for edit form
    const editForm = document.getElementById('edit-product-form');
    editForm.addEventListener('submit', handleUpdateProduct);
    
    // Show modal
    document.getElementById('edit-modal').style.display = 'flex';
}

// Handle update product
async function handleUpdateProduct(event) {
    event.preventDefault();
    
    const productId = document.getElementById('edit-product-id').value;
    const productData = {
        name: document.getElementById('edit-product-name').value,
        price: parseFloat(document.getElementById('edit-product-price').value),
        description: document.getElementById('edit-product-description').value,
        category: document.getElementById('edit-product-category').value,
        stock: parseInt(document.getElementById('edit-product-stock').value),
        image_url: document.getElementById('edit-product-image').value
    };
    
    try {
        // In real app, send update to API
        // await fetch(`/api/admin/products/${productId}`, {
        //     method: 'PUT',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(productData)
        // });
        
        // For demo, simulate update
        console.log('Product updated:', productId, productData);
        alert('✅ Product updated successfully!');
        
        // Close modal and refresh list
        closeEditModal();
        loadProducts();
        
    } catch (error) {
        console.error('Error updating product:', error);
        alert('❌ Error updating product');
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

// Delete product
function deleteProduct(productId, productName) {
    if (confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
        // In real app, send delete request to API
        // fetch(`/api/admin/products/${productId}`, { method: 'DELETE' })
        
        // For demo, simulate deletion
        console.log('Product deleted:', productId);
        alert(`✅ Product "${productName}" deleted successfully!`);
        
        // Refresh products list
        loadProducts();
    }
}

// Add this to server.js for admin APIs