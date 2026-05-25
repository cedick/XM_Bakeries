const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.post('/add', productController.addProduct);
router.get('/search', productController.searchAndFilterProducts);

module.exports = router;