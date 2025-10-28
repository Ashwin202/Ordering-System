const Joi = require('joi');

// Order validation schemas
const orderItemSchema = Joi.object({
  product_id: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required()
});

const createOrderSchema = Joi.object({
  customer_id: Joi.string().required(),
  customer_name: Joi.string().min(2).max(255).required(),
  customer_email: Joi.string().email().required(),
  items: Joi.array().items(orderItemSchema).min(1).required(),
  shipping_address: Joi.string().min(10).required(),
  billing_address: Joi.string().optional(),
  payment_method: Joi.string().optional()
});

const updateOrderSchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled').optional(),
  payment_status: Joi.string().valid('pending', 'paid', 'failed', 'refunded').optional(),
  shipping_address: Joi.string().min(10).optional(),
  billing_address: Joi.string().optional()
});

// Inventory validation schemas
const createInventorySchema = Joi.object({
  product_id: Joi.string().required(),
  product_name: Joi.string().min(2).max(255).required(),
  description: Joi.string().optional(),
  price: Joi.number().positive().precision(2).required(),
  stock_quantity: Joi.number().integer().min(0).required(),
  category: Joi.string().optional(),
  sku: Joi.string().optional()
});

const updateInventorySchema = Joi.object({
  product_name: Joi.string().min(2).max(255).optional(),
  description: Joi.string().optional(),
  price: Joi.number().positive().precision(2).optional(),
  stock_quantity: Joi.number().integer().min(0).optional(),
  category: Joi.string().optional(),
  sku: Joi.string().optional()
});

// Validation middleware
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => detail.message)
      });
    }
    req.validatedData = value;
    next();
  };
};

module.exports = {
  createOrderSchema,
  updateOrderSchema,
  createInventorySchema,
  updateInventorySchema,
  validateRequest
};

