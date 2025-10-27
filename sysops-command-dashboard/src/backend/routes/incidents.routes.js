/**
 * Incidents Routes
 */

const express = require('express');
const incidentsService = require('../services/incidents.service');
const redis = require('../config/redis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();
const CACHE_TTL = 60;

/**
 * GET /api/incidents/active
 */
router.get('/active', asyncHandler(async (req, res) => {
  const cacheKey = 'incidents:active';
  
  const cached = await redis.get(cacheKey);
  if (cached) {
    logger.debug('Incidents served from cache');
    return res.json({ ...cached, cached: true });
  }
  
  const data = await incidentsService.getActiveIncidents();
  await redis.set(cacheKey, data, CACHE_TTL);
  
  res.json({ ...data, cached: false });
}));

module.exports = router;
