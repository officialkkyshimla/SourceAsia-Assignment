# Source Asia Backend Assignment - Node.js MVC Edition

A complete HTTP backend service implementing a rate-limited API and product catalog with media management using **Model-View-Controller (MVC) architecture pattern**.

**Language**: Node.js (Express.js)  
**Architecture**: MVC (Model-View-Controller)  
**Storage**: In-memory (Maps, objects)  
**Status**: Ready for submission

## Overview

This project consists of two main components:
- **Part 1**: Rate-limited request API with per-user rate limiting (5 requests per minute)
- **Part 2**: Product catalog API with media URL management

Built in Node.js using Express.js with clean MVC separation of concerns.

## Project Structure (MVC Architecture)

```
SourceAsia/
├── index.js                           # Application entry point
├── package.json                       # Dependencies
├── README.md                          # This file
├── node_modules/                      # Dependencies (npm packages)
├── src/
│   ├── models/                        # M - Business Logic & Data
│   │   ├── RateLimiterModel.js       # Rate limiter logic
│   │   └── ProductModel.js           # Product storage & operations
│   ├── controllers/                   # C - Request Handlers
│   │   ├── RateLimiterController.js  # Rate limit endpoints
│   │   └── ProductController.js      # Product endpoints
│   ├── routes/                        # V - Route Definitions
│   │   ├── rateLimiterRoutes.js      # Rate limiter routes
│   │   └── productRoutes.js          # Product routes
│   ├── middleware/                    # Middleware
│   │   └── errorHandler.js           # Error handling
│   └── utils/                         # Utilities
│       ├── validators.js             # Input validation
│       └── response.js               # Response helpers
```

## MVC Architecture Explanation

### Model (M) - Business Logic
Located in `src/models/`:
- **RateLimiterModel.js**: Contains all rate limiting logic
  - Rolling window implementation (60 seconds per user)
  - Tracks accepted/rejected requests
  - Manages user rate limit windows
  
- **ProductModel.js**: Handles product storage and operations
  - Create products with unique SKU enforcement
  - List products with pagination
  - Get full product details
  - Add media to products
  - In-memory storage using JavaScript Maps

**Key Principle**: Models are completely independent of HTTP - they don't know about requests/responses.

### Controller (C) - Request Handlers
Located in `src/controllers/`:
- **RateLimiterController.js**: Handles rate limit HTTP endpoints
  - `submitRequest()`: POST /request handler
  - `getStats()`: GET /stats handler
  
- **ProductController.js**: Handles product HTTP endpoints
  - `createProduct()`: POST /products handler
  - `listProducts()`: GET /products handler
  - `getProduct()`: GET /products/{id} handler
  - `addMedia()`: POST /products/{id}/media handler

**Key Principle**: Controllers handle HTTP logic only - validation, request/response handling. They call Models for business logic.

### Routes (V) - Route Definitions
Located in `src/routes/`:
- **rateLimiterRoutes.js**: Maps URL paths to rate limiter controller methods
- **productRoutes.js**: Maps URL paths to product controller methods

**Key Principle**: Routes are thin - they simply connect Express paths to controller methods.

### Utilities - Cross-Cutting Concerns
- **validators.js**: Reusable validation functions (URL, name, SKU, etc.)
- **response.js**: Helper functions for sending JSON responses
- **middleware/errorHandler.js**: Global error handling

## Data Flow (MVC)

```
Client Request
    ↓
Express Router
    ↓
Controller (validation, orchestration)
    ↓
Model (business logic)
    ↓
Model (returns data)
    ↓
Controller (formats response)
    ↓
Response Helper
    ↓
JSON Response to Client
```

## Installation and Running

### Prerequisites
- Node.js 14.0.0 or later
- npm (comes with Node.js)

### Install Dependencies
```bash
cd /path/to/SourceAsia
npm install
```

### Run
```bash
npm start
```

Or directly:
```bash
node index.js
```

