/**
 * Mock Cluster Health Service
 * 
 * Generates realistic cluster health data for development/testing.
 * Replace with real NewRelic/AWS integrations in Phase 2.
 */

const logger = require('../config/logger');

/**
 * Calculate cluster health status based on metrics
 * @param {Object} metrics
 * @returns {string} 'healthy', 'warning', or 'critical'
 */
function calculateHealthStatus(metrics) {
  const { nodeReadiness, podReadiness, availability, cpuUsage, memoryUsage } = metrics;
  
  // Critical conditions
  if (nodeReadiness < 0.75 || availability < 99.0 || cpuUsage > 90 || memoryUsage > 90) {
    return 'critical';
  }
  
  // Warning conditions
  if (nodeReadiness < 0.90 || availability < 99.9 || cpuUsage > 80 || memoryUsage > 80) {
    return 'warning';
  }
  
  return 'healthy';
}

/**
 * Generate mock cluster metrics
 * Simulates variation over time for realistic data
 */
function generateMockMetrics() {
  const now = Date.now();
  const variance = Math.sin(now / 10000) * 0.05; // Slow oscillation
  
  const nodesReady = 12;
  const nodesTotal = 12;
  const podsRunning = 247 + Math.floor(Math.random() * 5); // 247-251
  const podsTotal = 250;
  
  const cpuUsage = 68 + Math.floor(variance * 100) + Math.floor(Math.random() * 5);
  const memoryUsage = 72 + Math.floor(variance * 100) + Math.floor(Math.random() * 5);
  
  const availability = 99.97 + (Math.random() * 0.03 - 0.01); // 99.96-99.99
  
  return {
    nodes: {
      ready: nodesReady,
      total: nodesTotal,
      readiness: nodesReady / nodesTotal,
    },
    pods: {
      running: podsRunning,
      total: podsTotal,
      readiness: podsRunning / podsTotal,
    },
    resources: {
      cpuUsage: Math.min(Math.max(cpuUsage, 50), 95),
      memoryUsage: Math.min(Math.max(memoryUsage, 60), 95),
    },
    availability: parseFloat(availability.toFixed(2)),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Get cluster health summary
 * @returns {Promise<Object>}
 */
async function getClusterHealth() {
  logger.debug('Generating mock cluster health data');
  
  const metrics = generateMockMetrics();
  const status = calculateHealthStatus({
    nodeReadiness: metrics.nodes.readiness,
    podReadiness: metrics.pods.readiness,
    availability: metrics.availability,
    cpuUsage: metrics.resources.cpuUsage,
    memoryUsage: metrics.resources.memoryUsage,
  });
  
  const health = {
    status,
    statusText: status.toUpperCase(),
    timestamp: metrics.timestamp,
    cluster: {
      name: 'production-cluster',
      version: '1.28',
      region: 'us-east-1',
    },
    nodes: {
      ready: metrics.nodes.ready,
      total: metrics.nodes.total,
      status: `${metrics.nodes.ready}/${metrics.nodes.total} Ready`,
      readiness: `${Math.round(metrics.nodes.readiness * 100)}%`,
    },
    pods: {
      running: metrics.pods.running,
      total: metrics.pods.total,
      status: `${metrics.pods.running}/${metrics.pods.total} Running`,
      readiness: `${Math.round(metrics.pods.readiness * 100)}%`,
    },
    availability: {
      value: metrics.availability,
      formatted: `${metrics.availability}%`,
      status: metrics.availability >= 99.9 ? 'excellent' : 'good',
    },
    resources: {
      cpu: {
        usage: metrics.resources.cpuUsage,
        formatted: `${metrics.resources.cpuUsage}%`,
        status: metrics.resources.cpuUsage > 80 ? 'high' : 'normal',
      },
      memory: {
        usage: metrics.resources.memoryUsage,
        formatted: `${metrics.resources.memoryUsage}%`,
        status: metrics.resources.memoryUsage > 80 ? 'high' : 'normal',
      },
    },
  };
  
  logger.info('Cluster health retrieved', {
    status: health.status,
    nodeReadiness: health.nodes.readiness,
    availability: health.availability.value,
  });
  
  return health;
}

/**
 * Get detailed cluster metrics (for L1 view)
 * @returns {Promise<Object>}
 */
async function getDetailedMetrics() {
  logger.debug('Generating detailed cluster metrics');
  
  const baseMetrics = generateMockMetrics();
  
  return {
    ...baseMetrics,
    nodes: {
      ...baseMetrics.nodes,
      details: [
        { name: 'node-1', status: 'Ready', cpu: 65, memory: 70 },
        { name: 'node-2', status: 'Ready', cpu: 72, memory: 68 },
        { name: 'node-3', status: 'Ready', cpu: 68, memory: 75 },
        { name: 'node-4', status: 'Ready', cpu: 70, memory: 73 },
        { name: 'node-5', status: 'Ready', cpu: 66, memory: 71 },
        { name: 'node-6', status: 'Ready', cpu: 69, memory: 74 },
        { name: 'node-7', status: 'Ready', cpu: 71, memory: 69 },
        { name: 'node-8', status: 'Ready', cpu: 64, memory: 72 },
        { name: 'node-9', status: 'Ready', cpu: 67, memory: 70 },
        { name: 'node-10', status: 'Ready', cpu: 73, memory: 76 },
        { name: 'node-11', status: 'Ready', cpu: 65, memory: 68 },
        { name: 'node-12', status: 'Ready', cpu: 68, memory: 71 },
      ],
    },
    namespaces: [
      { name: 'default', pods: 45, cpu: 25, memory: 30 },
      { name: 'kube-system', pods: 32, cpu: 15, memory: 20 },
      { name: 'production', pods: 120, cpu: 45, memory: 50 },
      { name: 'staging', pods: 30, cpu: 10, memory: 12 },
      { name: 'monitoring', pods: 20, cpu: 5, memory: 8 },
    ],
  };
}

module.exports = {
  getClusterHealth,
  getDetailedMetrics,
  calculateHealthStatus,
};
