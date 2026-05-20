/**
 * Main Server File (MVC Architecture)
 * Initializes Express app, models, controllers, and routes
 */

const express = require('express');
const path = require('path');

// Import Models
const RateLimiterModel = require('./src/models/RateLimiterModel');
const ProductModel = require('./src/models/ProductModel');

// Import Controllers
const RateLimiterController = require('./src/controllers/RateLimiterController');
const ProductController = require('./src/controllers/ProductController');

// Import Routes
const createRateLimiterRoutes = require('./src/routes/rateLimiterRoutes');
const createProductRoutes = require('./src/routes/productRoutes');

// Import Middleware
const errorHandler = require('./src/middleware/errorHandler');

// Initialize Express App
const app = express();
const PORT = 8080;

// ============================================================================
// INITIALIZATION
// ============================================================================

// Initialize Models (shared singleton instances)
const rateLimiterModel = new RateLimiterModel(60000, 5); // 1 minute window, 5 max requests
const productModel = new ProductModel();

// Initialize Controllers
const rateLimiterController = new RateLimiterController(rateLimiterModel);
const productController = new ProductController(productModel);

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Body parsing middleware
app.use(express.json());

// Serve frontend static assets
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================================
// ROUTES
// ============================================================================

// Part 1: Rate Limiting API Routes
const rateLimiterRouter = createRateLimiterRoutes(rateLimiterController);
app.use('/', rateLimiterRouter);

// Part 2: Product Catalog Routes
const productRouter = createProductRoutes(productController);
app.use('/', productRouter);

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found'
  });
});

// Error Handler Middleware
app.use(errorHandler);

// ============================================================================
// SERVER STARTUP
// ============================================================================

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`Server starting on http://localhost:${PORT}`);
  console.log(`${'='.repeat(70)}`);
  console.log(`Part 1 - Rate Limited API (MVC):`);
  console.log(`  - POST /request`);
  console.log(`  - GET /stats`);
  console.log(`Part 2 - Product Catalog (MVC):`);
  console.log(`  - POST /products`);
  console.log(`  - GET /products`);
  console.log(`  - GET /products/{id}`);
  console.log(`  - POST /products/{id}/media`);
  console.log(`${'='.repeat(70)}\n`);
});

module.exports = app;
