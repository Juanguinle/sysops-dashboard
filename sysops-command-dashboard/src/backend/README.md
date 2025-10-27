# Backend Implementation - Phase 1b

## What Was Created

### Core Infrastructure (5 files)

#### 1. `src/backend/server.js` - Main Express Server
**Purpose**: Entry point for the backend API

**Features**:
- Express.js application with security middleware (Helmet)
- CORS configuration (development: allow all, production: whitelist)
- Request/response logging
- Static file serving for frontend
- Graceful shutdown on SIGTERM/SIGINT
- Beautiful startup banner with connection info

**Endpoints Configured**:
- `GET /` - API information
- `GET /api` - Available endpoints list
- `GET /health/*` - Health check routes
- Static files from `src/frontend/`

**Middleware Stack**:
1. Helmet (security headers)
2. CORS
3. Body parser (JSON + URL-encoded)
4. Compression (gzip)
5. Request logger
6. Routes
7. 404 handler
8. Error handler

---

#### 2. `src/backend/config/index.js` - Configuration Loader
**Purpose**: Centralized environment variable management

**Configuration Sections**:
- **Server**: port, host, environment
- **Redis**: host, port, password, retry strategy
- **NewRelic**: API key, account ID, region, base URL
- **AWS**: region, credentials, EKS cluster name
- **GitHub**: token, org, repo
- **Slack**: bot token, signing secret, channels
- **OAuth**: GitHub OAuth credentials
- **JWT**: secret, expiration
- **Dashboard**: title, refresh intervals (L0-L3)
- **Logging**: level, format
- **Rate Limiting**: window, max requests

**Validation**:
- Checks required config in production
- Warns about missing optional configs
- Fails fast on production misconfig

---

#### 3. `src/backend/config/logger.js` - Winston Logger
**Purpose**: Structured logging with different formats per environment

**Features**:
- JSON logging in production
- Pretty colored logging in development
- Error stack traces included
- Metadata support
- Context helper for scoped logging
- File rotation in production (5MB × 5 files)
- Separate error.log and combined.log

**Log Levels**:
- error: 500+ errors, critical issues
- warn: 400+ errors, deprecated APIs
- info: HTTP requests, lifecycle events
- debug: Detailed debugging info

**Usage Example**:
```javascript
const logger = require('./config/logger');

logger.info('User logged in', { userId: 123 });

const scoped = logger.withContext({ service: 'newrelic' });
scoped.error('API failed', { statusCode: 500 });
```

---

#### 4. `src/backend/config/redis.js` - Redis Client
**Purpose**: Redis connection with automatic retry and caching utilities

**Features**:
- Exponential backoff retry strategy
- Connection state tracking
- Automatic JSON serialization/deserialization
- Helper methods for common operations
- Health check endpoint
- Graceful disconnect

**Retry Strategy**:
- Initial delay: 100ms
- Max delay: 3 seconds
- Max attempts: 10
- Exponential backoff: delay × 2^attempt

**API Methods**:
- `initialize()` - Connect to Redis
- `getClient()` - Get raw Redis client
- `isReady()` - Check connection status
- `set(key, value, ttl)` - Set with optional TTL
- `get(key)` - Get and parse JSON
- `del(...keys)` - Delete keys
- `exists(key)` - Check key existence
- `ttl(key)` - Get remaining TTL
- `disconnect()` - Close connection
- `healthCheck()` - Ping with latency

**Usage Example**:
```javascript
const redis = require('./config/redis');

await redis.initialize();

// Cache cluster health for 60s
await redis.set('cluster:health', { status: 'healthy' }, 60);

// Retrieve cached data
const health = await redis.get('cluster:health');
```

---

#### 5. `src/backend/middleware/errorHandler.js` - Error Handling
**Purpose**: Centralized error handling with consistent responses

**Components**:

**ApiError Class**:
- Custom error with statusCode
- Operational vs programming error distinction
- Timestamp tracking
- Stack trace capture

