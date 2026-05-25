const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/place', orderController.placeOrder);
router.get('/track/:id', orderController.trackDelivery);
router.get('/customer/:customerId', orderController.getCustomerOrders);

module.exports = router;