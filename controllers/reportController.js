const db = require('../config/db');

// Automated Sales and Stock Level Reports
exports.getDashboardReports = async (req, res) => {
    try {
        // Total revenue and sales count
        const [salesData] = await db.query(
            'SELECT COUNT(id) as total_orders, SUM(total_amount) as total_revenue FROM orders'
        );

        // Inventory levels (Highlights products that need a restock)
        const [inventoryLevels] = await db.query(
            'SELECT id, name, category, quantity, CASE WHEN quantity < 10 THEN "Low Stock" ELSE "In Stock" END as status FROM products'
        );

        res.status(200).json({
            salesReport: salesData[0],
            inventoryReport: inventoryLevels
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Real-Time Customer Profile Management
exports.manageCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role } = req.body;
        
        await db.query(
            'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
            [name, email, role, id]
        );
        res.status(200).json({ message: 'Customer information updated successfully.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};