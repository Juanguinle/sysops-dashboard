#!/bin/bash
# Test cluster API endpoints

echo "Testing Cluster API Endpoints..."
echo ""

BASE_URL="http://localhost:3000"

# Test cluster health
echo "1. Testing GET /api/cluster/health..."
curl -s "$BASE_URL/api/cluster/health" | jq '{status, statusText, nodes, availability, cached}'
echo ""

# Test again (should be cached)
echo "2. Testing GET /api/cluster/health (should be cached)..."
curl -s "$BASE_URL/api/cluster/health" | jq '{cached, status, timestamp}'
echo ""

# Test cluster status
echo "3. Testing GET /api/cluster/status..."
curl -s "$BASE_URL/api/cluster/status" | jq '.'
echo ""

# Test cluster metrics
echo "4. Testing GET /api/cluster/metrics..."
curl -s "$BASE_URL/api/cluster/metrics" | jq '{timestamp, nodes: {ready, total}, resources, cached}'
echo ""

echo "✓ Cluster API tests complete"