### Server Output
```
======================================================================
Server starting on http://localhost:8080
======================================================================
Part 1 - Rate Limited API (MVC):
  - POST /request
  - GET /stats
Part 2 - Product Catalog (MVC):
  - POST /products
  - GET /products
  - GET /products/{id}
  - POST /products/{id}/media
======================================================================
```

## Architecture Patterns

For detailed MVC architecture explanation, see [MVC_ARCHITECTURE.md](MVC_ARCHITECTURE.md)

**Quick Summary**:
- **Models** (`src/models/`): Pure business logic, no HTTP knowledge
- **Controllers** (`src/controllers/`): Handle HTTP requests/responses, call models
- **Routes** (`src/routes/`): Map URLs to controller methods
- **Utils** (`src/utils/`): Shared validators and response helpers
- **Middleware** (`src/middleware/`): Global request processing

## API Endpoints

### Part 1: Rate-Limited API

#### POST /request
Submit a request with user_id and payload.

**Request Body**:
```json
{
  "user_id": "user-123",
  "payload": {
    "action": "process",
    "data": "any json value"
  }
}
```

**Success Response** (201 Created):
```json
{
  "status": "accepted",
  "message": "Request accepted",
  "request_id": "user-123-1716216000000-abc123def",
  "user_id": "user-123"
}
```

**Rate Limit Exceeded** (429 Too Many Requests):
```json
{
  "error": "Rate limit exceeded. Maximum 5 requests per user per minute."
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "user_id is required and cannot be empty"
}
```

#### GET /stats
Retrieve rate limit statistics for all users.

**Response** (200 OK):
```json
{
  "per_user": {
    "user-123": {
      "user_id": "user-123",
      "accepted_in_current_window": 3,
      "rejected_total": 2,
      "window_start_time_unix_ms": 1716216000000,
      "window_end_time_unix_ms": 1716216060000
    }
  },
  "global": {
    "total_accepted": 15,
    "total_rejected": 8,
    "total_users": 3
  }
}
```

### Part 2: Product Catalog

#### POST /products
Create a new product.

**Request Body**:
```json
{
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-1.jpg",
    "https://cdn.example.com/products/sku-001/img-2.jpg"
  ],
  "video_urls": [
    "https://cdn.example.com/products/sku-001/demo.mp4"
  ]
}
```

**Success Response** (201 Created):
```json
{
  "id": "prod_1",
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": ["https://cdn.example.com/..."],
  "video_urls": ["https://cdn.example.com/..."],
  "created_at": 1716216000000
}
```

**Duplicate SKU** (409 Conflict):
```json
{
  "error": "SKU already exists"
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "name is required and cannot be empty"
}
```

#### GET /products
List products with pagination. Does NOT return full media arrays.

**Query Parameters**:
- `limit`: Results per page (default: 20, max: 100)
- `offset`: Results to skip (default: 0)

**Example**: `GET /products?limit=10&offset=0`

**Response** (200 OK):
```json
{
  "products": [
    {
      "id": "prod_1",
      "name": "Widget A",
      "sku": "SKU-001",
      "image_count": 2,
      "video_count": 1,
      "thumbnail_url": "https://cdn.example.com/products/sku-001/img-1.jpg",
      "created_at": 1716216000000
    }
  ],
  "total": 150,
  "limit": 10,
  "offset": 0
}
```

#### GET /products/{id}
Get full product details including all media URLs.

**Example**: `GET /products/prod_1`

**Response** (200 OK):
```json
{
  "id": "prod_1",
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-1.jpg",
    "https://cdn.example.com/products/sku-001/img-2.jpg"
  ],
  "video_urls": [
    "https://cdn.example.com/products/sku-001/demo.mp4"
  ],
  "created_at": 1716216000000
}
```

**Not Found** (404 Not Found):
```json
{
  "error": "Product not found"
}
```

#### POST /products/{id}/media
Append new media URLs to an existing product.

