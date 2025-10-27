/**
 * Performance Routes
 */

const express = require('express');
const performanceService = require('../services/performance.service');
const redis = require('../config/redis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();
const CACHE_TTL = 30; // 30s for performance metrics (more frequent)

/**
 * GET /api/performance/metrics
 */
router.get('/metrics', asyncHandler(async (req, res) => {
  const cacheKey = 'performance:metrics';
  
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Performance metrics served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await performanceService.getPerformanceMetrics();
  await redis.set(cacheKey, data, CACHE_TTL);
  
  res.json({ ...data, cached: false });
}));

module.exports = router;
