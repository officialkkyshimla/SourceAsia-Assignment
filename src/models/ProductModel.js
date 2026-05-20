/**
 * Product Model
 * Handles all product business logic and data storage
 */

class ProductModel {
  constructor() {
    this.products = new Map(); // productId -> Product
    this.skuIndex = new Map(); // sku -> productId
    this.nextId = 1;
  }

  /**
   * Create a new product
   * @param {Object} product - { name, sku, image_urls, video_urls }
   * @returns {Object} Created product with ID
   * @throws {Error} If SKU is duplicate
   */
  createProduct(product) {
    // Check for duplicate SKU
    if (this.skuIndex.has(product.sku)) {
      throw new Error('duplicate_sku');
    }

    const id = `prod_${this.nextId}`;
    this.nextId++;

    const createdProduct = {
      id,
      name: product.name,
      sku: product.sku,
      image_urls: product.image_urls || [],
      video_urls: product.video_urls || [],
      created_at: Date.now()
    };

    this.products.set(id, createdProduct);
    this.skuIndex.set(product.sku, id);

    return { ...createdProduct };
  }

  /**
   * Get product by ID with all media
   * @param {string} productId
   * @returns {Object|null} Product or null if not found
   */
  getProduct(productId) {
    const product = this.products.get(productId);
    if (!product) {
      return null;
    }

    // Return a copy to prevent external modification
    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      image_urls: [...product.image_urls],
      video_urls: [...product.video_urls],
      created_at: product.created_at
    };
  }

  /**
   * List products with pagination (without full media arrays)
   * Optimized for performance with many products/media
   * @param {number} limit - Results per page
   * @param {number} offset - Results to skip
   * @returns {Object} { products: [], total, limit, offset }
   */
  listProducts(limit, offset) {
    const total = this.products.size;

    // Convert to array and sort by creation time
    const productArray = Array.from(this.products.values())
      .sort((a, b) => a.created_at - b.created_at);

    // Apply pagination
    const start = Math.min(offset, productArray.length);
    const end = Math.min(start + limit, productArray.length);
    const paginatedProducts = productArray.slice(start, end);

    // Convert to list items (without full media arrays)
    const items = paginatedProducts.map(product => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      image_count: product.image_urls.length,
      video_count: product.video_urls.length,
      thumbnail_url: product.image_urls.length > 0 ? product.image_urls[0] : undefined,
      created_at: product.created_at
    }));

    return {
      products: items,
      total,
      limit,
      offset
    };
  }

  /**
   * Add media URLs to an existing product
   * @param {string} productId
   * @param {string[]} imageUrls
   * @param {string[]} videoUrls
   * @returns {number} Number of URLs added
   * @throws {Error} If product not found
   */
  addMedia(productId, imageUrls = [], videoUrls = []) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('not_found');
    }

    let addedCount = 0;

    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      product.image_urls.push(...imageUrls);
      addedCount += imageUrls.length;
    }

    if (Array.isArray(videoUrls) && videoUrls.length > 0) {
      product.video_urls.push(...videoUrls);
      addedCount += videoUrls.length;
    }

    return addedCount;
  }

  /**
   * Get product count
   * @returns {number}
   */
  getProductCount() {
    return this.products.size;
  }

  /**
   * Check if SKU exists
   * @param {string} sku
   * @returns {boolean}
   */
  skuExists(sku) {
    return this.skuIndex.has(sku);
  }

  /**
   * Delete a product (optional)
   * @param {string} productId
   * @throws {Error} If product not found
   */
  deleteProduct(productId) {
    const product = this.products.get(productId);
    if (!product) {
      throw new Error('not_found');
    }

    this.products.delete(productId);
    this.skuIndex.delete(product.sku);
  }

  /**
   * Reset all data (useful for testing)
   */
  reset() {
    this.products.clear();
    this.skuIndex.clear();
    this.nextId = 1;
  }
}

module.exports = ProductModel;
