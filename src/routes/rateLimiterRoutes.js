/**
 * Rate Limiter Routes
 * Handles all rate limiting related routes
 */

const express = require('express');

function createRateLimiterRoutes(rateLimiterController) {
  const router = express.Router();

  /**
   * POST /request
   * Submit a request with user_id and payload
   */
  router.post('/request', (req, res) => {
    rateLimiterController.submitRequest(req, res);
  });

  /**
   * GET /stats
   * Get rate limit statistics for all users
   */
  router.get('/stats', (req, res) => {
    rateLimiterController.getStats(req, res);
  });

  return router;
}

module.exports = createRateLimiterRoutes;
