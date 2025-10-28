const express = require('express');
const InventoryModel = require('../models/Inventory');
const { createInventorySchema, updateInventorySchema, validateRequest } = require('../utils/validation');

const router = express.Router();

// Create a new product
router.post('/', validateRequest(createInventorySchema), async (req, res) => {
  try {
    const product = await InventoryModel.create(req.validatedData);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get all products with pagination, filtering, and search
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category || null;
    const search = req.query.search || null;
    console.log({page, limit, category, search});
    const result = await InventoryModel.getAll(page, limit, category, search);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// Get product by ID
router.get('/:product_id', async (req, res) => {
  try {
    const product = await InventoryModel.getById(req.params.product_id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
});

// Update product
router.put('/:product_id', validateRequest(updateInventorySchema), async (req, res) => {
  try {
    const product = await InventoryModel.update(req.params.product_id, req.validatedData);
    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update stock quantity
router.patch('/:product_id/stock', async (req, res) => {
  try {
    const { quantity_change, operation = 'add' } = req.body;
    
    if (!quantity_change || typeof quantity_change !== 'number' || quantity_change <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity_change is required'
      });
    }
    
    if (!['add', 'subtract'].includes(operation)) {
      return res.status(400).json({
        success: false,
        message: 'Operation must be either "add" or "subtract"'
      });
    }
    
    const product = await InventoryModel.updateStock(req.params.product_id, quantity_change, operation);
    res.json({
      success: true,
      message: `Stock ${operation === 'add' ? 'added' : 'subtracted'} successfully`,
      data: product
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete product
router.delete('/:product_id', async (req, res) => {
  try {
    const result = await InventoryModel.delete(req.params.product_id);
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
});

// Get low stock products
router.get('/alerts/low-stock', async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    const products = await InventoryModel.getLowStock(threshold);
    
    res.json({
      success: true,
      data: {
        products,
        threshold,
        count: products.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch low stock products',
      error: error.message
    });
  }
});

// Get all categories
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await InventoryModel.getCategories();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

module.exports = router;
