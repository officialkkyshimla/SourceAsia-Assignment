/**
 * Request and Response utility functions
 */

/**
 * Send JSON response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {Object} data - Response data
 */
function sendJSON(res, statusCode, data) {
  res.status(statusCode).json(data);
}

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {Object} data - Response data
 */
function sendSuccess(res, statusCode, data) {
  sendJSON(res, statusCode, data);
}

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} error - Error message
 */
function sendError(res, statusCode, error) {
  sendJSON(res, statusCode, { error });
}

module.exports = {
  sendJSON,
  sendSuccess,
  sendError
};
