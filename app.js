 const express = require('express');
const path = require('path');
const db = require('./config/db');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Core API endpoints connection paths
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reportRoutes = require('./routes/reportRoutes');

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reports', reportRoutes);

// View Route: Storefront Dashboard Layout
app.get('/', async (req, res) => {
    try {
        const { search, category, sortBy } = req.query;
        let query = 'SELECT * FROM products WHERE 1=1';
        let params = [];

        if (search) { query += ' AND name LIKE ?'; params.push(`%${search}%`); }
        if (category) { query += ' AND category = ?'; params.push(category); }
        
        const allowedSort = ['price', 'quantity'];
        const sortColumn = allowedSort.includes(sortBy) ? sortBy : 'id';
        query += ` ORDER BY ${sortColumn} ASC`;

        const [products] = await db.query(query, params);
        res.render('index', { products });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// View Route: Administration Operations Dashboard Control Layout
app.get('/admin', async (req, res) => {
    try {
        const [salesData] = await db.query('SELECT COUNT(id) as total_orders, SUM(total_amount) as total_revenue FROM orders');
        const [products] = await db.query('SELECT * FROM products');
        const [customers] = await db.query('SELECT * FROM users WHERE role="customer"');
        
        res.render('admin', { salesReport: salesData[0], products, customers });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Safe Port definition to fix your EADDRINUSE error
const PORT = 4000;
app.listen(PORT, () => {
    console.log(`XM Bakery successfully running on port http://localhost:${PORT}`);
});