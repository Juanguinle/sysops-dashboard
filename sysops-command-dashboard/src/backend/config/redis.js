/**
 * Redis Client Configuration
 * 
 * Redis connection with automatic retry logic and error handling.
 * Implements exponential backoff for connection failures.
 */

const redis = require('redis');
const config = require('./index');
const logger = require('./logger');

let client = null;
let isConnected = false;
let connectionAttempts = 0;

/**
 * Calculate delay for exponential backoff
 * @param {number} attempt - Current attempt number
 * @returns {number} Delay in milliseconds
 */
function getRetryDelay(attempt) {
  const { initialDelay, maxDelay } = config.redis.retryStrategy;
  const delay = Math.min(initialDelay * Math.pow(2, attempt), maxDelay);
  return delay;
}

/**
 * Create Redis client with configuration
 * @returns {Promise<RedisClient>}
 */
async function createClient() {
  const options = {
    socket: {
      host: config.redis.host,
      port: config.redis.port,
      reconnectStrategy: (retries) => {
        if (retries > config.redis.retryStrategy.maxAttempts) {
          logger.error('Redis max reconnection attempts reached', { retries });
          return new Error('Max reconnection attempts reached');
        }
        
        const delay = getRetryDelay(retries);
        logger.warn('Redis reconnecting', { retries, delay });
        return delay;
      },
    },
  };

  // Add password if configured
  if (config.redis.password) {
    options.password = config.redis.password;
  }

  // Add database number if configured
  if (config.redis.db) {
    options.database = config.redis.db;
  }

  const redisClient = redis.createClient(options);

  // Event handlers
  redisClient.on('connect', () => {
    logger.info('Redis connecting...', {
      host: config.redis.host,
      port: config.redis.port,
      db: config.redis.db,
    });
  });

  redisClient.on('ready', () => {
    isConnected = true;
    connectionAttempts = 0;
    logger.info('Redis connection ready');
  });

  redisClient.on('error', (err) => {
    isConnected = false;
    logger.error('Redis error', { error: err.message, stack: err.stack });
  });

  redisClient.on('end', () => {
    isConnected = false;
    logger.warn('Redis connection closed');
  });

  redisClient.on('reconnecting', () => {
    connectionAttempts += 1;
    logger.info('Redis reconnecting', { attempts: connectionAttempts });
  });

  // Connect to Redis
  await redisClient.connect();

  return redisClient;
}

/**
 * Initialize Redis connection
 * @returns {Promise<void>}
 */
async function initialize() {
  if (client) {
    logger.warn('Redis client already initialized');
    return;
  }

  try {
    client = await createClient();
    logger.info('Redis initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize Redis', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

/**
 * Get Redis client instance
 * @returns {RedisClient}
 * @throws {Error} if client not initialized
 */
function getClient() {
  if (!client) {
    throw new Error('Redis client not initialized. Call initialize() first.');
  }
  return client;
}

/**
 * Check if Redis is connected
 * @returns {boolean}
 */
function isReady() {
  return isConnected && client !== null;
}

/**
 * Set value with optional TTL
 * @param {string} key
 * @param {any} value
 * @param {number} [ttl] - TTL in seconds
 * @returns {Promise<string>}
 */
async function set(key, value, ttl = null) {
  if (!client || !isConnected) {
    logger.debug('Redis not available, skipping cache set', { key });
    return 'OK'; // Return success to not break flow
  }
  
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
  
  if (ttl) {
    return client.setEx(key, ttl, stringValue);
  }
  
  return client.set(key, stringValue);
}

/**
 * Get value and parse JSON if applicable
 * @param {string} key
 * @returns {Promise<any>}
 */
async function get(key) {
  if (!client || !isConnected) {
    logger.debug('Redis not available, cache miss', { key });
    return null;
  }
  
  const value = await client.get(key);
  
  if (!value) {
    return null;
  }
  
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/**
 * Delete key(s)
 * @param {...string} keys
 * @returns {Promise<number>}
 */
async function del(...keys) {
  return client.del(keys);
}

/**
 * Check if key exists
 * @param {string} key
 * @returns {Promise<boolean>}
 */
async function exists(key) {
  const result = await client.exists(key);
  return result === 1;
}

/**
 * Get TTL for key
 * @param {string} key
 * @returns {Promise<number>} TTL in seconds, -1 if no TTL, -2 if key doesn't exist
 */
async function ttl(key) {
  return client.ttl(key);
}

/**
 * Close Redis connection gracefully
 * @returns {Promise<void>}
 */
async function disconnect() {
  if (client) {
    await client.quit();
    client = null;
    isConnected = false;
    logger.info('Redis disconnected gracefully');
  }
}

/**
 * Health check for Redis connection
 * @returns {Promise<Object>}
 */
async function healthCheck() {
  try {
    if (!client) {
      return {
        status: 'down',
        message: 'Redis client not initialized',
      };
    }

    const start = Date.now();
    await client.ping();
    const latency = Date.now() - start;

    return {
      status: 'up',
      latency: `${latency}ms`,
      connected: isConnected,
    };
  } catch (error) {
    return {
      status: 'down',
      message: error.message,
    };
  }
}

module.exports = {
  initialize,
  getClient,
  isReady,
  set,
  get,
  del,
  exists,
  ttl,
  disconnect,
  healthCheck,
};
