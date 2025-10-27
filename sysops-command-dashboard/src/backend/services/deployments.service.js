/**
 * Mock Deployments Service
 * 
 * Generates realistic deployment history for development/testing.
 * Replace with real GitHub Actions API in Phase 3.
 */

const logger = require('../config/logger');

// Mock deployment data
const DEPLOYMENT_TEMPLATES = [
  { service: 'api-gateway', environment: 'production', author: 'juan' },
  { service: 'payment-service', environment: 'production', author: 'maria' },
  { service: 'auth-service', environment: 'production', author: 'carlos' },
  { service: 'notification-service', environment: 'staging', author: 'juan' },
  { service: 'analytics-service', environment: 'production', author: 'ana' },
  { service: 'user-service', environment: 'production', author: 'pedro' },
];

/**
 * Generate realistic deployment history for last 24 hours
 * @param {number} count - Number of deployments to generate
 * @returns {Array}
 */
function generateDeployments(count = 8) {
  const now = Date.now();
  const deployments = [];
  
  for (let i = 0; i < count; i++) {
    const template = DEPLOYMENT_TEMPLATES[i % DEPLOYMENT_TEMPLATES.length];
    
    // Deployments spread over last 24 hours
    const hoursAgo = Math.floor(Math.random() * 24);
    const minutesAgo = Math.floor(Math.random() * 60);
    const timestamp = new Date(now - (hoursAgo * 3600000) - (minutesAgo * 60000));
    
    // 87.5% success rate (7/8)
    const isSuccess = i !== 3; // Make 4th deployment fail for testing
    
    const deployment = {
      id: `deploy-${Date.now()}-${i}`,
      service: template.service,
      environment: template.environment,
      status: isSuccess ? 'success' : 'failed',
      author: template.author,
      commit: generateCommitHash(),
      branch: template.environment === 'production' ? 'main' : 'develop',
      timestamp: timestamp.toISOString(),
      duration: Math.floor(Math.random() * 300) + 60, // 60-360 seconds
      version: `v${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 100)}`,
    };
    
    deployments.push(deployment);
  }
  
  // Sort by timestamp (most recent first)
  return deployments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Generate realistic commit hash
 * @returns {string}
 */
function generateCommitHash() {
  const chars = '0123456789abcdef';
  let hash = '';
  for (let i = 0; i < 7; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

/**
 * Calculate deployment statistics
 * @param {Array} deployments
 * @returns {Object}
 */
function calculateStats(deployments) {
  const total = deployments.length;
  const successful = deployments.filter(d => d.status === 'success').length;
  const failed = deployments.filter(d => d.status === 'failed').length;
  const inProgress = deployments.filter(d => d.status === 'in_progress').length;
  
  const successRate = total > 0 ? (successful / total * 100).toFixed(1) : 0;
  
  // Get latest deployment
  const latest = deployments.length > 0 ? deployments[0] : null;
  
  return {
    total,
    successful,
    failed,
    inProgress,
    successRate: parseFloat(successRate),
    latest: latest ? {
      service: latest.service,
      version: latest.version,
      status: latest.status,
      timestamp: latest.timestamp,
    } : null,
  };
}

/**
 * Get recent deployments (last 24 hours)
 * @returns {Promise<Object>}
 */
async function getRecentDeployments() {
  logger.debug('Generating mock deployment data');
  
  const deployments = generateDeployments(8);
  const stats = calculateStats(deployments);
  
  const response = {
    timeframe: '24h',
    timestamp: new Date().toISOString(),
    stats,
    deployments,
  };
  
  logger.info('Deployments retrieved', {
    total: stats.total,
    successRate: stats.successRate,
    latest: stats.latest?.service,
  });
  
  return response;
}

/**
 * Get deployment details by ID
 * @param {string} deploymentId
 * @returns {Promise<Object>}
 */
async function getDeploymentDetails(deploymentId) {
  logger.debug('Getting deployment details', { deploymentId });
  
  // Generate single deployment for the ID
  const template = DEPLOYMENT_TEMPLATES[0];
  
  const deployment = {
    id: deploymentId,
    service: template.service,
    environment: template.environment,
    status: 'success',
    author: template.author,
    commit: generateCommitHash(),
    branch: 'main',
    timestamp: new Date().toISOString(),
    duration: 145,
    version: 'v2.4.1',
    logs: [
      { time: '00:00', message: 'Starting deployment pipeline...' },
      { time: '00:12', message: 'Building Docker image...' },
      { time: '00:45', message: 'Pushing to registry...' },
      { time: '01:20', message: 'Deploying to Kubernetes...' },
      { time: '02:15', message: 'Running health checks...' },
      { time: '02:25', message: 'Deployment successful!' },
    ],
  };
  
  return deployment;
}

module.exports = {
  getRecentDeployments,
  getDeploymentDetails,
  calculateStats,
};
