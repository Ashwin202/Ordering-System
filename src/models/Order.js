const { executeQuery, executeTransaction } = require('../database/connection');

// Order model functions
const OrderModel = {
  // Create a new order
  async create(orderData) {
    const { customer_id, customer_name, customer_email, items, shipping_address, billing_address, payment_method } = orderData;
    
    // Generate unique order ID
    const order_id = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Calculate total amount
    let total_amount = 0;
    const orderItems = [];
    
    for (const item of items) {
      // Get product details
      const productQuery = 'SELECT product_id, product_name, price, stock_quantity FROM inventory WHERE product_id = ?';
      const [product] = await executeQuery(productQuery, [item.product_id]);
      
      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }
      
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for product ${product.product_name}. Available: ${product.stock_quantity}`);
      }
      
      const unit_price = product.price;
      const total_price = unit_price * item.quantity;
      total_amount += total_price;
      
      orderItems.push({
        order_id,
        product_id: item.product_id,
        product_name: product.product_name,
        quantity: item.quantity,
        unit_price,
        total_price
      });
    }
    
    // Execute transaction
    const queries = [
      {
        query: `INSERT INTO orders (order_id, customer_id, customer_name, customer_email, total_amount, shipping_address, billing_address, payment_method) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [order_id, customer_id, customer_name, customer_email, total_amount, shipping_address, billing_address, payment_method]
      }
    ];
    
    // Add order items
    for (const item of orderItems) {
      queries.push({
        query: `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) 
                VALUES (?, ?, ?, ?, ?, ?)`,
        params: [item.order_id, item.product_id, item.product_name, item.quantity, item.unit_price, item.total_price]
      });
      
      // Update inventory
      queries.push({
        query: 'UPDATE inventory SET stock_quantity = stock_quantity - ? WHERE product_id = ?',
        params: [item.quantity, item.product_id]
      });
    }
    
    await executeTransaction(queries);
    
    // Return created order with items
    return await this.getById(order_id);
  },
  
  // Get order by ID
  async getById(order_id) {
    const orderQuery = 'SELECT * FROM orders WHERE order_id = ?';
    const [order] = await executeQuery(orderQuery, [order_id]);
    
    if (!order) {
      return null;
    }
    
    const itemsQuery = 'SELECT * FROM order_items WHERE order_id = ?';
    const items = await executeQuery(itemsQuery, [order_id]);
    
    return { ...order, items };
  },
  
  // Get all orders with pagination
  async getAll(page = 1, limit = 10, status = null) {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM orders';
    let params = [];
    
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    
    const orders = await executeQuery(query, params);
    
    // Get count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM orders';
    let countParams = [];
    
    if (status) {
      countQuery += ' WHERE status = ?';
      countParams.push(status);
    }
    
    const [countResult] = await executeQuery(countQuery, countParams);
    const total = countResult.total;
    
    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },
  
  // Update order
  async update(order_id, updateData) {
    const allowedFields = ['status', 'payment_status', 'shipping_address', 'billing_address'];
    const updates = [];
    const params = [];
    
    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    }
    
    if (updates.length === 0) {
      throw new Error('No valid fields to update');
    }
    
    params.push(order_id);
    const query = `UPDATE orders SET ${updates.join(', ')} WHERE order_id = ?`;
    
    const result = await executeQuery(query, params);
    
    if (result.affectedRows === 0) {
      throw new Error('Order not found');
    }
    
    return await this.getById(order_id);
  },
  
  // Delete order
  async delete(order_id) {
    const query = 'DELETE FROM orders WHERE order_id = ?';
    const result = await executeQuery(query, [order_id]);
    
    if (result.affectedRows === 0) {
      throw new Error('Order not found');
    }
    
    return { message: 'Order deleted successfully' };
  }
};

module.exports = OrderModel;
