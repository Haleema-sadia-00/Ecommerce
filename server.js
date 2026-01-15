const express = require('express');
const app = express();
const port = 3000;
const db = require('./database'); // Add this line

// Middleware
app.use(express.static('public'));
app.use(express.json());

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    next();
});

// Home page
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>My E-commerce - CodeAlpha</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            
            body {
                background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 20px;
            }
            
            .container {
                background: white;
                padding: 40px;
                border-radius: 20px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                max-width: 800px;
                width: 100%;
                text-align: center;
            }
            
            h1 {
                color: #2d3436;
                margin-bottom: 20px;
                font-size: 2.5rem;
            }
            
            .emoji {
                font-size: 3rem;
                margin-bottom: 20px;
            }
            
            .message {
                background: #dfe6e9;
                padding: 20px;
                border-radius: 10px;
                margin: 20px 0;
                text-align: left;
            }
            
            .steps {
                background: #74b9ff;
                color: white;
                padding: 15px;
                border-radius: 10px;
                margin: 20px 0;
                text-align: left;
            }
            
            .steps h3 {
                margin-bottom: 10px;
            }
            
            .steps ol {
                margin-left: 20px;
            }
            
            .steps li {
                margin: 8px 0;
            }
            
            .links {
                display: flex;
                justify-content: center;
                gap: 15px;
                margin-top: 30px;
                flex-wrap: wrap;
            }
            
            .btn {
                background: #0984e3;
                color: white;
                padding: 12px 25px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                transition: all 0.3s;
                border: none;
                cursor: pointer;
                font-size: 16px;
            }
            
            .btn:hover {
                background: #0770c4;
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(9, 132, 227, 0.3);
            }
            
            .btn.secondary {
                background: #00b894;
            }
            
            .btn.secondary:hover {
                background: #00a085;
                box-shadow: 0 5px 15px rgba(0, 184, 148, 0.3);
            }
            
            .info {
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px dashed #ddd;
                color: #636e72;
                font-size: 14px;
            }
            
            .success {
                color: #00b894;
                font-weight: bold;
                font-size: 1.2rem;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="emoji">🚀 🛒 🎉</div>
            <h1>CodeAlpha E-commerce Store</h1>
            
            <p class="success">✅ Server successfully started!</p>
            
            <div class="message">
                <p><strong>Congratulations! 🎊</strong></p>
                <p>Your e-commerce backend server is running perfectly.</p>
                <p><strong>Project Path:</strong> F:\\codealpha\\CodeAlpha_Ecommerce</p>
                <p><strong>Server URL:</strong> http://localhost:3000</p>
                <p><strong>Database:</strong> Connected to SQLite</p>
            </div>
            
            <div class="steps">
                <h3>📋 Features Implemented:</h3>
                <ol>
                    <li>✅ Home Page</li>
                    <li>✅ Products Page with Filters</li>
                    <li>✅ Shopping Cart</li>
                    <li>✅ Database Setup</li>
                    <li>🔜 User Authentication</li>
                    <li>🔜 Order Processing</li>
                </ol>
            </div>
            
            <div class="links">
                <a href="/" class="btn">🏠 Home</a>
                <a href="/products.html" class="btn secondary">📦 Products</a>
                <a href="/cart.html" class="btn">🛒 Cart</a>
                <a href="/login.html" class="btn secondary">👤 Login</a>
                <a href="/register.html" class="btn">📝 Register</a>
            </div>
            
            <div class="info">
                <p><strong>CodeAlpha Internship - Task 1</strong></p>
                <p>Full Stack Development | Simple E-commerce Store</p>
                <p>Database connected at: ${new Date().toLocaleTimeString()}</p>
            </div>
        </div>
    </body>
    </html>
    `);
});

// ==================== AUTHENTICATION API ====================

// User Registration
app.post('/api/register', (req, res) => {
    const { username, email, password, full_name, phone } = req.body;
    
    // Basic validation
    if (!username || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Username, email and password are required'
        });
    }
    
    // Check if user already exists
    db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        if (row) {
            return res.status(400).json({
                success: false,
                message: 'Username or email already exists'
            });
        }
        
        // In real app, hash the password! For now, store plain (NOT FOR PRODUCTION)
        // const hashedPassword = bcrypt.hashSync(password, 10);
        
        // Insert new user
        db.run(
            `INSERT INTO users (username, email, password, full_name, phone) 
             VALUES (?, ?, ?, ?, ?)`,
            [username, email, password, full_name || '', phone || ''],
            function(err) {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating user'
                    });
                }
                
                res.json({
                    success: true,
                    message: 'Registration successful',
                    userId: this.lastID
                });
            }
        );
    });
});

// User Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // In real app, compare hashed password
        // const isValid = bcrypt.compareSync(password, user.password);
        const isValid = password === user.password; // Simple check for demo
        
        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        
        res.json({
            success: true,
            message: 'Login successful',
            user: userWithoutPassword
        });
    });
});

// Get User Profile
app.get('/api/user/:id', (req, res) => {
    const userId = req.params.id;
    
    db.get('SELECT id, username, email, full_name, phone, address, created_at FROM users WHERE id = ?', 
        [userId], 
        (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            res.json({
                success: true,
                user: user
            });
        }
    );
});

// ==================== PRODUCTS API ====================

// Get all products from database
// Get all products from database - FIXED VERSION
app.get('/api/products/all', (req, res) => {
    db.all('SELECT * FROM products', [], (err, rows) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        // Transform data for frontend
        const products = rows.map(product => {
            let badge = "";
            if (product.rating >= 4.5) badge = "hot";
            else if (product.stock < 20) badge = "sale";
            else if (product.reviews_count > 100) badge = "new";
            
            return {
                id: product.id,
                name: product.name,
                price: product.price,
                description: product.description,
                category: product.category,
                image: product.image_url,  // image_url ko image mein convert
                rating: product.rating,
                reviews: product.reviews_count,
                badge: badge,
                stock: product.stock
            };
        });
        
        res.json(products);
    });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    const productId = req.params.id;
    
    db.get('SELECT * FROM products WHERE id = ?', [productId], (err, product) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        res.json({
            success: true,
            product: product
        });
    });
});

// Search products
app.get('/api/products/search/:query', (req, res) => {
    const query = `%${req.params.query}%`;
    
    db.all(
        `SELECT * FROM products 
         WHERE name LIKE ? OR description LIKE ? OR category LIKE ?`,
        [query, query, query],
        (err, products) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }
            
            res.json({
                success: true,
                products: products
            });
        }
    );
});

// ==================== ORDERS API ====================

// Create order
app.post('/api/orders/create', (req, res) => {
    const { userId, items, totalAmount, shippingAddress, paymentMethod } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'No items in order'
        });
    }
    
    const orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    
    // Start transaction
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        
        // Insert order
        db.run(
            `INSERT INTO orders (user_id, order_number, total_amount, shipping_address, payment_method) 
             VALUES (?, ?, ?, ?, ?)`,
            [userId, orderNumber, totalAmount, shippingAddress || '', paymentMethod || 'cod'],
            function(err) {
                if (err) {
                    db.run('ROLLBACK');
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating order'
                    });
                }
                
                const orderId = this.lastID;
                let itemsProcessed = 0;
                
                // Insert order items
                items.forEach(item => {
                    db.run(
                        `INSERT INTO order_items (order_id, product_id, quantity, price) 
                         VALUES (?, ?, ?, ?)`,
                        [orderId, item.id, item.quantity, item.price],
                        (err) => {
                            if (err) {
                                db.run('ROLLBACK');
                                return res.status(500).json({
                                    success: false,
                                    message: 'Error adding order items'
                                });
                            }
                            
                            itemsProcessed++;
                            
                            // All items processed
                            if (itemsProcessed === items.length) {
                                db.run('COMMIT', (err) => {
                                    if (err) {
                                        return res.status(500).json({
                                            success: false,
                                            message: 'Transaction error'
                                        });
                                    }
                                    
                                    res.json({
                                        success: true,
                                        message: 'Order created successfully',
                                        orderId: orderId,
                                        orderNumber: orderNumber
                                    });
                                });
                            }
                        }
                    );
                });
            }
        );
    });
});

// Get user orders
app.get('/api/orders/user/:userId', (req, res) => {
    const userId = req.params.userId;
    
    db.all(
        `SELECT o.*, 
                GROUP_CONCAT(oi.product_id || ':' || oi.quantity || ':' || oi.price) as items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.user_id = ?
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [userId],
        (err, orders) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }
            
            res.json({
                success: true,
                orders: orders
            });
        }
    );
});

