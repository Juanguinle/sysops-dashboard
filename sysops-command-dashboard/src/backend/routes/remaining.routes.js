/**
 * Remaining Cards Routes (5-9)
 * 
 * All remaining API endpoints in one file for speed.
 */

const express = require('express');
const remainingService = require('../services/remaining.service');
const redis = require('../config/redis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

/**
 * GET /api/errors/rate
 * Card 5: Error Rate
 */
router.get('/errors/rate', asyncHandler(async (req, res) => {
  const cacheKey = 'errors:rate';
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Error rate served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await remainingService.getErrorRate();
  await redis.set(cacheKey, data, 60);
  res.json({ ...data, cached: false });
}));

/**
 * GET /api/costs/summary
 * Card 6: Infrastructure Costs
 */
router.get('/costs/summary', asyncHandler(async (req, res) => {
  const cacheKey = 'costs:summary';
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Costs served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await remainingService.getCosts();
  await redis.set(cacheKey, data, 60);
  res.json({ ...data, cached: false });
}));

/**
 * GET /api/database/health
 * Card 7: Database Health
 */
router.get('/database/health', asyncHandler(async (req, res) => {
  const cacheKey = 'database:health';
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Database health served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await remainingService.getDatabaseHealth();
  await redis.set(cacheKey, data, 60);
  res.json({ ...data, cached: false });
}));

/**
 * GET /api/rabbitmq/status
 * Card 8: RabbitMQ
 */
router.get('/rabbitmq/status', asyncHandler(async (req, res) => {
  const cacheKey = 'rabbitmq:status';
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('RabbitMQ status served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await remainingService.getRabbitMQStatus();
  await redis.set(cacheKey, data, 30); // More frequent updates
  res.json({ ...data, cached: false });
}));

/**
 * GET /api/expirations/summary
 * Card 9: Expirations
 */
router.get('/expirations/summary', asyncHandler(async (req, res) => {
  const cacheKey = 'expirations:summary';
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Expirations served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await remainingService.getExpirations();
  await redis.set(cacheKey, data, 300); // 5 minutes cache
  res.json({ ...data, cached: false });
}));

module.exports = router;
