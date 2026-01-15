// database.js - SQLite database setup
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const dbPath = path.join(__dirname, 'database.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Database connection error:', err.message);
    } else {
        console.log('✅ Connected to SQLite database');
        createTables();
    }
});

// Create tables
function createTables() {
    // Users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            full_name TEXT,
            phone TEXT,
            address TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creating users table:', err.message);
        } else {
            console.log('✅ Users table ready');
        }
    });

    // Products table
    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            price REAL NOT NULL,
            category TEXT,
            image_url TEXT,
            stock INTEGER DEFAULT 0,
            rating REAL DEFAULT 0,
            reviews_count INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creating products table:', err.message);
        } else {
            console.log('✅ Products table ready');
            insertSampleProducts();
        }
    });

    // Orders table
    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            order_number TEXT UNIQUE,
            total_amount REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            shipping_address TEXT,
            payment_method TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creating orders table:', err.message);
        } else {
            console.log('✅ Orders table ready');
        }
    });

    // Order items table
    db.run(`
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            product_id INTEGER,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creating order_items table:', err.message);
        } else {
            console.log('✅ Order items table ready');
        }
    });
}

// Insert sample products
function insertSampleProducts() {
    const sampleProducts = [
        {
            name: "Premium Laptop",
            description: "High performance laptop for developers and gamers",
            price: 999.99,
            category: "electronics",
            image_url: "💻",
            stock: 15,
            rating: 4.5,
            reviews_count: 128
        },
        {
            name: "Wireless Mouse",
            description: "Ergonomic wireless mouse with precision tracking",
            price: 19.99,
            category: "electronics",
            image_url: "🖱️",
            stock: 42,
            rating: 4.2,
            reviews_count: 56
        },
        {
            name: "Mechanical Keyboard",
            description: "RGB mechanical keyboard with customizable keys",
            price: 49.99,
            category: "electronics",
            image_url: "⌨️",
            stock: 28,
            rating: 4.7,
            reviews_count: 89
        },
        {
            name: "Smartphone",
            description: "Latest smartphone with amazing camera features",
            price: 699.99,
            category: "electronics",
            image_url: "📱",
            stock: 10,
            rating: 4.4,
            reviews_count: 203
        },
        {
            name: "Headphones",
            description: "Noise cancelling wireless headphones",
            price: 79.99,
            category: "electronics",
            image_url: "🎧",
            stock: 35,
            rating: 4.6,
            reviews_count: 167
        },
        {
            name: "T-Shirt",
            description: "100% Cotton premium t-shirt",
            price: 24.99,
            category: "clothing",
            image_url: "👕",
            stock: 100,
            rating: 4.3,
            reviews_count: 45
        },
        {
            name: "JavaScript Book",
            description: "Complete guide to modern JavaScript",
            price: 29.99,
            category: "books",
            image_url: "📘",
            stock: 25,
            rating: 4.8,
            reviews_count: 78
        },
        {
            name: "Coffee Maker",
            description: "Automatic coffee maker with timer",
            price: 89.99,
            category: "home",
            image_url: "☕",
            stock: 18,
            rating: 4.1,
            reviews_count: 34
        }
    ];

    // Check if products already exist
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        if (err) {
            console.error('❌ Error checking products:', err.message);
            return;
        }

        if (row.count === 0) {
            console.log('📦 Inserting sample products...');
            
            const stmt = db.prepare(`
                INSERT INTO products 
                (name, description, price, category, image_url, stock, rating, reviews_count) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `);

            sampleProducts.forEach(product => {
                stmt.run([
                    product.name,
                    product.description,
                    product.price,
                    product.category,
                    product.image_url,
                    product.stock,
                    product.rating,
                    product.reviews_count
                ], (err) => {
                    if (err) {
                        console.error('❌ Error inserting product:', err.message);
                    }
                });
            });

            stmt.finalize();
            console.log('✅ Sample products inserted');
        }
    });
}

// Export database connection
module.exports = db;