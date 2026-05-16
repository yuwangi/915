#!/bin/bash

BASE_URL="http://localhost:8000/api"

echo "1. Login as Admin..."
ADMIN_TOKEN=$(curl -s -X POST $BASE_URL/login -d '{"username":"admin","password":"123456"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Admin Token: ${ADMIN_TOKEN:0:10}..."

echo -e "\n2. Login as User..."
USER_TOKEN=$(curl -s -X POST $BASE_URL/login -d '{"username":"test","password":"123456"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "User Token: ${USER_TOKEN:0:10}..."

echo -e "\n3. Admin: List All Users (Should see at least 2)"
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" $BASE_URL/users | grep -o "username" | wc -l

echo -e "\n4. Admin: Search 'test' (Should see 1)"
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" "$BASE_URL/users?username=test" | grep -o "test" | wc -l

echo -e "\n5. User: List Users (Should see only 1 - themselves)"
curl -s -H "Authorization: Bearer $USER_TOKEN" $BASE_URL/users | grep -o "username" | wc -l
