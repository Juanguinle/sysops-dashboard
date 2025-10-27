/**
 * Mock Services - Cards 5-9
 * 
 * All remaining mock services in one file for speed.
 * Split into separate files in production.
 */

const logger = require('../config/logger');

/**
 * ERROR RATE SERVICE (Card 5)
 */
function generateErrorMetrics() {
  const now = Date.now();
  const variance = Math.sin(now / 10000) * 0.05;
  
  const errorRate = 0.14 + variance;
  const errors5xx = Math.floor(24 + Math.random() * 10);
  const errors4xx = Math.floor(203 + Math.random() * 30);
  const totalErrors = errors5xx + errors4xx;
  
  return {
    errorRate: parseFloat(Math.max(0.05, Math.min(errorRate, 0.30)).toFixed(2)),
    errors5xx,
    errors4xx,
    totalErrors,
    trend: errorRate < 0.14 ? 'down' : 'up',
    trendPercentage: 12,
  };
}

async function getErrorRate() {
  logger.debug('Generating error rate metrics');
  
  const metrics = generateErrorMetrics();
  
  let status = 'healthy';
  if (metrics.errorRate > 0.25 || metrics.errors5xx > 50) {
    status = 'critical';
  } else if (metrics.errorRate > 0.15 || metrics.errors5xx > 30) {
    status = 'warning';
  }
  
  return {
    status,
    timestamp: new Date().toISOString(),
    metrics: {
      errorRate: {
        value: metrics.errorRate,
        formatted: `${metrics.errorRate}%`,
      },
      errors5xx: metrics.errors5xx,
      errors4xx: metrics.errors4xx,
      totalErrors: metrics.totalErrors,
      trend: metrics.trend,
      trendPercentage: metrics.trendPercentage,
      topFailingService: 'payment-gateway',
    },
  };
}

/**
 * INFRASTRUCTURE COSTS SERVICE (Card 6)
 */
function generateCostMetrics() {
  const baseSpend = 18420;
  const variance = Math.random() * 500 - 250;
  const monthlySpend = Math.floor(baseSpend + variance);
  
  const compute = Math.floor(monthlySpend * 0.67);
  const storage = Math.floor(monthlySpend * 0.21);
  const network = monthlySpend - compute - storage;
  
  return {
    monthlySpend,
    compute,
    storage,
    network,
    vsLastMonth: 14,
    budgetUsed: 82,
  };
}

async function getCosts() {
  logger.debug('Generating cost metrics');
  
  const metrics = generateCostMetrics();
  
  let status = 'healthy';
  if (metrics.budgetUsed > 90 || metrics.vsLastMonth > 20) {
    status = 'critical';
  } else if (metrics.budgetUsed > 70 || metrics.vsLastMonth > 10) {
    status = 'warning';
  }
  
  return {
    status,
    timestamp: new Date().toISOString(),
    metrics: {
      monthlySpend: {
        value: metrics.monthlySpend,
        formatted: `$${metrics.monthlySpend.toLocaleString()}`,
      },
      breakdown: {
        compute: { value: metrics.compute, percentage: 67 },
        storage: { value: metrics.storage, percentage: 21 },
        network: { value: metrics.network, percentage: 12 },
      },
      vsLastMonth: metrics.vsLastMonth,
      budgetUsed: metrics.budgetUsed,
    },
  };
}

/**
 * DATABASE HEALTH SERVICE (Card 7)
 */
function generateDatabaseMetrics() {
  const connections = Math.floor(142 + Math.random() * 20);
  const maxConnections = 500;
  const avgQueryTime = parseFloat((8.3 + Math.random() * 2).toFixed(1));
  const replicationLag = parseFloat((0.2 + Math.random() * 0.3).toFixed(1));
  const storageUsed = 67 + Math.floor(Math.random() * 3);
  const slowQueries = Math.floor(3 + Math.random() * 5);
  
  return {
    connections,
    maxConnections,
    avgQueryTime,
    replicationLag,
    storageUsed,
    storageTotal: 3200, // GB
    slowQueries,
  };
}

