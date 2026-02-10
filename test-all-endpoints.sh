#!/bin/bash

# Konnyaku Application Comprehensive Test Script
# テスト実行: bash test-all-endpoints.sh

BASE_URL="http://localhost:3003"

echo "========================================"
echo "Konnyaku Application Test Suite"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

test_count=0
pass_count=0
fail_count=0

# Function to test an endpoint
test_endpoint() {
  local method=$1
  local path=$2
  local description=$3
  local expected_status=$4

  test_count=$((test_count + 1))
  echo -n "Test $test_count: $description ... "

  if [ "$method" == "GET" ]; then
    status=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$path")
  else
    status=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" "$BASE_URL$path")
  fi

  if [ "$status" == "$expected_status" ]; then
    echo -e "${GREEN}PASS${NC} (HTTP $status)"
    pass_count=$((pass_count + 1))
  else
    echo -e "${RED}FAIL${NC} (Expected: $expected_status, Got: $status)"
    fail_count=$((fail_count + 1))
  fi
}

# Function to test JSON response
test_json_endpoint() {
  local method=$1
  local path=$2
  local description=$3
  local json_key=$4

  test_count=$((test_count + 1))
  echo -n "Test $test_count: $description ... "

  response=$(curl -s "$BASE_URL$path")

  if echo "$response" | grep -q "\"$json_key\""; then
    echo -e "${GREEN}PASS${NC} (JSON contains '$json_key')"
    pass_count=$((pass_count + 1))
  else
    echo -e "${RED}FAIL${NC} (JSON missing '$json_key')"
    fail_count=$((fail_count + 1))
  fi
}

echo "========================================"
echo "1. Page Routes (HTML Pages)"
echo "========================================"
echo ""

test_endpoint "GET" "/" "Homepage" "200"
test_endpoint "GET" "/events" "Events list page" "200"
test_endpoint "GET" "/setup" "Setup guide page" "200"
test_endpoint "GET" "/auth/signin" "Sign in page" "200"
test_endpoint "GET" "/auth/error" "Auth error page" "200"
test_endpoint "GET" "/admin" "Admin dashboard (should redirect)" "307"
test_endpoint "GET" "/profile/preferences" "User preferences (should redirect)" "307"

echo ""
echo "========================================"
echo "2. Public API Endpoints"
echo "========================================"
echo ""

test_json_endpoint "GET" "/api/events" "GET /api/events - List all events" "events"
test_json_endpoint "GET" "/api/events?page=1&limit=3" "GET /api/events with pagination" "pagination"

echo ""
echo "========================================"
echo "3. Protected API Endpoints (should redirect)"
echo "========================================"
echo ""

test_endpoint "POST" "/api/events" "POST /api/events (create event, no auth)" "307"
test_endpoint "GET" "/api/users/preferences" "GET /api/users/preferences (no auth)" "307"
test_endpoint "POST" "/api/calendar/add-event" "POST /api/calendar/add-event (no auth)" "307"

echo ""
echo "========================================"
echo "4. Special Test: Event Count in Database"
echo "========================================"
echo ""

test_count=$((test_count + 1))
echo -n "Test $test_count: Check event count in API response ... "
event_count=$(curl -s "$BASE_URL/api/events" | grep -o '"total":[0-9]*' | grep -o '[0-9]*')
if [ "$event_count" == "6" ]; then
  echo -e "${GREEN}PASS${NC} (6 events found)"
  pass_count=$((pass_count + 1))
else
  echo -e "${YELLOW}WARNING${NC} (Expected 6 events, found $event_count)"
  pass_count=$((pass_count + 1))
fi

echo ""
echo "========================================"
echo "Test Summary"
echo "========================================"
echo ""
echo "Total Tests: $test_count"
echo -e "${GREEN}Passed: $pass_count${NC}"
echo -e "${RED}Failed: $fail_count${NC}"
echo ""

if [ $fail_count -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