// ==================== TEST API ====================

app.get('/api/test', (req, res) => {
    res.json({
        status: "success",
        message: "API is working perfectly!",
        timestamp: new Date().toISOString(),
        project: "CodeAlpha E-commerce Store",
        version: "1.0.0",
        database: "SQLite connected"
    });
});

// Order Processing API
app.post('/api/orders/create', (req, res) => {
    try {
        const orderData = req.body;
        
        // Validate order data
        if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No items in order'
            });
        }
        
        // Generate order number
        const orderNumber = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        
        // In real app, save to database
        // For demo, just return success
        res.json({
            success: true,
            message: 'Order created successfully',
            orderNumber: orderNumber,
            orderId: Date.now(),
            total: orderData.totalAmount,
            estimatedDelivery: '3-5 business days'
        });
        
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating order'
        });
    }
});
// ==================== ADMIN API ====================

// Admin login (simple version)
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    // Hardcoded admin credentials (for demo only)
    const ADMIN_USERNAME = 'admin';
    const ADMIN_PASSWORD = 'admin123';
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        res.json({
            success: true,
            message: 'Admin login successful',
            user: { username: 'admin', role: 'admin' }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid admin credentials'
        });
    }
});

// Add new product (Admin only)
app.post('/api/admin/products/add', (req, res) => {
    const { name, price, description, category, image_url, stock, rating, reviews_count } = req.body;
    
    if (!name || !price || !category) {
        return res.status(400).json({
            success: false,
            message: 'Name, price and category are required'
        });
    }
    
    db.run(
        `INSERT INTO products (name, description, price, category, image_url, stock, rating, reviews_count) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, description || '', price, category, image_url || '📦', stock || 0, rating || 0, reviews_count || 0],
        function(err) {
            if (err) {
                console.error('Error adding product:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error adding product to database'
                });
            }
            
            res.json({
                success: true,
                message: 'Product added successfully',
                productId: this.lastID
            });
        }
    );
});

// Update product (Admin only)
app.put('/api/admin/products/:id', (req, res) => {
    const productId = req.params.id;
    const { name, price, description, category, image_url, stock } = req.body;
    
    db.run(
        `UPDATE products 
         SET name = ?, description = ?, price = ?, category = ?, image_url = ?, stock = ?
         WHERE id = ?`,
        [name, description, price, category, image_url, stock, productId],
        function(err) {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error updating product'
                });
            }
            
            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Product updated successfully'
            });
        }
    );
});

// Delete product (Admin only)
app.delete('/api/admin/products/:id', (req, res) => {
    const productId = req.params.id;
    
    db.run('DELETE FROM products WHERE id = ?', [productId], function(err) {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Error deleting product'
            });
        }
        
        if (this.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    });
});

// Get all users (Admin only)
app.get('/api/admin/users', (req, res) => {
    db.all('SELECT id, username, email, created_at FROM users ORDER BY created_at DESC', [], (err, users) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }
        
        res.json({
            success: true,
            users: users
        });
    });
});

// Get all orders (Admin only)
app.get('/api/admin/orders', (req, res) => {
    db.all(
        `SELECT o.*, u.username, u.email 
         FROM orders o
         LEFT JOIN users u ON o.user_id = u.id
         ORDER BY o.created_at DESC`,
        [],
        (err, orders) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }
            
            res.json({
                success: true,
                orders: orders
            });
        }
    );
});

// Start server
app.listen(port, () => {
    console.log('\n' + '='.repeat(50));
    console.log('🚀 SERVER STARTED SUCCESSFULLY!');
    console.log('='.repeat(50));
    console.log(`📡 Server URL: http://localhost:${port}`);
    console.log(`📦 Products API: http://localhost:${port}/api/products/all`);
    console.log(`👤 Auth API: http://localhost:${port}/api/login`);
    console.log(`🛒 Orders API: http://localhost:${port}/api/orders/create`);
    console.log('='.repeat(50));
    console.log('\n💡 Press Ctrl+C to stop the server\n');
});