**Middleware Functions**:
- `notFoundHandler` - 404 handler for unknown routes
- `errorHandler` - Global error middleware
- `asyncHandler` - Wrapper for async route handlers
- `validationErrorHandler` - Schema validation errors

**Error Response Format**:
```json
{
  "success": false,
  "error": {
    "message": "Route not found: GET /api/invalid",
    "statusCode": 404,
    "timestamp": "2025-10-27T15:30:00.000Z"
  }
}
```

In development, includes stack trace and request details.

**Process Error Handlers**:
- `unhandledRejection` - Logs and exits in production
- `uncaughtException` - Logs and always exits

---

#### 6. `src/backend/routes/health.routes.js` - Health Endpoints
**Purpose**: Service health monitoring for operations and Kubernetes

**Endpoints**:

**GET /health** - Basic health check
```json
{
  "status": "healthy",
  "timestamp": "2025-10-27T15:30:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "0.1.0"
}
```

**GET /health/detailed** - Detailed with dependencies
```json
{
  "status": "healthy",
  "timestamp": "2025-10-27T15:30:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "0.1.0",
  "dependencies": {
    "redis": {
      "status": "up",
      "latency": "5ms",
      "connected": true
    }
  },
  "system": {
    "memory": {
      "rss": 45,
      "heapTotal": 20,
      "heapUsed": 15,
      "external": 2
    },
    "nodeVersion": "v18.17.0",
    "platform": "linux"
  },
  "responseTime": "12ms"
}
```

**GET /health/ready** - Kubernetes readiness probe
Returns 200 if Redis ready, 503 otherwise

**GET /health/live** - Kubernetes liveness probe
Always returns 200 if process alive

---

## Directory Structure Created

```
src/backend/
├── config/
│   ├── index.js          - Environment config loader
│   ├── logger.js         - Winston logger setup
│   └── redis.js          - Redis client with retry
├── middleware/
│   └── errorHandler.js   - Error handling middleware
├── routes/
│   └── health.routes.js  - Health check endpoints
├── services/             - (empty, ready for integrations)
├── utils/                - (empty, ready for helpers)
└── server.js             - Main Express application
```

---

## How to Run

### 1. Install Dependencies
```bash
cd sysops-command-dashboard
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your values
```

**Required for basic operation**:
```
PORT=3000
NODE_ENV=development
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Required for full functionality**:
```
NEWRELIC_API_KEY=your_key
NEWRELIC_ACCOUNT_ID=your_account
GITHUB_TOKEN=your_token
AWS_REGION=us-east-1
```

### 3. Start Redis (if not running)
```bash
# Using Docker
docker run -d -p 6379:6379 redis:7-alpine

# Or via Homebrew (macOS)
brew services start redis

# Or via apt (Linux)
sudo systemctl start redis
```

### 4. Start Server
```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

### 5. Verify Server Running
```bash
# Check basic health
curl http://localhost:3000/health

# Check detailed health (includes Redis)
curl http://localhost:3000/health/detailed

# View API info
curl http://localhost:3000/api
```

---

## Expected Output

```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   SysOps Command Dashboard - Backend Server          ║
║                                                       ║
║   Environment: development                            ║
║   Port:        3000                                   ║
║   Health:      http://localhost:3000/health           ║
║   API:         http://localhost:3000/api              ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

2025-10-27 15:30:00 [info]: Redis initialized successfully
2025-10-27 15:30:00 [info]: Server started {
  port: 3000,
  host: 'localhost',
  env: 'development',
  nodeVersion: 'v18.17.0'
}
```

---

## Testing Health Endpoints

### Basic Health Check
```bash
curl http://localhost:3000/health
```

