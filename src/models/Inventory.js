const { executeQuery } = require('../database/connection');

// Inventory model functions
const InventoryModel = {
  // Create a new product
  async create(productData) {
    const { product_id, product_name, description, price, stock_quantity, category, sku } = productData;
    
    const query = `INSERT INTO inventory (product_id, product_name, description, price, stock_quantity, category, sku) 
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [product_id, product_name, description, price, stock_quantity, category, sku];
    
    await executeQuery(query, params);
    return await this.getById(product_id);
  },
  
  // Get product by ID
  async getById(product_id) {
    const query = 'SELECT * FROM inventory WHERE product_id = ?';
    const [product] = await executeQuery(query, [product_id]);
    return product;
  },
  
  // Get all products with pagination and filtering
  async getAll(page = 1, limit = 10, category = null, search = null) {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM inventory';
    let params = [];
    let conditions = [];
    
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    
    if (search) {
      conditions.push('(product_name LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY created_at DESC  LIMIT ? OFFSET ?';
    params.push(limit, offset);
    console.log({query, params});
    const products = await executeQuery(query, params);
    
    // Get count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM inventory';
    let countParams = [];
    
    if (conditions.length > 0) {
      countQuery += ' WHERE ' + conditions.join(' AND ');
      countParams = params.slice(0, -2); // Remove limit and offset
    }
    
    const [countResult] = await executeQuery(countQuery, countParams);
    const total = countResult.total;
    
    return {
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },
  
  // Update product
  async update(product_id, updateData) {
    const allowedFields = ['product_name', 'description', 'price', 'stock_quantity', 'category', 'sku'];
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
    
    params.push(product_id);
    const query = `UPDATE inventory SET ${updates.join(', ')} WHERE product_id = ?`;
    
    const result = await executeQuery(query, params);
    
    if (result.affectedRows === 0) {
      throw new Error('Product not found');
    }
    
    return await this.getById(product_id);
  },
  
  // Update stock quantity
  async updateStock(product_id, quantity_change, operation = 'add') {
    const query = operation === 'add' 
      ? 'UPDATE inventory SET stock_quantity = stock_quantity + ? WHERE product_id = ?'
      : 'UPDATE inventory SET stock_quantity = stock_quantity - ? WHERE product_id = ?';
    
    const result = await executeQuery(query, [quantity_change, product_id]);
    
    if (result.affectedRows === 0) {
      throw new Error('Product not found');
    }
    
    return await this.getById(product_id);
  },
  
  // Delete product
  async delete(product_id) {
    const query = 'DELETE FROM inventory WHERE product_id = ?';
    const result = await executeQuery(query, [product_id]);
    
    if (result.affectedRows === 0) {
      throw new Error('Product not found');
    }
    
    return { message: 'Product deleted successfully' };
  },
  
  // Get low stock products
  async getLowStock(threshold = 10) {
    const query = 'SELECT * FROM inventory WHERE stock_quantity <= ? ORDER BY stock_quantity ASC';
    return await executeQuery(query, [threshold]);
  },
  
  // Get categories
  async getCategories() {
    const query = 'SELECT DISTINCT category FROM inventory WHERE category IS NOT NULL ORDER BY category';
    const results = await executeQuery(query);
    return results.map(row => row.category);
  }
};

module.exports = InventoryModel;
