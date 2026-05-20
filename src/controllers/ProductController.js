/**
 * Product Controller
 * Handles HTTP requests related to products
 */

const { sendSuccess, sendError } = require('../utils/response');
const {
  validateURLs,
  validateProductName,
  validateSKU,
  validatePagination
} = require('../utils/validators');

class ProductController {
  constructor(productModel) {
    this.productModel = productModel;
  }

  /**
   * POST /products
   * Create a new product
   */
  createProduct(req, res) {
    const { name, sku, image_urls, video_urls } = req.body;

    // Validate name
    const nameValidation = validateProductName(name);
    if (!nameValidation.valid) {
      return sendError(res, 400, nameValidation.error);
    }

    // Validate SKU
    const skuValidation = validateSKU(sku);
    if (!skuValidation.valid) {
      return sendError(res, 400, skuValidation.error);
    }

    // Validate URLs
    const imageUrlsValidation = validateURLs(image_urls);
    if (!imageUrlsValidation.valid) {
      return sendError(res, 400, `Invalid image URL: ${imageUrlsValidation.error}`);
    }

    const videoUrlsValidation = validateURLs(video_urls);
    if (!videoUrlsValidation.valid) {
      return sendError(res, 400, `Invalid video URL: ${videoUrlsValidation.error}`);
    }

    // Check URL count limits
    if ((image_urls && image_urls.length > 20) || (video_urls && video_urls.length > 20)) {
      return sendError(res, 400, 'Maximum 20 URLs per array');
    }

    try {
      const product = this.productModel.createProduct({
        name: name.trim(),
        sku: sku.trim(),
        image_urls: image_urls || [],
        video_urls: video_urls || []
      });

      sendSuccess(res, 201, product);
    } catch (err) {
      if (err.message === 'duplicate_sku') {
        return sendError(res, 409, 'SKU already exists');
      }
      sendError(res, 400, err.message);
    }
  }

  /**
   * GET /products
   * List products with pagination (without full media arrays for performance)
   */
  listProducts(req, res) {
    const { limit, offset } = validatePagination(req.query.limit, req.query.offset);

    const result = this.productModel.listProducts(limit, offset);
    sendSuccess(res, 200, result);
  }

  /**
   * GET /products/:id
   * Get full product details including all media URLs
   */
  getProduct(req, res) {
    const { id } = req.params;

    const product = this.productModel.getProduct(id);
    if (!product) {
      return sendError(res, 404, 'Product not found');
    }

    sendSuccess(res, 200, product);
  }

  /**
   * POST /products/:id/media
   * Append new media URLs to an existing product
   */
  addMedia(req, res) {
    const { id } = req.params;
    const { image_urls, video_urls } = req.body;

    // Check that at least one array is provided with content
    if (
      (!image_urls || image_urls.length === 0) &&
      (!video_urls || video_urls.length === 0)
    ) {
      return sendError(res, 400, 'At least one of image_urls or video_urls is required');
    }

    // Validate URLs
    const imageUrlsValidation = validateURLs(image_urls);
    if (!imageUrlsValidation.valid) {
      return sendError(res, 400, `Invalid image URL: ${imageUrlsValidation.error}`);
    }

    const videoUrlsValidation = validateURLs(video_urls);
    if (!videoUrlsValidation.valid) {
      return sendError(res, 400, `Invalid video URL: ${videoUrlsValidation.error}`);
    }

    // Check URL count limits
    if ((image_urls && image_urls.length > 20) || (video_urls && video_urls.length > 20)) {
      return sendError(res, 400, 'Maximum 20 URLs per array');
    }

    try {
      const addedCount = this.productModel.addMedia(id, image_urls, video_urls);
      sendSuccess(res, 200, {
        message: 'Media added successfully',
        product_id: id,
        added_count: addedCount
      });
    } catch (err) {
      if (err.message === 'not_found') {
        return sendError(res, 404, 'Product not found');
      }
      sendError(res, 400, err.message);
    }
  }
}

module.exports = ProductController;
