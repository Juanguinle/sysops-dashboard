/**
 * Configuration Loader
 * 
 * Loads and validates environment variables for the application.
 * Provides typed configuration object with defaults.
 */

require('dotenv').config();

const config = {
  // Server Configuration
  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
    host: process.env.HOST || 'localhost',
    env: process.env.NODE_ENV || 'development',
  },

  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB, 10) || 0,
    retryStrategy: {
      maxAttempts: 10,
      initialDelay: 100,
      maxDelay: 3000,
    },
  },

  // NewRelic API Configuration
  newrelic: {
    apiKey: process.env.NEWRELIC_API_KEY,
    accountId: process.env.NEWRELIC_ACCOUNT_ID,
    region: process.env.NEWRELIC_REGION || 'US',
    baseUrl: process.env.NEWRELIC_REGION === 'EU' 
      ? 'https://api.eu.newrelic.com'
      : 'https://api.newrelic.com',
  },

  // AWS Configuration
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    eksClusterName: process.env.EKS_CLUSTER_NAME || 'production-cluster',
  },

  // GitHub API Configuration
  github: {
    token: process.env.GITHUB_TOKEN,
    org: process.env.GITHUB_ORG,
    repo: process.env.GITHUB_REPO,
    baseUrl: 'https://api.github.com',
  },

  // Slack API Configuration
  slack: {
    botToken: process.env.SLACK_BOT_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    channelIncidents: process.env.SLACK_CHANNEL_INCIDENTS || '#incidents',
  },

  // OAuth Configuration
  oauth: {
    github: {
      clientId: process.env.GITHUB_OAUTH_CLIENT_ID,
      clientSecret: process.env.GITHUB_OAUTH_CLIENT_SECRET,
      callbackUrl: process.env.GITHUB_OAUTH_CALLBACK_URL,
    },
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-in-production',
    expiration: process.env.JWT_EXPIRATION || '24h',
  },

  // Dashboard Configuration
  dashboard: {
    title: process.env.DASHBOARD_TITLE || 'SysOps Command Dashboard',
    refreshIntervals: {
      l0: parseInt(process.env.L0_REFRESH_INTERVAL, 10) || 60000, // 60s
      l1: parseInt(process.env.L1_REFRESH_INTERVAL, 10) || 30000, // 30s
      l2: parseInt(process.env.L2_REFRESH_INTERVAL, 10) || 10000, // 10s
      l3: parseInt(process.env.L3_REFRESH_INTERVAL, 10) || 300000, // 5min
    },
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15min
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
};

/**
 * Validates required configuration values
 * @throws {Error} if required config is missing
 */
function validateConfig() {
  const requiredForProduction = [
    ['newrelic.apiKey', config.newrelic.apiKey],
    ['newrelic.accountId', config.newrelic.accountId],
    ['jwt.secret', config.jwt.secret !== 'change-this-in-production'],
  ];

  if (config.server.env === 'production') {
    const missing = requiredForProduction
      .filter(([, value]) => !value)
      .map(([key]) => key);

    if (missing.length > 0) {
      throw new Error(
        `Missing required configuration for production: ${missing.join(', ')}`
      );
    }
  }

  // Warn about missing optional configs
  const optionalWarnings = [];
  
  if (!config.github.token) {
    optionalWarnings.push('GITHUB_TOKEN not set - deployment tracking disabled');
  }
  
  if (!config.slack.botToken) {
    optionalWarnings.push('SLACK_BOT_TOKEN not set - Slack integration disabled');
  }

  if (optionalWarnings.length > 0 && config.server.env !== 'test') {
    console.warn('Configuration warnings:', optionalWarnings);
  }
}

// Validate on load
try {
  validateConfig();
} catch (error) {
  console.error('Configuration validation failed:', error.message);
  if (config.server.env === 'production') {
    process.exit(1);
  }
}

module.exports = config;
