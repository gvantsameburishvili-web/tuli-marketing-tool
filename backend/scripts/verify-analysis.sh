#!/bin/bash

# Port
PORT=3001
BASE_URL="http://localhost:$PORT/api"
SAMPLE_FILE="test_ad_data.xlsx"

# Start Server in background
echo "Starting server..."
node server.js > server.log 2>&1 &
SERVER_PID=$!
echo "Server PID: $SERVER_PID"

# Wait for server
sleep 5

# Create a dummy Excel file (Python is usually available, or we can just touch a file but the parser will fail. 
# We need a valid Excel. Since we can't easily create one with shell, 
# I'll rely on the existing node script to create it ONLY, assuming xlsx is installed as per package.json 
# OR I will try to use a simple text file and expect a specific error if I can't generate excel.
# WAIT, the previous step failed to install node-fetch, but xlsx is in package.json. 
# If npm install was run previously by the user (which the conversation history suggests), xlsx might be there.
# I'll try to use a small node script just to generate the excel file using the project's node_modules.
)

echo "Generating Excel file using project dependencies..."
node -e "
const XLSX = require('./node_modules/xlsx');
const data = [{'Campaign': 'Test', 'Spend': 100, 'Impressions': 1000, 'Clicks': 10, 'Roas': 2}];
const ws = XLSX.utils.json_to_sheet(data);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Data');
XLSX.writeFile(wb, '$SAMPLE_FILE');
" 2>/dev/null

if [ ! -f "$SAMPLE_FILE" ]; then
    echo "Failed to create Excel file. Ensure 'xlsx' is installed in node_modules."
    # Fallback: Create a corrupt file to test error handling at least, or stop?
    # Let's try to upload a dummy text file renamed to xlsx, expecting parser error but route success.
    echo "Dummy Data" > $SAMPLE_FILE
fi

# 1. Business Info
echo "--- POST /business ---"
curl -s -X POST "$BASE_URL/business" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Co",
    "industry": "Tech",
    "platforms": ["facebook"],
    "budget": 1000,
    "goals": ["Growth"]
  }' | cat

echo -e "\n"

# 2. Upload
echo "--- POST /upload ---"
# curl form-data upload
curl -s -X POST "$BASE_URL/upload" \
  -F "file=@$SAMPLE_FILE" \
  -F "platform=facebook" | cat

echo -e "\n"

# 3. Analyze
echo "--- POST /analyze ---"
curl -s -X POST "$BASE_URL/analyze" \
  -H "Content-Type: application/json" | cat

echo -e "\n"

# Cleanup
kill $SERVER_PID
rm $SAMPLE_FILE
