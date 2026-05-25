const db = require('../config/db');

// Place Remote Order & Update Stock Level dynamically
exports.placeOrder = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const { customer_id, items, delivery_location } = req.body; // items = [{product_id, quantity}]

        let totalAmount = 0;
        
        // Loop through items to calculate total cost and verify inventory levels
        for (let item of items) {
            const [product] = await connection.query('SELECT price, quantity FROM products WHERE id = ?', [item.product_id]);
            if (product.length === 0 || product[0].quantity < item.quantity) {
                throw new Error(`Product ID ${item.product_id} is out of stock or insufficient.`);
            }
            totalAmount += product[0].price * item.quantity;
            item.price_at_purchase = product[0].price;
        }

        // Insert into Orders Table
        const [orderResult] = await connection.query(
            'INSERT INTO orders (customer_id, total_amount, delivery_location) VALUES (?, ?, ?)',
            [customer_id, totalAmount, delivery_location]
        );
        const orderId = orderResult.insertId;

        // Insert Order Items & Deduct Inventory (Requirement 5 Integration)
        for (let item of items) {
            await connection.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.price_at_purchase]
            );

            await connection.query(
                'UPDATE products SET quantity = quantity - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        await connection.commit();
        res.status(201).json({ message: 'Order placed remotely successfully!', orderId });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        connection.release();
    }
};

// Track delivery status/location
exports.trackDelivery = async (req, res) => {
    try {
        const { id } = req.params;
        const [order] = await db.query('SELECT id, status, delivery_location FROM orders WHERE id = ?', [id]);
        if (order.length === 0) return res.status(404).json({ message: 'Order not found' });
        res.status(200).json(order[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// View previously placed orders
exports.getCustomerOrders = async (req, res) => {
    try {
        const { customerId } = req.params;
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE customer_id = ? ORDER BY order_date DESC', 
            [customerId]
        );
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};