**Request Body**:
```json
{
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-3.jpg"
  ],
  "video_urls": []
}
```

**Response** (200 OK):
```json
{
  "message": "Media added successfully",
  "product_id": "prod_1",
  "added_count": 1
}
```

**Not Found** (404 Not Found):
```json
{
  "error": "Product not found"
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "At least one of image_urls or video_urls is required"
}
```

## Validation Rules

### Part 1
- `user_id`: Required, non-empty string
- `payload`: Required, any valid JSON value

### Part 2
- `name`: Required, non-empty string
- `sku`: Required, non-empty string, must be unique
- `image_urls` / `video_urls`: 
  - Optional for POST /products
  - Required for POST /products/{id}/media (at least one)
  - Must be valid URLs starting with http:// or https://
  - Maximum 2048 characters per URL
  - Maximum 20 URLs per array per request
  - Total media per product is unlimited (can add more via /media endpoint)

## Testing with curl

### Part 1: Rate Limited API

**Submit requests**:
```bash
# First 5 requests should succeed (201)
for i in {1..5}; do
  curl -X POST http://localhost:8080/request \
    -H "Content-Type: application/json" \
    -d '{"user_id":"user1","payload":{"action":"test"}}'
  echo ""
done

# 6th request should be rate limited (429)
curl -X POST http://localhost:8080/request \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user1","payload":{"action":"test"}}'
```

**Get statistics**:
```bash
curl http://localhost:8080/stats
```

### Part 2: Product Catalog

**Create a product**:
```bash
curl -X POST http://localhost:8080/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sample Product",
    "sku": "SAMPLE-001",
    "image_urls": ["https://example.com/img1.jpg"],
    "video_urls": ["https://example.com/video1.mp4"]
  }'
```

**List products**:
```bash
curl "http://localhost:8080/products?limit=10&offset=0"
```

**Get product details**:
```bash
curl http://localhost:8080/products/prod_1
```

**Add media to product**:
```bash
curl -X POST http://localhost:8080/products/prod_1/media \
  -H "Content-Type: application/json" \
  -d '{
    "image_urls": ["https://example.com/img2.jpg"],
    "video_urls": []
  }'
```

### Batch Testing (100 products)

**Create 100 products** (stress test):
```bash
for i in {1..100}; do
  curl -s -X POST http://localhost:8080/products \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"Product $i\",\"sku\":\"SKU-$i\",\"image_urls\":[\"https://example.com/img-$i-1.jpg\",\"https://example.com/img-$i-2.jpg\"],\"video_urls\":[]}" \
    > /dev/null
done

# List should still be fast
time curl "http://localhost:8080/products?limit=20&offset=0" > /dev/null
```

### Rate Limiting Stress Test

**Concurrent requests from same user**:
```bash
# Use GNU Parallel or similar for true concurrency:
echo {1..10} | xargs -P 5 -I {} curl -s -X POST http://localhost:8080/request \
  -H "Content-Type: application/json" \
  -d '{"user_id":"stress-user","payload":{"index":1}}'
```

## Error Codes Summary

| Status | Meaning | When |
|--------|---------|------|
| 200 OK | Success (GET) | Successful retrieval |
| 201 Created | Success (POST) | Resource created |
| 400 Bad Request | Invalid input | Validation failure |
| 404 Not Found | Not found | Product doesn't exist |
| 409 Conflict | Duplicate | SKU already exists |
| 429 Too Many Requests | Rate limited | Exceeded 5 req/min |
| 500 Internal Server Error | Server error | Unexpected error |

## Production Limitations & Considerations

### Single Instance (Current)
- **Problem**: Server restarts lose all data
- **Solution**: Implement persistent storage (PostgreSQL, Redis)

### Memory Usage
- **Problem**: All data stored in RAM (no eviction policy)
- **Solution**: Implement database backend with disk storage
- **Estimate**: With 1000 products × 10 images each, ~50-100MB for metadata + URLs

