/**
 * Rate Limiter Controller
 * Handles HTTP requests related to rate limiting
 */

const { sendSuccess, sendError } = require('../utils/response');
const { validateUserId } = require('../utils/validators');

class RateLimiterController {
  constructor(rateLimiterModel) {
    this.rateLimiterModel = rateLimiterModel;
  }

  /**
   * POST /request
   * Submit a request with user_id and payload
   */
  submitRequest(req, res) {
    const { user_id, payload } = req.body;

    // Validate required fields
    const userIdValidation = validateUserId(user_id);
    if (!userIdValidation.valid) {
      return sendError(res, 400, userIdValidation.error);
    }

    if (payload === undefined) {
      return sendError(res, 400, 'payload is required');
    }

    // Check rate limit
    const { allowed, requestId } = this.rateLimiterModel.isAllowed(user_id);
    if (!allowed) {
      return sendError(res, 429, 'Rate limit exceeded. Maximum 5 requests per user per minute.');
    }

    // Accept the request
    sendSuccess(res, 201, {
      status: 'accepted',
      message: 'Request accepted',
      request_id: requestId,
      user_id
    });
  }

  /**
   * GET /stats
   * Get rate limit statistics for all users
   */
  getStats(req, res) {
    const stats = this.rateLimiterModel.getStats();
    sendSuccess(res, 200, stats);
  }
}

module.exports = RateLimiterController;
