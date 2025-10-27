# Redis Setup Guide

The backend can run WITHOUT Redis in development (degraded mode, no caching), but Redis is recommended for optimal performance and required for production.

## Quick Start Options

### Option 1: Docker (Recommended)

```bash
# Start Redis container
docker run -d --name sysops-redis -p 6379:6379 redis:7-alpine

# Verify running
docker ps | grep sysops-redis

# Test connection
redis-cli ping
# Should return: PONG

# Stop Redis
docker stop sysops-redis

# Restart Redis
docker start sysops-redis

# Remove Redis
docker rm -f sysops-redis
```

### Option 2: Homebrew (macOS)

```bash
# Install Redis
brew install redis

# Start Redis as service
brew services start redis

# Or start manually
redis-server /usr/local/etc/redis.conf

# Test connection
redis-cli ping

# Stop service
brew services stop redis
```

### Option 3: APT (Ubuntu/Debian)

```bash
# Install Redis
sudo apt update
sudo apt install redis-server

# Start Redis
sudo systemctl start redis-server

# Enable on boot
sudo systemctl enable redis-server

# Test connection
redis-cli ping

# Stop Redis
sudo systemctl stop redis-server
```

### Option 4: Skip Redis (Development Only)

The server will start in "degraded mode" without Redis:
- ✓ All endpoints work
- ✗ No caching (every request hits external APIs)
- ✗ Slower response times
- ⚠ Rate limits may be hit faster

**When you see**:
```
[warn]: Redis connection failed - running in degraded mode
[warn]: Caching disabled. Start Redis with: docker run -d -p 6379:6379 redis:7-alpine
```

This is OK for development. Server will continue to run.

---

## Verify Redis is Running

```bash
# Test ping
redis-cli ping
# Should return: PONG

# Check if port is listening
lsof -i :6379
# or
netstat -an | grep 6379

# Check Redis logs (Docker)
docker logs sysops-redis

# Monitor Redis commands (optional)
redis-cli monitor
```

---

## Redis Configuration

The backend connects to Redis with these defaults (from `.env`):

```bash
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

### Custom Configuration

If Redis is running on different host/port:

```bash
# Edit .env
REDIS_HOST=redis.example.com
REDIS_PORT=6380
REDIS_PASSWORD=your_password
REDIS_DB=1
```

### Production Setup

For production, use managed Redis:
- **AWS ElastiCache** (recommended)
- **Redis Cloud**
- **Heroku Redis**
- **DigitalOcean Managed Redis**

Update `.env` with connection details:
```bash
REDIS_HOST=your-cluster.cache.amazonaws.com
REDIS_PORT=6379
REDIS_PASSWORD=your_auth_token
```

---

## Troubleshooting

### Port Already in Use

**Error**: `Error: bind: Address already in use`

```bash
# Find process using port 6379
lsof -ti:6379

# Kill process
kill -9 $(lsof -ti:6379)

# Or use different port
docker run -d -p 6380:6379 redis:7-alpine
# Update .env: REDIS_PORT=6380
```

### Permission Denied

**Error**: `Error: Got permission denied while trying to connect`

```bash
# Docker: Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Or run with sudo (not recommended)
sudo docker run -d -p 6379:6379 redis:7-alpine
```

### Connection Refused After Docker Stop

```bash
# Redis container stopped, restart it
docker start sysops-redis

# Or create new container
docker run -d --name sysops-redis -p 6379:6379 redis:7-alpine
```

### Redis CLI Not Found

```bash
# Install redis-tools
# Ubuntu/Debian
sudo apt install redis-tools

# macOS
brew install redis

# Or use Docker
docker exec -it sysops-redis redis-cli ping
```

---

## Redis Usage in Backend

### Cache Keys Used

```
cluster:health:{cluster_id}           - TTL: 60s
github:deployments:{repo}:{env}       - TTL: 60s  
newrelic:incidents:{account_id}       - TTL: 60s
aws:eks:{cluster_name}:status         - TTL: 60s
app:performance:metrics               - TTL: 30s
errors:rate:{timeframe}               - TTL: 30s
database:health:{instance}            - TTL: 60s
rabbitmq:status                       - TTL: 30s
expirations:summary                   - TTL: 300s
```

### Cache Inspection

```bash
# Connect to Redis
redis-cli

# List all keys
KEYS *

# Get specific key
GET cluster:health:production

# Check TTL
TTL cluster:health:production

# Delete key
DEL cluster:health:production

# Flush all cache (careful!)
FLUSHALL
```

### Manual Cache Testing

```bash
# Set a test key
redis-cli SET test:key '{"status":"healthy"}' EX 60

# Get test key
redis-cli GET test:key

# Check backend can access
curl http://localhost:3000/health/detailed
# Look for redis.status: "up"
```

---

## Performance Tuning

### Memory Configuration

Edit `redis.conf`:
```
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### Persistence (Optional)

For development, persistence is not needed:
```bash
# Start Redis without persistence (faster)
docker run -d -p 6379:6379 redis:7-alpine redis-server --save "" --appendonly no
```

For production, enable persistence:
```
save 900 1
save 300 10
save 60 10000
```

---

## Redis Monitoring

### Check Memory Usage

```bash
redis-cli INFO memory | grep used_memory_human
```

### Check Connected Clients

```bash
redis-cli CLIENT LIST
```

### Check Operations Per Second

```bash
redis-cli INFO stats | grep instantaneous_ops_per_sec
```

### Monitor in Real-Time

```bash
# Watch all commands (verbose)
redis-cli MONITOR

# Or use redis-cli --stat
redis-cli --stat
```

---

## Common Scenarios

### Scenario 1: First Time Setup

```bash
# 1. Start Redis
docker run -d --name sysops-redis -p 6379:6379 redis:7-alpine

# 2. Verify connection
redis-cli ping

# 3. Start backend
cd sysops-command-dashboard
npm run dev

# 4. Should see: "Redis initialized successfully"
```

### Scenario 2: Redis Already Running (Different Project)

```bash
# Option A: Share Redis (simple)
# Just start backend, it will use existing Redis on port 6379

# Option B: Use different database number
# Edit .env: REDIS_DB=1
npm run dev

# Option C: Use different port
docker run -d -p 6380:6379 redis:7-alpine
# Edit .env: REDIS_PORT=6380
npm run dev
```

### Scenario 3: Development Without Redis

```bash
# Just start backend
npm run dev

# You'll see warning:
# [warn]: Redis connection failed - running in degraded mode

# Server still works, but without caching
# Useful for quick testing when Redis setup is inconvenient
```

### Scenario 4: Production Deployment

```bash
# 1. Provision managed Redis (AWS ElastiCache, etc.)

# 2. Update environment variables
REDIS_HOST=your-redis-endpoint.com
REDIS_PORT=6379
REDIS_PASSWORD=your_secure_password
NODE_ENV=production

# 3. Start server
npm start

# 4. Server will fail if Redis unavailable (required in production)
```

---

## Summary

**Development**:
- Redis optional (degraded mode works)
- Docker recommended: `docker run -d -p 6379:6379 redis:7-alpine`
- Server continues without Redis (slower, no cache)

**Production**:
- Redis required
- Use managed service (ElastiCache, Redis Cloud)
- Server exits if Redis unavailable
- Set secure password via REDIS_PASSWORD

**Quick Test**:
```bash
# Start Redis
docker run -d -p 6379:6379 redis:7-alpine

# Verify
redis-cli ping

# Start backend
npm run dev
```
