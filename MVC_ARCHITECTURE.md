# MVC Architecture Guide

This document provides a detailed explanation of the MVC pattern used in this backend.

## MVC Pattern Overview

The **Model-View-Controller (MVC)** pattern separates an application into three interconnected components:

1. **Model**: Encapsulates data and business logic
2. **View**: Presents data to the user (in this case, JSON responses)
3. **Controller**: Handles user input (HTTP requests) and coordinates between Model and View

## Layer-by-Layer Breakdown

### 1. Models (`src/models/`)

**Purpose**: Pure business logic and data management. Models are completely independent of the HTTP layer.

#### RateLimiterModel

```javascript
class RateLimiterModel {
  isAllowed(userId)     // Check if request is allowed
  getStats()            // Get rate limiting statistics
  reset()               // Clear all data (testing)
}
```

**Responsibilities**:
- Track user rate limit windows
- Count accepted/rejected requests
- Provide statistics

**No knowledge of**:
- HTTP status codes
- Request/response objects
- Express middleware

#### ProductModel

```javascript
class ProductModel {
  createProduct(product)         // Add new product
  getProduct(productId)          // Retrieve product details
  listProducts(limit, offset)    // Paginated list
  addMedia(productId, urls)      // Append media to product
  deleteProduct(productId)       // Remove product
}
```

**Responsibilities**:
- Store products in Maps
- Enforce unique SKU constraint
- Handle pagination logic
- Manage media URLs

**No knowledge of**:
- HTTP validation
- Request formats
- Status codes

### 2. Controllers (`src/controllers/`)

**Purpose**: Handle HTTP logic and orchestrate Models.

#### RateLimiterController

```javascript
class RateLimiterController {
  submitRequest(req, res)  // POST /request
  getStats(req, res)       // GET /stats
}
```

**Responsibilities**:
- Validate request body
- Call appropriate Model methods
- Handle HTTP response formatting
- Manage HTTP status codes

**Flow Example - submitRequest()**:
```
1. Extract user_id and payload from req.body
2. Validate user_id (not empty)
3. Call rateLimiterModel.isAllowed(user_id)
4. If allowed:
   - Return 201 with success response
5. If not allowed:
   - Return 429 with error message
```

#### ProductController

```javascript
class ProductController {
  createProduct(req, res)  // POST /products
  listProducts(req, res)   // GET /products
  getProduct(req, res)     // GET /products/{id}
  addMedia(req, res)       // POST /products/{id}/media
}
```

**Responsibilities**:
- Validate all user inputs (name, SKU, URLs)
- Call ProductModel methods
- Handle edge cases (duplicate SKU, not found)
- Return appropriate status codes and error messages

**Flow Example - createProduct()**:
```
1. Validate name (not empty)
2. Validate SKU (not empty, unique)
3. Validate image_urls (valid URLs, max 20)
4. Validate video_urls (valid URLs, max 20)
5. Call productModel.createProduct()
6. Return 201 with created product
   OR
   Return 409 for duplicate SKU
   OR
   Return 400 for validation errors
```

### 3. Routes (`src/routes/`)

**Purpose**: Map HTTP paths to controller methods. Routes are thin and declarative.

#### Typical Route Pattern

```javascript
router.post('/products', (req, res) => {
  productController.createProduct(req, res);
});
```

**Responsibilities**:
- Define HTTP method (GET, POST, etc.)
- Define URL path
- Map to controller method

**No business logic here** - routes just wire up controllers to paths.

### 4. Utilities (`src/utils/`)

**Purpose**: Shared functions used by multiple components.

#### validators.js

```javascript
validateURLs(urls)           // Check URL format
validateProductName(name)    // Check name is not empty
validateSKU(sku)            // Check SKU is not empty
validatePagination(limit, offset)  // Normalize pagination params
```

**Used by**: Controllers and Models

**Benefit**: Validation logic is centralized and reusable.

#### response.js

```javascript
sendSuccess(res, statusCode, data)    // Send successful JSON
sendError(res, statusCode, error)     // Send error JSON
```

**Used by**: Controllers

**Benefit**: Consistent response formatting.

### 5. Middleware (`src/middleware/`)

**Purpose**: Global request/response processing.

#### errorHandler.js

```javascript
function errorHandler(err, req, res, next)
```

**Responsibilities**:
- Catch unhandled exceptions
- Log errors
- Return 500 response

**Used by**: Express error handling mechanism.

## Data Flow Example: Creating a Product

```
Client sends POST /products with JSON body
    ↓
Express Router matches route
    ↓
productRoutes.js calls productController.createProduct(req, res)
    ↓
ProductController:
  - Extract name, sku, image_urls, video_urls from req.body
  - Validate name using validators.validateProductName()
  - Validate SKU using validators.validateSKU()
  - Validate URLs using validators.validateURLs()
  ↓
ProductModel.createProduct():
  - Check SKU uniqueness in skuIndex Map
  - Generate unique ID
  - Store in products Map
  - Return new product with ID and timestamp
  ↓
ProductController:
  - Call response.sendSuccess(res, 201, product)
  ↓
response.js:
  - Call res.status(201).json(product)
  ↓
Client receives 201 with product JSON
```

