/**
 * Utility functions for validation
 */

/**
 * Validate URLs in an array
 * @param {string[]} urls - URLs to validate
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateURLs(urls) {
  if (!Array.isArray(urls) || urls.length === 0) {
    return { valid: true };
  }

  for (const url of urls) {
    if (typeof url !== 'string') {
      return { valid: false, error: 'URL must be a string' };
    }

    if (url.length > 2048) {
      return { valid: false, error: 'URL exceeds maximum length of 2048 characters' };
    }

    if (url && !isValidURL(url)) {
      return { valid: false, error: 'URL must start with http:// or https://' };
    }
  }

  return { valid: true };
}

/**
 * Check if a URL is valid
 * @param {string} url
 * @returns {boolean}
 */
function isValidURL(url) {
  return url.startsWith('http://') || url.startsWith('https://');
}

/**
 * Validate user ID
 * @param {string} userId
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateUserId(userId) {
  if (!userId || typeof userId !== 'string' || userId.trim() === '') {
    return { valid: false, error: 'user_id is required and cannot be empty' };
  }
  return { valid: true };
}

/**
 * Validate product name
 * @param {string} name
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateProductName(name) {
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return { valid: false, error: 'name is required and cannot be empty' };
  }
  return { valid: true };
}

/**
 * Validate product SKU
 * @param {string} sku
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateSKU(sku) {
  if (!sku || typeof sku !== 'string' || sku.trim() === '') {
    return { valid: false, error: 'sku is required and cannot be empty' };
  }
  return { valid: true };
}

/**
 * Validate pagination parameters
 * @param {number} limit
 * @param {number} offset
 * @returns {Object} { limit: number, offset: number }
 */
function validatePagination(limit, offset) {
  let validLimit = parseInt(limit) || 20;
  let validOffset = parseInt(offset) || 0;

  // Enforce limits
  if (validLimit <= 0 || validLimit > 100) validLimit = 20;
  if (validOffset < 0) validOffset = 0;

  return { limit: validLimit, offset: validOffset };
}

module.exports = {
  validateURLs,
  isValidURL,
  validateUserId,
  validateProductName,
  validateSKU,
  validatePagination
};