### Concurrency
- **Current**: JavaScript event loop (single-threaded)
- **Bottleneck**: CPU-intensive operations block the loop (but our workload is I/O-based)
- **Solution for production**:
  - Use Node.js cluster module or worker threads for multi-core utilization
  - Consider load balancing across multiple instances
  - Monitor event loop lag

### Rate Limiting
- **Current**: In-memory, per-instance
- **Problem**: Multi-instance deployments can exceed global limits
- **Solution**: Use distributed rate limiter (Redis)
  - Implement sliding window counter in Redis
  - Share windows across all service instances
  - Also benefits from Redis persistence

### Product List Performance
- **Current**: O(n log n) sort on every request
- **Solution for 1000+ products**:
  - Use database with indexed queries
  - Maintain pre-sorted structures
  - Add caching layer (Redis)

### CDN Integration
- **Current**: Just storing URL strings
- **Production path**:
  - Integrate with actual CDN (Cloudflare, AWS CloudFront)
  - Generate signed URLs for security
  - Track CDN bandwidth/cost
  - Implement image optimization/resizing via CDN

### Recommended Database Schema (PostgreSQL)
```sql
CREATE TABLE products (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) NOT NULL UNIQUE,
  created_at BIGINT NOT NULL,
  INDEX idx_sku (sku),
  INDEX idx_created_at (created_at)
);

CREATE TABLE product_media (
  id SERIAL PRIMARY KEY,
  product_id VARCHAR(50) NOT NULL,
  media_url VARCHAR(2048) NOT NULL,
  media_type ENUM('image', 'video') NOT NULL,
  created_at BIGINT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id),
  INDEX idx_product (product_id),
  INDEX idx_product_type (product_id, media_type)
);

CREATE TABLE rate_limit_windows (
  user_id VARCHAR(255) PRIMARY KEY,
  window_start BIGINT NOT NULL,
  window_end BIGINT NOT NULL,
  accepted_count INT NOT NULL,
  rejected_count INT NOT NULL,
  updated_at BIGINT NOT NULL
);
```

### Scaling Strategy
1. **Phase 1**: Current in-memory (development, <1000 QPS)
2. **Phase 2**: Add PostgreSQL, keep in-memory cache with TTL
3. **Phase 3**: Horizontal scaling with load balancer + Redis for rate limiting
4. **Phase 4**: CDN integration, separate read replicas, async thumbnail generation

## Code Quality

- **Separation of Concerns**: MVC pattern keeps business logic separate from HTTP handling
- **Input Validation**: All user inputs validated before processing
- **Error Handling**: All errors logged and returned with descriptive messages
- **Code Structure**: Clear layered architecture (Models → Controllers → Routes)
- **Documentation**: Comprehensive comments and inline documentation
- **Reusability**: Shared utilities and consistent patterns

## Notes on Design Decisions

1. **Rolling Window**: Chosen over fixed window for fairness. A rolling window ensures requests are truly spread across 60 seconds, not bunched at window boundaries.

2. **List Endpoint Optimization**: The GET /products endpoint deliberately excludes full media arrays. With 1000 products × 10 images, this prevents marshaling 10,000 URLs just to show a grid. Users can fetch full details on demand.

3. **In-Memory Storage**: Sufficient for assignment scope. Uses JavaScript Maps for O(1) lookups: `products.get(id)` and `skuIndex.get(sku)`.

4. **Media Append API**: POST /products/{id}/media allows adding media without recreating the product. Supports gradual media builds.

5. **Date.now() for timestamps**: JavaScript millisecond timestamps for consistency with browser and modern APIs.

6. **MVC Pattern**: Chosen for clear separation of concerns and testability. Makes code professional and maintainable.

## Future Enhancements

