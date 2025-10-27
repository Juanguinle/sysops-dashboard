/**
 * Mock Performance Service
 * 
 * Generates realistic application performance metrics.
 * Replace with real NewRelic APM API in Phase 3.
 */

const logger = require('../config/logger');

/**
 * Generate performance metrics
 * @returns {Object}
 */
function generateMetrics() {
  const now = Date.now();
  const variance = Math.sin(now / 10000) * 0.1;
  
  // Response time: 100-200ms with variance
  const responseTime = Math.floor(142 + (variance * 100) + (Math.random() * 20 - 10));
  
  // Apdex score: 0.90-0.98
  const apdex = 0.94 + (variance * 0.04);
  
  // Throughput: 2500-3000 rpm
  const throughput = Math.floor(2847 + (variance * 500) + (Math.random() * 100 - 50));
  
  // Error rate: 0.10-0.20%
  const errorRate = 0.14 + (Math.random() * 0.06 - 0.03);
  
  return {
    responseTime: Math.max(100, Math.min(responseTime, 250)),
    apdex: parseFloat(Math.max(0.85, Math.min(apdex, 0.99)).toFixed(2)),
    throughput: Math.max(2000, Math.min(throughput, 3500)),
    errorRate: parseFloat(Math.max(0.05, Math.min(errorRate, 0.30)).toFixed(2)),
  };
}

/**
 * Get application performance metrics
 * @returns {Promise<Object>}
 */
async function getPerformanceMetrics() {
  logger.debug('Generating mock performance metrics');
  
  const metrics = generateMetrics();
  
  // Calculate status based on thresholds
  let status = 'healthy';
  if (metrics.responseTime > 200 || metrics.apdex < 0.90 || metrics.errorRate > 0.25) {
    status = 'critical';
  } else if (metrics.responseTime > 150 || metrics.apdex < 0.93 || metrics.errorRate > 0.15) {
    status = 'warning';
  }
  
  // Calculate trend (mock)
  const previousResponseTime = 154;
  const trend = metrics.responseTime < previousResponseTime ? 'down' : 'up';
  const trendPercentage = Math.abs(
    Math.floor((metrics.responseTime - previousResponseTime) / previousResponseTime * 100)
  );
  
  const response = {
    status,
    timestamp: new Date().toISOString(),
    metrics: {
      responseTime: {
        value: metrics.responseTime,
        unit: 'ms',
        formatted: `${metrics.responseTime}ms`,
        trend,
        trendPercentage,
      },
      apdex: {
        value: metrics.apdex,
        formatted: metrics.apdex.toFixed(2),
        threshold: 0.93,
      },
      throughput: {
        value: metrics.throughput,
        unit: 'rpm',
        formatted: `${(metrics.throughput / 1000).toFixed(1)}k req/min`,
      },
      errorRate: {
        value: metrics.errorRate,
        formatted: `${metrics.errorRate}%`,
        threshold: 0.15,
      },
    },
  };
  
  logger.info('Performance metrics retrieved', {
    responseTime: metrics.responseTime,
    apdex: metrics.apdex,
    status,
  });
  
  return response;
}

module.exports = {
  getPerformanceMetrics,
};
