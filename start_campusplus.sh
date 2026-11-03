#!/bin/sh
cd "$(dirname "$0")/Backend"
[ -f venv/bin/activate ] && . venv/bin/activate
echo "CampusPlus is starting at http://127.0.0.1:8000"
uvicorn app.main:app --reload
