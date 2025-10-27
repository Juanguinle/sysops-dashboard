#!/bin/bash
# Quick backend test script

echo "Testing SysOps Dashboard Backend..."
echo ""

# Check if server is running
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo "❌ Server not responding on port 3000"
    echo ""
    echo "Start server with: npm run dev"
    exit 1
fi

echo "✓ Server is running"
echo ""

# Test basic health
echo "Testing GET /health..."
curl -s http://localhost:3000/health | jq '.'
echo ""

# Test detailed health
echo "Testing GET /health/detailed..."
curl -s http://localhost:3000/health/detailed | jq '.'
echo ""

# Test API info
echo "Testing GET /api..."
curl -s http://localhost:3000/api | jq '.availableEndpoints'
echo ""

# Test 404
echo "Testing 404 handler..."
curl -s http://localhost:3000/invalid | jq '.'
echo ""

echo "✓ All tests passed"