- [ ] Proper database backend (PostgreSQL)
- [ ] Redis caching and distributed rate limiting
- [ ] User authentication (JWT tokens)
- [ ] Product categories and tags
- [ ] Full-text search and filtering
- [ ] Image optimization and thumbnail generation via CDN
- [ ] Bulk operations (batch create/update)
- [ ] Request logging and audit trail
- [ ] Metrics and monitoring (Prometheus)
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Automated tests (Jest, Supertest)
- [ ] Load testing suite (k6, Apache JMeter)

## API Endpoints

### Part 1: Rate-Limited API

#### POST /request
Submit a request with user_id and payload.

**Request Body**:
```json
{
  "user_id": "user-123",
  "payload": {
    "action": "process",
    "data": "any json value"
  }
}
```

**Success Response** (201 Created):
```json
{
  "status": "accepted",
  "message": "Request accepted",
  "request_id": "user-123-1716216000000000000",
  "user_id": "user-123"
}
```

**Rate Limit Exceeded** (429 Too Many Requests):
```json
{
  "error": "Rate limit exceeded. Maximum 5 requests per user per minute."
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "user_id is required and cannot be empty"
}
```

#### GET /stats
Retrieve rate limit statistics for all users.

**Response** (200 OK):
```json
{
  "per_user": {
    "user-123": {
      "user_id": "user-123",
      "accepted_in_current_window": 3,
      "rejected_total": 2,
      "window_start_time_unix_ms": 1716216000000,
      "window_end_time_unix_ms": 1716216060000
    }
  },
  "global": {
    "total_accepted": 15,
    "total_rejected": 8,
    "total_users": 3
  }
}
```

### Part 2: Product Catalog

#### POST /products
Create a new product.

**Request Body**:
```json
{
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-1.jpg",
    "https://cdn.example.com/products/sku-001/img-2.jpg"
  ],
  "video_urls": [
    "https://cdn.example.com/products/sku-001/demo.mp4"
  ]
}
```

**Success Response** (201 Created):
```json
{
  "id": "prod_1",
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": ["https://cdn.example.com/..."],
  "video_urls": ["https://cdn.example.com/..."],
  "created_at": 1716216000000
}
```

**Duplicate SKU** (409 Conflict):
```json
{
  "error": "SKU already exists"
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "name is required and cannot be empty"
}
```

#### GET /products
List products with pagination. Does NOT return full media arrays.

**Query Parameters**:
- `limit`: Results per page (default: 20, max: 100)
- `offset`: Results to skip (default: 0)

**Example**: `GET /products?limit=10&offset=0`

**Response** (200 OK):
```json
{
  "products": [
    {
      "id": "prod_1",
      "name": "Widget A",
      "sku": "SKU-001",
      "image_count": 2,
      "video_count": 1,
      "thumbnail_url": "https://cdn.example.com/products/sku-001/img-1.jpg",
      "created_at": 1716216000000
    }
  ],
  "total": 150,
  "limit": 10,
  "offset": 0
}
```

#### GET /products/{id}
Get full product details including all media URLs.

**Example**: `GET /products/prod_1`

**Response** (200 OK):
```json
{
  "id": "prod_1",
  "name": "Widget A",
  "sku": "SKU-001",
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-1.jpg",
    "https://cdn.example.com/products/sku-001/img-2.jpg"
  ],
  "video_urls": [
    "https://cdn.example.com/products/sku-001/demo.mp4"
  ],
  "created_at": 1716216000000
}
```

**Not Found** (404 Not Found):
```json
{
  "error": "Product not found"
}
```

#### POST /products/{id}/media
Append new media URLs to an existing product.

**Request Body**:
```json
{
  "image_urls": [
    "https://cdn.example.com/products/sku-001/img-3.jpg"
  ],
  "video_urls": []
}
```

**Response** (200 OK):
```json
{
  "message": "Media added successfully",
  "product_id": "prod_1",
  "added_count": 1
}
```

**Not Found** (404 Not Found):
```json
{
  "error": "Product not found"
}
```

**Validation Error** (400 Bad Request):
```json
{
  "error": "At least one of image_urls or video_urls is required"
}
```

