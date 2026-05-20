/**
 * Product Routes
 * Handles all product related routes
 */

const express = require('express');

function createProductRoutes(productController) {
  const router = express.Router();

  /**
   * POST /products
   * Create a new product
   */
  router.post('/products', (req, res) => {
    productController.createProduct(req, res);
  });

  /**
   * GET /products
   * List products with pagination
   */
  router.get('/products', (req, res) => {
    productController.listProducts(req, res);
  });

  /**
   * GET /products/:id
   * Get full product details
   */
  router.get('/products/:id', (req, res) => {
    const { id } = req.params;
    
    // Check if this is a media request
    if (req.path.endsWith('/media')) {
      // This will be handled by the media route
      res.status(404).json({ error: 'Not found' });
    } else {
      productController.getProduct(req, res);
    }
  });

  /**
   * POST /products/:id/media
   * Add media to a product
   */
  router.post('/products/:id/media', (req, res) => {
    productController.addMedia(req, res);
  });

  return router;
}

module.exports = createProductRoutes;
