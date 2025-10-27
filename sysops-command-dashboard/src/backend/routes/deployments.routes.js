/**
 * Deployments Routes
 * 
 * API endpoints for deployment history and status.
 */

const express = require('express');
const deploymentsService = require('../services/deployments.service');
const redis = require('../config/redis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

const CACHE_TTL = 60; // 60 seconds cache

/**
 * GET /api/deployments/recent
 * Get recent deployments (last 24h) for L0 dashboard
 */
router.get('/recent', asyncHandler(async (req, res) => {
  const cacheKey = 'deployments:recent:24h';
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Deployments served from cache');
    return res.json({
      ...cached,
      cached: true,
    });
  }
  
  // Fetch fresh data
  const data = await deploymentsService.getRecentDeployments();
  
  // Cache for 60 seconds
  await redis.set(cacheKey, data, CACHE_TTL);
  
  res.json({
    ...data,
    cached: false,
  });
}));

/**
 * GET /api/deployments/:id
 * Get specific deployment details
 */
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const cacheKey = `deployments:details:${id}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Deployment details served from cache', { id });
    return res.json({
      ...cached,
      cached: true,
    });
  }
  
  // Fetch fresh data
  const deployment = await deploymentsService.getDeploymentDetails(id);
  
  // Cache for 5 minutes (longer TTL for individual deployments)
  await redis.set(cacheKey, deployment, 300);
  
  res.json({
    ...deployment,
    cached: false,
  });
}));

module.exports = router;