## Validation Rules

### Part 1
- `user_id`: Required, non-empty string
- `payload`: Required, any valid JSON value

### Part 2
- `name`: Required, non-empty string
- `sku`: Required, non-empty string, must be unique
- `image_urls` / `video_urls`: 
  - Optional, but at least one required for POST /products/{id}/media
  - Must be valid URLs starting with http:// or https://
  - Maximum 2048 characters per URL
  - Maximum 20 URLs per array per request
  - Total media per product is unlimited (can add more via /media endpoint)

## Testing with curl

### Part 1: Rate Limited API

**Submit requests**:
```bash
# First 5 requests should succeed (201)
for i in {1..5}; do
  curl -X POST http://localhost:8080/request \
    -H "Content-Type: application/json" \
    -d '{"user_id":"user1","payload":{"action":"test"}}'
done

# 6th request should be rate limited (429)
curl -X POST http://localhost:8080/request \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user1","payload":{"action":"test"}}'
```

**Get statistics**:
```bash
curl http://localhost:8080/stats | jq
```

### Part 2: Product Catalog

**Create a product**:
```bash
curl -X POST http://localhost:8080/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sample Product",
    "sku": "SAMPLE-001",
    "image_urls": ["https://example.com/img1.jpg"],
    "video_urls": ["https://example.com/video1.mp4"]
  }' | jq
```

**List products**:
```bash
curl "http://localhost:8080/products?limit=10&offset=0" | jq
```

**Get product details**:
```bash
curl http://localhost:8080/products/prod_1 | jq
```

**Add media to product**:
```bash
curl -X POST http://localhost:8080/products/prod_1/media \
  -H "Content-Type: application/json" \
  -d '{
    "image_urls": ["https://example.com/img2.jpg"],
    "video_urls": []
  }' | jq
```

### Batch Testing (100 products)

**Create 100 products** (stress test):
```bash
for i in {1..100}; do
  curl -s -X POST http://localhost:8080/products \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"Product $i\",\"sku\":\"SKU-$i\",\"image_urls\":[\"https://example.com/img-$i-1.jpg\",\"https://example.com/img-$i-2.jpg\"],\"video_urls\":[]}" \
    > /dev/null
done

# List should still be fast
time curl "http://localhost:8080/products?limit=20&offset=0" > /dev/null
```

### Rate Limiting Stress Test

**Concurrent requests from same user**:
```bash
# Use GNU Parallel or similar for true concurrency:
echo {1..10} | xargs -P 5 -I {} curl -s -X POST http://localhost:8080/request \
  -H "Content-Type: application/json" \
  -d '{"user_id":"stress-user","payload":{"index":1}}'
```

## Production Limitations & Considerations

### Single Instance (Current)
- **Problem**: Server restarts lose all data
- **Solution**: Implement persistent storage (PostgreSQL, Redis)

### Memory Usage
- **Problem**: All data stored in RAM (no eviction policy)
- **Solution**: Implement database backend with disk storage
- **Estimate**: With 1000 products × 10 images each, ~50-100MB for metadata + URLs

### Concurrency
- **Current**: JavaScript event loop (single-threaded)
- **Bottleneck**: CPU-intensive operations block the loop (but our workload is I/O-based)
- **Solution for production**:
  - Use Node.js cluster module or worker threads for multi-core utilization
  - Consider load balancing across multiple instances
  - Monitor event loop lag

### Rate Limiting
- **Current**: In-memory, per-instance
- **Problem**: Multi-instance deployments can exceed global limits
- **Solution**: Use distributed rate limiter (Redis)
  - Implement sliding window counter in Redis
  - Share windows across all service instances
  - Also benefits from Redis persistence

### Product List Performance
- **Current**: O(n log n) sort on every request
- **Solution for 1000+ products**:
  - Use database with indexed queries
  - Maintain pre-sorted structures
  - Add caching layer (Redis)

