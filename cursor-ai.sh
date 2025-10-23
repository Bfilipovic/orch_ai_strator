#!/bin/bash

# Orch AI Strator - Direct execution from project root
# No copying and pasting needed!

if [ $# -eq 0 ]; then
    echo "🎭 Orch AI Strator"
    echo ""
    echo "Usage: $0 \"Your request here\""
    echo ""
    echo "Examples:"
    echo "  $0 \"Add a new API endpoint for user profiles\""
    echo "  $0 \"Fix the login bug in the frontend\""
    echo "  $0 \"Add tests for the new feature\""
    echo ""
    echo "This will generate an optimized prompt for Cursor AI with:"
    echo "  ✓ Project context and constraints"
    echo "  ✓ Specific file guidance"
    echo "  ✓ Technical requirements"
    echo "  ✓ Expected output format"
    exit 0
fi

# Process the request through AI orchestration
echo "🎭 Orch AI Strator Processing: $*"
echo ""

# Run the orchestration directly from the correct directory
cd "$(dirname "$0")/orch_ai_strator"
node scripts/orchestrate-mock.js "$*"