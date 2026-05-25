const db = require('../config/db');

// Requirement 1: Add product with price, category, and quantity
exports.addProduct = async (req, res) => {
    try {
        const { name, category, price, quantity } = req.body;
        const [result] = await db.query(
            'INSERT INTO products (name, category, price, quantity) VALUES (?, ?, ?, ?)',
            [name, category, price, quantity]
        );
        res.status(201).json({ message: 'Product added successfully', productId: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Requirement 2 & 4: Search, Filter, and Sort Products
exports.searchAndFilterProducts = async (req, res) => {
    try {
        const { search, minPrice, maxPrice, category, minQuantity, sortBy, order } = req.query;
        
        let query = 'SELECT * FROM products WHERE 1=1';
        let queryParams = [];

        // Search Criteria
        if (search) {
            query += ' AND name LIKE ?';
            queryParams.push(`%${search}%`);
        }
        if (category) {
            query += ' AND category = ?';
            queryParams.push(category);
        }
        if (minPrice) {
            query += ' AND price >= ?';
            queryParams.push(Number(minPrice));
        }
        if (maxPrice) {
            query += ' AND price <= ?';
            queryParams.push(Number(maxPrice));
        }
        if (minQuantity) {
            query += ' AND quantity >= ?';
            queryParams.push(Number(minQuantity));
        }

        // Requirement 4: Sorting (Validating allowed columns to prevent SQL injection)
        const allowedSortColumns = ['price', 'quantity', 'name', 'created_at'];
        const sortColumn = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
        const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
        
        query += ` ORDER BY ${sortColumn} ${sortOrder}`;

        const [products] = await db.query(query, queryParams);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};