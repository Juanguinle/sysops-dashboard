/**
 * Mock Incidents Service
 * 
 * Generates realistic incident data for development/testing.
 * Replace with real PagerDuty/Slack API in Phase 3.
 */

const logger = require('../config/logger');

const INCIDENT_TEMPLATES = [
  { 
    title: 'High API latency in payment-service',
    severity: 'high',
    service: 'payment-service',
    assignee: 'maria'
  },
  { 
    title: 'Database connection pool exhaustion',
    severity: 'high',
    service: 'user-service',
    assignee: 'carlos'
  },
  { 
    title: 'Memory leak in notification worker',
    severity: 'medium',
    service: 'notification-service',
    assignee: 'ana'
  },
  { 
    title: 'SSL certificate expiring in 7 days',
    severity: 'medium',
    service: 'api-gateway',
    assignee: 'juan'
  },
  { 
    title: 'Disk space warning on prod-db-1',
    severity: 'low',
    service: 'infrastructure',
    assignee: 'pedro'
  },
];

/**
 * Generate active incidents
 * @returns {Array}
 */
function generateIncidents() {
  const now = Date.now();
  const activeCount = 3; // Always 3 active for demo
  
  const incidents = [];
  
  for (let i = 0; i < activeCount; i++) {
    const template = INCIDENT_TEMPLATES[i];
    const hoursAgo = Math.floor(Math.random() * 12) + 1;
    const createdAt = new Date(now - (hoursAgo * 3600000));
    
    incidents.push({
      id: `INC-${Math.floor(10000 + Math.random() * 90000)}`,
      title: template.title,
      severity: template.severity,
      status: 'open',
      service: template.service,
      assignee: template.assignee,
      createdAt: createdAt.toISOString(),
      updatedAt: new Date(now - (Math.random() * 3600000)).toISOString(),
      acknowledgedAt: Math.random() > 0.3 ? new Date(now - (Math.random() * 3600000)).toISOString() : null,
      mttr: null, // null for active incidents
    });
  }
  
  // Add resolved incidents for stats
  const resolvedCount = 12;
  for (let i = 0; i < resolvedCount; i++) {
    const hoursAgo = Math.floor(Math.random() * 24) + 12;
    const createdAt = new Date(now - (hoursAgo * 3600000));
    const resolvedAt = new Date(createdAt.getTime() + (Math.floor(Math.random() * 60) + 5) * 60000);
    const mttr = Math.floor((resolvedAt - createdAt) / 60000); // minutes
    
    incidents.push({
      id: `INC-${Math.floor(10000 + Math.random() * 90000)}`,
      title: INCIDENT_TEMPLATES[i % INCIDENT_TEMPLATES.length].title,
      severity: i % 5 === 0 ? 'critical' : i % 3 === 0 ? 'high' : 'medium',
      status: 'resolved',
      service: INCIDENT_TEMPLATES[i % INCIDENT_TEMPLATES.length].service,
      createdAt: createdAt.toISOString(),
      resolvedAt: resolvedAt.toISOString(),
      mttr,
    });
  }
  
  return incidents;
}

/**
 * Calculate incident statistics
 * @param {Array} incidents
 * @returns {Object}
 */
function calculateStats(incidents) {
  const active = incidents.filter(i => i.status === 'open');
  const resolved = incidents.filter(i => i.status === 'resolved');
  
  const bySeverity = {
    critical: active.filter(i => i.severity === 'critical').length,
    high: active.filter(i => i.severity === 'high').length,
    medium: active.filter(i => i.severity === 'medium').length,
    low: active.filter(i => i.severity === 'low').length,
  };
  
  // Calculate average MTTR from resolved incidents
  const mttrValues = resolved.map(i => i.mttr).filter(Boolean);
  const avgMTTR = mttrValues.length > 0
    ? Math.floor(mttrValues.reduce((a, b) => a + b, 0) / mttrValues.length)
    : 0;
  
  return {
    total: active.length,
    critical: bySeverity.critical,
    high: bySeverity.high,
    medium: bySeverity.medium,
    low: bySeverity.low,
    resolved: resolved.length,
    mttr: avgMTTR,
  };
}

/**
 * Get active incidents
 * @returns {Promise<Object>}
 */
async function getActiveIncidents() {
  logger.debug('Generating mock incident data');
  
  const incidents = generateIncidents();
  const active = incidents.filter(i => i.status === 'open');
  const stats = calculateStats(incidents);
  
  const response = {
    timeframe: '24h',
    timestamp: new Date().toISOString(),
    stats,
    incidents: active.sort((a, b) => {
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    }),
  };
  
  logger.info('Incidents retrieved', {
    active: stats.total,
    critical: stats.critical,
    high: stats.high,
    mttr: stats.mttr,
  });
  
  return response;
}

module.exports = {
  getActiveIncidents,
  calculateStats,
};