## Benefits of MVC Architecture

### 1. Separation of Concerns
- **Models** don't care about HTTP
- **Controllers** don't care about business rules
- **Routes** don't care about validation

### 2. Testability
```javascript
// Test Model directly without HTTP
const model = new ProductModel();
const product = model.createProduct({ name: 'Test', sku: 'SKU-1' });
assert(product.id === 'prod_1');

// Test Controller with mock Model
const mockModel = { getProduct: () => ({ id: 'prod_1', name: 'Test' }) };
const controller = new ProductController(mockModel);
// Can test HTTP behavior without database
```

### 3. Reusability
- Models can be used by multiple controllers
- Controllers can be used with different routes
- Validators are shared across the app
- Response helpers provide consistent formatting

### 4. Maintainability
- Clear location for each type of logic
- Easy to find and fix bugs
- Easy to add new features
- Easy to refactor one layer without affecting others

### 5. Scalability
- Easy to add new endpoints (create new route + controller method)
- Easy to split into multiple files (one controller per file)
- Easy to add new models
- Easy to transition to database (update Model, Controllers stay same)

## Extending the Application

### Adding a New Endpoint

1. **Add Model Method** (if needed)
```javascript
// src/models/ProductModel.js
searchProducts(query) {
  // Search logic
}
```

2. **Add Controller Method**
```javascript
// src/controllers/ProductController.js
searchProducts(req, res) {
  const { q } = req.query;
  const results = this.productModel.searchProducts(q);
  sendSuccess(res, 200, results);
}
```

3. **Add Route**
```javascript
// src/routes/productRoutes.js
router.get('/products/search', (req, res) => {
  productController.searchProducts(req, res);
});
```

### Adding a New Validation Rule

1. **Add Validator Function**
```javascript
// src/utils/validators.js
function validateDescription(description) {
  if (!description || description.length > 1000) {
    return { valid: false, error: 'Description max 1000 chars' };
  }
  return { valid: true };
}
```

2. **Use in Controller**
```javascript
// src/controllers/ProductController.js
const descValidation = validateDescription(description);
if (!descValidation.valid) {
  return sendError(res, 400, descValidation.error);
}
```

## Testing Strategy

### Unit Test Model
```javascript
const model = new ProductModel();

// Test create
const product = model.createProduct({
  name: 'Widget',
  sku: 'W-001',
  image_urls: ['https://example.com/img.jpg'],
  video_urls: []
});
assert(product.id === 'prod_1');

// Test duplicate SKU
try {
  model.createProduct({ name: 'Widget2', sku: 'W-001' });
  assert(false, 'Should throw');
} catch(e) {
  assert(e.message === 'duplicate_sku');
}

// Test list
const list = model.listProducts(10, 0);
assert(list.products.length === 1);
assert(list.total === 1);
```

### Integration Test Controller
```javascript
const model = new ProductModel();
const controller = new ProductController(model);

// Mock Express request/response
const req = {
  body: { name: 'Widget', sku: 'W-001', image_urls: [...], video_urls: [] }
};
const res = {
  status: (code) => { this.statusCode = code; return this; },
  json: (data) => { this.body = data; }
};

controller.createProduct(req, res);
assert(res.statusCode === 201);
assert(res.body.id === 'prod_1');
```

### API Test (End-to-End)
```bash
# Start server
npm start &

# Test endpoint
curl -X POST http://localhost:8080/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Widget","sku":"W-001","image_urls":[],"video_urls":[]}'

# Verify response
# Should get 201 with product data
```

## Future Enhancements

### Database Integration
```javascript
// Replace Model with Database queries
class ProductModel {
  async createProduct(product) {
    const result = await db.query(
      'INSERT INTO products (name, sku) VALUES ($1, $2)',
      [product.name, product.sku]
    );
    return result.rows[0];
  }
}
// Controllers remain unchanged!
```

### Caching Layer
```javascript
// Add cache to Model
class ProductModel {
  constructor(cacheService) {
    this.cache = cacheService;
  }
  
  getProduct(productId) {
    const cached = this.cache.get(productId);
    if (cached) return cached;
    
    const product = this.loadFromDB(productId);
    this.cache.set(productId, product);
    return product;
  }
}
// Controllers don't need to change!
```

### Authentication/Authorization
```javascript
// Add auth middleware
app.use(authMiddleware); // Adds req.user

// In controller
getProduct(req, res) {
  if (!req.user.isAdmin && productBelongsToOtherUser) {
    return sendError(res, 403, 'Forbidden');
  }
  // Continue normally
}
```

## Summary

The MVC pattern provides:
- **Clear structure**: You always know where to find logic
- **Easy testing**: Models tested independently from HTTP
- **Easy maintenance**: Changes localized to one layer
- **Easy scaling**: New endpoints follow established patterns
- **Professional architecture**: Industry standard approach

This makes the code more professional, maintainable, and ready for production use or further development.