### CDN Integration
- **Current**: Just storing URL strings
- **Production path**:
  - Integrate with actual CDN (Cloudflare, AWS CloudFront)
  - Generate signed URLs for security
  - Track CDN bandwidth/cost
  - Implement image optimization/resizing via CDN

### Recommended Database Schema (PostgreSQL)
```sql
CREATE TABLE products (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) NOT NULL UNIQUE,
  created_at BIGINT NOT NULL,
  INDEX idx_sku (sku),
  INDEX idx_created_at (created_at)
);

CREATE TABLE product_media (
  id SERIAL PRIMARY KEY,
  product_id VARCHAR(50) NOT NULL,
  media_url VARCHAR(2048) NOT NULL,
  media_type ENUM('image', 'video') NOT NULL,
  created_at BIGINT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id),
  INDEX idx_product (product_id),
  INDEX idx_product_type (product_id, media_type)
);

CREATE TABLE rate_limit_windows (
  user_id VARCHAR(255) PRIMARY KEY,
  window_start BIGINT NOT NULL,
  window_end BIGINT NOT NULL,
  accepted_count INT NOT NULL,
  rejected_count INT NOT NULL,
  updated_at BIGINT NOT NULL
);
```

### Scaling Strategy
1. **Phase 1**: Current in-memory (development, <1000 QPS)
2. **Phase 2**: Add PostgreSQL, keep in-memory cache with TTL
3. **Phase 3**: Horizontal scaling with load balancer + Redis for rate limiting
4. **Phase 4**: CDN integration, separate read replicas, async thumbnail generation

## Error Codes Summary

| Status | Meaning | When |
|--------|---------|------|
| 200 OK | Success (GET) | Successful retrieval |
| 201 Created | Success (POST) | Resource created |
| 400 Bad Request | Invalid input | Validation failure |
| 404 Not Found | Not found | Product doesn't exist |
| 409 Conflict | Duplicate | SKU already exists |
| 429 Too Many Requests | Rate limited | Exceeded 5 req/min |
| 500 Internal Server Error | Server error | Unexpected error |

## Code Quality

- **Concurrency Safety**: JavaScript event loop ensures single-threaded execution
- **Input Validation**: All user inputs validated before processing
- **Error Handling**: All errors logged and returned with descriptive messages
- **Code Structure**: Clear separation of concerns (handlers, business logic, storage)
- **Documentation**: Comprehensive JSDoc comments and inline documentation

## Notes on Design Decisions

1. **Rolling Window**: Chosen over fixed window for fairness. A rolling window ensures requests are truly spread across 60 seconds, not bunched at window boundaries.

2. **List Endpoint Optimization**: The GET /products endpoint deliberately excludes full media arrays. With 1000 products × 10 images, this prevents marshaling 10,000 URLs just to show a grid. Users can fetch full details on demand.

3. **In-Memory Storage**: Sufficient for assignment scope. Uses JavaScript Maps for O(1) lookups: `products.get(id)` and `skuIndex.get(sku)`.

4. **Media Append API**: POST /products/{id}/media allows adding media without recreating the product. Supports gradual media builds.

5. **Date.now() for timestamps**: JavaScript millisecond timestamps for consistency with browser and modern APIs.

6. **No Delete API**: Product deletion not required in spec, reduces complexity. Could easily add if needed.

## JavaScript vs Go: Performance Notes

### Advantages of Node.js for this assignment:
- Faster to develop and easier to maintain
- Built-in JSON support
- Better for I/O-bound operations (HTTP, databases)
- Excellent ecosystem (Express, testing frameworks, etc.)

### When to prefer Go:
- CPU-intensive workloads
- Concurrent connections (goroutines are lightweight)
- System utilities
- When maximum raw performance is needed

For this API (mostly I/O, moderate concurrency), either language is suitable. Node.js with MVC architecture is a professional choice.
# SourceAsia-Assignment
# SourceAsia-Assignment
