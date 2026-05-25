const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/dashboard', reportController.getDashboardReports);
router.put('/customer/:id', reportController.manageCustomer);

module.exports = router;