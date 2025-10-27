/**
 * Health Check Routes
 * 
 * Endpoints for monitoring service health and dependencies.
 */

const express = require('express');
const redis = require('../config/redis');
const config = require('../config');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * GET /health
 * Basic health check endpoint
 */
router.get('/', asyncHandler(async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.server.env,
    version: require('../../../package.json').version,
  };

  res.json(health);
}));

/**
 * GET /health/detailed
 * Detailed health check including dependencies
 */
router.get('/detailed', asyncHandler(async (req, res) => {
  const startTime = Date.now();
  
  // Check Redis
  const redisHealth = await redis.healthCheck();
  
  // Check memory usage
  const memoryUsage = process.memoryUsage();
  const memoryMB = {
    rss: Math.round(memoryUsage.rss / 1024 / 1024),
    heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
    heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024),
    external: Math.round(memoryUsage.external / 1024 / 1024),
  };

  const health = {
    status: redisHealth.status === 'up' ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: config.server.env,
    version: require('../../../package.json').version,
    dependencies: {
      redis: redisHealth,
    },
    system: {
      memory: memoryMB,
      nodeVersion: process.version,
      platform: process.platform,
    },
    responseTime: `${Date.now() - startTime}ms`,
  };

  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
}));

/**
 * GET /health/ready
 * Readiness probe (for Kubernetes)
 */
router.get('/ready', asyncHandler(async (req, res) => {
  const isRedisReady = redis.isReady();
  
  if (isRedisReady) {
    res.status(200).json({
      ready: true,
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      ready: false,
      reason: 'Redis not ready',
      timestamp: new Date().toISOString(),
    });
  }
}));

/**
 * GET /health/live
 * Liveness probe (for Kubernetes)
 */
router.get('/live', (req, res) => {
  res.status(200).json({
    alive: true,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
