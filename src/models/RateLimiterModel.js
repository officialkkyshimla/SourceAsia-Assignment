/**
 * RateLimiter Model
 * Handles all rate limiting business logic
 */

class RateLimiterModel {
  constructor(windowSizeMs = 60000, maxRequests = 5) {
    this.windowSizeMs = windowSizeMs;
    this.maxRequests = maxRequests;
    this.userWindows = new Map(); // userId -> { windowStart, windowEnd, acceptedCount, rejectedCount }
    this.globalStats = {
      totalAccepted: 0,
      totalRejected: 0
    };
  }

  /**
   * Check if a request is allowed and increment counters
   * @param {string} userId - The user ID
   * @returns {Object} { allowed: boolean, requestId: string }
   */
  isAllowed(userId) {
    const now = Date.now();
    const requestId = `${userId}-${now}-${Math.random().toString(36).substr(2, 9)}`;

    let window = this.userWindows.get(userId);

    // Create or reset window if needed
    if (!window || now > window.windowEnd) {
      window = {
        windowStart: now,
        windowEnd: now + this.windowSizeMs,
        acceptedCount: 0,
        rejectedCount: 0
      };
      this.userWindows.set(userId, window);
    }

    // Check if we're still in the window and have capacity
    if (now < window.windowEnd && window.acceptedCount < this.maxRequests) {
      window.acceptedCount++;
      this.globalStats.totalAccepted++;
      return { allowed: true, requestId };
    }

    // Rate limit exceeded
    window.rejectedCount++;
    this.globalStats.totalRejected++;
    return { allowed: false, requestId };
  }

  /**
   * Get current statistics
   * @returns {Object} Statistics with per-user and global data
   */
  getStats() {
    const perUser = {};

    for (const [userId, window] of this.userWindows.entries()) {
      perUser[userId] = {
        user_id: userId,
        accepted_in_current_window: window.acceptedCount,
        rejected_total: window.rejectedCount,
        window_start_time_unix_ms: window.windowStart,
        window_end_time_unix_ms: window.windowEnd
      };
    }

    return {
      per_user: perUser,
      global: {
        total_accepted: this.globalStats.totalAccepted,
        total_rejected: this.globalStats.totalRejected,
        total_users: this.userWindows.size
      }
    };
  }

  /**
   * Reset all statistics (useful for testing)
   */
  reset() {
    this.userWindows.clear();
    this.globalStats.totalAccepted = 0;
    this.globalStats.totalRejected = 0;
  }
}

module.exports = RateLimiterModel;
