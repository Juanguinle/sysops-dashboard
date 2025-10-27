/**
 * SysOps Command Dashboard - Backend Server
 * 
 * Express.js API server for dashboard data aggregation.
 * Connects to external APIs (NewRelic, AWS, GitHub, Slack) and caches results.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');

// Internal modules
const config = require('./config');
const logger = require('./config/logger');
const redis = require('./config/redis');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health.routes');
const clusterRoutes = require('./routes/cluster.routes');
const deploymentsRoutes = require('./routes/deployments.routes');
const incidentsRoutes = require('./routes/incidents.routes');
const performanceRoutes = require('./routes/performance.routes');
const remainingRoutes = require('./routes/remaining.routes');

// Initialize Express app
const app = express();

/**
 * Middleware Configuration
 */

// Security headers
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for development
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
const corsOptions = {
  origin: config.server.env === 'production' 
    ? ['https://yourdomain.com'] // Replace with actual domain
    : '*',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logContext = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
    };
    
    if (res.statusCode >= 400) {
      logger.warn('HTTP Request', logContext);
    } else {
      logger.info('HTTP Request', logContext);
    }
  });
  
  next();
});

/**
 * Static Files
 * Serve frontend files from src/frontend
 */
app.use(express.static(path.join(__dirname, '../frontend')));

/**
 * API Routes
 */
app.use('/health', healthRoutes);
app.use('/api/cluster', clusterRoutes);
app.use('/api/deployments', deploymentsRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api', remainingRoutes); // Handles /api/errors, /api/costs, /api/database, /api/rabbitmq, /api/expirations

// Root endpoint - API information
app.get('/', (req, res) => {
  res.json({
    name: 'SysOps Command Dashboard API',
    version: require('../../package.json').version,
    status: 'operational',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      healthDetailed: '/health/detailed',
      readiness: '/health/ready',
      liveness: '/health/live',
      documentation: '/docs',
    },
  });
});

// API root
app.get('/api', (req, res) => {
  res.json({
    message: 'SysOps Command Dashboard API',
    version: require('../../package.json').version,
    availableEndpoints: [
      'GET /api/cluster/health - Cluster health status',
      'GET /api/deployments/recent - Recent deployments',
      'GET /api/incidents/active - Active incidents',
      'GET /api/performance/metrics - Performance metrics',
      'GET /api/errors/rate - Error rate statistics',
      'GET /api/costs/summary - Infrastructure costs',
      'GET /api/database/health - Database health',
      'GET /api/rabbitmq/status - RabbitMQ status',
      'GET /api/expirations/summary - Expiration tracking',
    ],
  });
});

/**
 * Error Handling
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Server Initialization
 */
async function startServer() {
  try {
    // Initialize Redis connection (optional in development)
    logger.info('Initializing Redis connection...');
    try {
      await redis.initialize();
      logger.info('Redis initialized successfully');
    } catch (redisError) {
      if (config.server.env === 'production') {
        logger.error('Redis required in production', { error: redisError.message });
        throw redisError;
      }
      logger.warn('Redis connection failed - running in degraded mode', {
        error: redisError.message,
        note: 'Caching disabled. Start Redis with: docker run -d -p 6379:6379 redis:7-alpine',
      });
    }

    // Start HTTP server
    const server = app.listen(config.server.port, config.server.host, () => {
      logger.info('Server started', {
        port: config.server.port,
        host: config.server.host,
        env: config.server.env,
        nodeVersion: process.version,
      });
      
      console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   SysOps Command Dashboard - Backend Server          ║
║                                                       ║
║   Environment: ${config.server.env.padEnd(38)}║
║   Port:        ${String(config.server.port).padEnd(38)}║
║   Health:      http://${config.server.host}:${config.server.port}/health${' '.repeat(18)}║
║   API:         http://${config.server.host}:${config.server.port}/api${' '.repeat(21)}║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received, starting graceful shutdown...`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        // Close Redis connection
        await redis.disconnect();
        
        logger.info('Graceful shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
}

// Start server if not in test mode
if (require.main === module) {
  startServer();
}

module.exports = app;
