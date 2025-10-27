/**
 * Cluster Health Routes
 * 
 * API endpoints for cluster health and metrics.
 */

const express = require('express');
const clusterService = require('../services/cluster.service');
const redis = require('../config/redis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

const CACHE_TTL = 60; // 60 seconds cache for L0 data

/**
 * GET /api/cluster/health
 * Get cluster health summary (for L0 dashboard)
 */
router.get('/health', asyncHandler(async (req, res) => {
  const cacheKey = 'cluster:health:production';
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Cluster health served from cache');
    return res.json({
      ...cached,
      cached: true,
    });
  }
  
  // Fetch fresh data
  const health = await clusterService.getClusterHealth();
  
  // Cache for 60 seconds
  await redis.set(cacheKey, health, CACHE_TTL);
  
  res.json({
    ...health,
    cached: false,
  });
}));

/**
 * GET /api/cluster/metrics
 * Get detailed cluster metrics (for L1 dashboard)
 */
router.get('/metrics', asyncHandler(async (req, res) => {
  const cacheKey = 'cluster:metrics:detailed';
  
  // Try cache first (30s TTL for more frequent updates)
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Cluster metrics served from cache');
    return res.json({
      ...cached,
      cached: true,
    });
  }
  
  // Fetch fresh data
  const metrics = await clusterService.getDetailedMetrics();
  
  // Cache for 30 seconds
  await redis.set(cacheKey, metrics, 30);
  
  res.json({
    ...metrics,
    cached: false,
  });
}));

/**
 * GET /api/cluster/status
 * Get simple cluster status (quick check)
 */
router.get('/status', asyncHandler(async (req, res) => {
  const health = await clusterService.getClusterHealth();
  
  res.json({
    status: health.status,
    statusText: health.statusText,
    timestamp: health.timestamp,
    availability: health.availability.value,
  });
}));

module.exports = router;
