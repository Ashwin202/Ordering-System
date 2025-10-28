const express = require('express');
const OrderModel = require('../models/Order');
const { createOrderSchema, updateOrderSchema, validateRequest } = require('../utils/validation');
const { executeQuery } = require('../database/connection');

const router = express.Router();

// Create a new order
router.post('/', validateRequest(createOrderSchema), async (req, res) => {
  try {
    const order = await OrderModel.create(req.validatedData);
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get all orders with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || null;
    
    const result = await OrderModel.getAll(page, limit, status);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
});

// Get order by ID
router.get('/:order_id', async (req, res) => {
  try {
    const order = await OrderModel.getById(req.params.order_id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message
    });
  }
});

// Update order
router.put('/:order_id', validateRequest(updateOrderSchema), async (req, res) => {
  try {
    const order = await OrderModel.update(req.params.order_id, req.validatedData);
    res.json({
      success: true,
      message: 'Order updated successfully',
      data: order
    });
  } catch (error) {
    if (error.message === 'Order not found') {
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

// Delete order
router.delete('/:order_id', async (req, res) => {
  try {
    const result = await OrderModel.delete(req.params.order_id);
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    if (error.message === 'Order not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to delete order',
      error: error.message
    });
  }
});

// Get orders by customer ID
router.get('/customer/:customer_id', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const query = 'SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    const orders = await executeQuery(query, [req.params.customer_id, limit, offset]);
    
    // Get count
    const countQuery = 'SELECT COUNT(*) as total FROM orders WHERE customer_id = ?';
    const [countResult] = await executeQuery(countQuery, [req.params.customer_id]);
    const total = countResult.total;
    
    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer orders',
      error: error.message
    });
  }
});

module.exports = router;