async function getDatabaseHealth() {
  logger.debug('Generating database health metrics');
  
  const metrics = generateDatabaseMetrics();
  
  const connectionPct = metrics.connections / metrics.maxConnections * 100;
  
  let status = 'healthy';
  if (connectionPct > 90 || metrics.avgQueryTime > 50 || metrics.replicationLag > 5) {
    status = 'critical';
  } else if (connectionPct > 80 || metrics.avgQueryTime > 20 || metrics.replicationLag > 1) {
    status = 'warning';
  }
  
  return {
    status,
    statusText: status === 'healthy' ? 'OPTIMAL' : status.toUpperCase(),
    timestamp: new Date().toISOString(),
    metrics: {
      connections: {
        current: metrics.connections,
        max: metrics.maxConnections,
        percentage: Math.floor(connectionPct),
        formatted: `${metrics.connections}/${metrics.maxConnections}`,
      },
      queryTime: {
        value: metrics.avgQueryTime,
        formatted: `${metrics.avgQueryTime}ms`,
      },
      replicationLag: {
        value: metrics.replicationLag,
        formatted: `${metrics.replicationLag}s`,
      },
      storage: {
        used: metrics.storageUsed,
        total: 100,
        formatted: `${metrics.storageUsed}%`,
      },
      slowQueries: metrics.slowQueries,
    },
  };
}

/**
 * RABBITMQ SERVICE (Card 8)
 */
function generateRabbitMQMetrics() {
  const messageRate = Math.floor(2847 + Math.random() * 200 - 100);
  const queueDepth = Math.floor(1234 + Math.random() * 300);
  const consumers = 18;
  const totalConsumers = 18;
  const unacked = Math.floor(47 + Math.random() * 30);
  const memoryUsed = 58 + Math.floor(Math.random() * 5);
  const connections = Math.floor(42 + Math.random() * 10);
  
  return {
    messageRate,
    queueDepth,
    consumers,
    totalConsumers,
    unacked,
    memoryUsed,
    memoryTotal: 5000, // MB
    connections,
    maxConnections: 100,
  };
}

async function getRabbitMQStatus() {
  logger.debug('Generating RabbitMQ metrics');
  
  const metrics = generateRabbitMQMetrics();
  
  let status = 'healthy';
  if (metrics.queueDepth > 50000 || metrics.memoryUsed > 85 || metrics.consumers < metrics.totalConsumers - 2) {
    status = 'critical';
  } else if (metrics.queueDepth > 10000 || metrics.memoryUsed > 70 || metrics.consumers < metrics.totalConsumers) {
    status = 'warning';
  }
  
  return {
    status,
    timestamp: new Date().toISOString(),
    metrics: {
      messageRate: {
        value: metrics.messageRate,
        formatted: `${metrics.messageRate.toLocaleString()} msg/s`,
      },
      queueDepth: {
        value: metrics.queueDepth,
        formatted: `${metrics.queueDepth.toLocaleString()} msgs`,
      },
      consumers: {
        active: metrics.consumers,
        total: metrics.totalConsumers,
        formatted: `${metrics.consumers}/${metrics.totalConsumers}`,
      },
      unacked: metrics.unacked,
      memory: {
        used: metrics.memoryUsed,
        formatted: `${metrics.memoryUsed}%`,
      },
      connections: {
        current: metrics.connections,
        max: metrics.maxConnections,
        formatted: `${metrics.connections}/${metrics.maxConnections}`,
      },
    },
  };
}

/**
 * EXPIRATIONS SERVICE (Card 9)
 */
function generateExpirations() {
  return {
    total: 7,
    sslCerts: 3,
    servicePlans: 2,
    apiKeys: 1,
    domains: 1,
    expired: 0,
    items: [
      { type: 'ssl', name: 'api.company.com', daysLeft: 14 },
      { type: 'ssl', name: 'app.company.com', daysLeft: 22 },
      { type: 'ssl', name: 'cdn.company.com', daysLeft: 28 },
      { type: 'plan', name: 'NewRelic Pro', daysLeft: 18 },
      { type: 'plan', name: 'Datadog Standard', daysLeft: 25 },
      { type: 'key', name: 'GitHub PAT', daysLeft: 12 },
      { type: 'domain', name: 'api.company.com', daysLeft: 45 },
    ],
  };
}

async function getExpirations() {
  logger.debug('Generating expiration data');
  
  const data = generateExpirations();
  
  let status = 'healthy';
  if (data.expired > 0 || data.total > 10) {
    status = 'critical';
  } else if (data.total > 0) {
    status = 'warning';
  }
  
  return {
    status,
    timestamp: new Date().toISOString(),
    summary: {
      total: data.total,
      sslCerts: data.sslCerts,
      servicePlans: data.servicePlans,
      apiKeys: data.apiKeys,
      domains: data.domains,
      expired: data.expired,
    },
    items: data.items,
  };
}

module.exports = {
  getErrorRate,
  getCosts,
  getDatabaseHealth,
  getRabbitMQStatus,
  getExpirations,
};