**Expected Response**:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-27T15:30:00.000Z",
  "uptime": 45,
  "environment": "development",
  "version": "0.1.0"
}
```

### Detailed Health with Redis
```bash
curl http://localhost:3000/health/detailed
```

**Expected Response** (Redis connected):
```json
{
  "status": "healthy",
  "dependencies": {
    "redis": {
      "status": "up",
      "latency": "3ms",
      "connected": true
    }
  },
  "system": {
    "memory": {
      "rss": 42,
      "heapTotal": 18,
      "heapUsed": 12,
      "external": 1
    }
  }
}
```

**Expected Response** (Redis down):
```json
{
  "status": "degraded",
  "dependencies": {
    "redis": {
      "status": "down",
      "message": "Connection refused"
    }
  }
}
```

### Test 404 Handler
```bash
curl http://localhost:3000/invalid-route
```

**Expected Response**:
```json
{
  "success": false,
  "error": {
    "message": "Route not found: GET /invalid-route",
    "statusCode": 404,
    "timestamp": "2025-10-27T15:30:00.000Z"
  }
}
```

---

## Logging Output

### Development Mode
```
2025-10-27 15:30:00 [info]: Redis connecting... {
  "host": "localhost",
  "port": 6379,
  "db": 0
}
2025-10-27 15:30:00 [info]: Redis connection ready
2025-10-27 15:30:01 [info]: HTTP Request {
  "method": "GET",
  "path": "/health",
  "statusCode": 200,
  "duration": "5ms",
  "ip": "::1"
}
```

### Production Mode (JSON)
```json
{"level":"info","message":"Redis initialized successfully","service":"sysops-dashboard","env":"production","timestamp":"2025-10-27 15:30:00"}
{"level":"info","message":"HTTP Request","method":"GET","path":"/health","statusCode":200,"duration":"5ms","service":"sysops-dashboard","timestamp":"2025-10-27 15:30:01"}
```

---

## Next Steps

### Phase 2: First API Integration

**Recommended: NewRelic (Easiest)**
1. Create `src/backend/services/newrelic.service.js`
2. Implement `getApplications()` method
3. Create route `GET /api/cluster/health`
4. Connect to L0 Card 1 in frontend
5. Test with real NewRelic data

**Command**:
```
"Implement NewRelic service integration: fetch application health from NewRelic API, validate with schema, cache for 60s, expose via /api/cluster/health endpoint"
```

### Alternative: Mock Data Endpoint

If APIs not ready, create mock endpoint first:
```
"Create mock data endpoint /api/cluster/health returning realistic cluster health data matching L0 Card 1 structure"
```

---

## Troubleshooting

### Redis Connection Failed
**Error**: `Redis error: connect ECONNREFUSED`

**Solution**:
```bash
# Start Redis
docker run -d -p 6379:6379 redis:7-alpine

# Or check if running
redis-cli ping
# Should return: PONG
```

### Port Already in Use
**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Change port in .env
PORT=3001

# Or kill existing process
lsof -ti:3000 | xargs kill -9
```

### Module Not Found
**Error**: `Cannot find module 'express'`

**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Environment Variable Missing
**Warning**: `GITHUB_TOKEN not set - deployment tracking disabled`

**This is OK**: Optional integrations will be disabled. Configure when ready.

---

## Code Quality

### Features Implemented
- ✓ Structured logging with Winston
- ✓ Error handling with stack traces
- ✓ Redis connection retry logic
- ✓ Health checks for monitoring
- ✓ Graceful shutdown
- ✓ Request/response logging
- ✓ Security headers (Helmet)
- ✓ CORS configuration
- ✓ Environment validation
- ✓ Process error handlers

### Production Ready
- ✓ Graceful shutdown on SIGTERM
- ✓ Log rotation in production
- ✓ JSON logging for production
- ✓ Health endpoints for K8s
- ✓ Error tracking and logging
- ✓ Configuration validation
- ✓ Retry logic for dependencies

### Not Yet Implemented
- [ ] Authentication (OAuth)
- [ ] Rate limiting
- [ ] API integrations (NewRelic, AWS, etc.)
- [ ] Caching strategy
- [ ] Tests

---

## Files Summary

**Created**: 6 files  
**Total Lines**: ~850 lines of code  
**Dependencies Used**: express, cors, helmet, compression, redis, winston, dotenv

**Backend Status**: Foundation complete, ready for API integrations
