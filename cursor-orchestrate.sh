#!/bin/bash

# Cursor AI Chat Integration Wrapper
# Usage: ./cursor-orchestrate.sh "Your request here"

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if we're in the project root
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the project root directory"
    exit 1
fi

# Main function
main() {
    local userRequest="$*"
    
    if [ -z "$userRequest" ]; then
        print_header "Cursor AI Orchestration Integration"
        echo "Usage: $0 \"Your request here\""
        echo ""
        echo "This will process your request through AI orchestration and"
        echo "return an optimized prompt for Cursor AI."
        echo ""
        echo "Examples:"
        echo "  $0 \"Add a new API endpoint for user profiles\""
        echo "  $0 \"Fix the login bug in the frontend\""
        echo "  $0 \"Add tests for the new feature\""
        echo ""
        echo "You can also use these prefixes in Cursor chat:"
        echo "  @orchestrate \"Your request\""
        echo "  @enhance \"Your request\""
        echo "  @optimize \"Your request\""
        exit 0
    fi
    
    print_header "Processing Request Through AI Orchestration"
    print_success "Request: $userRequest"
    
    # Process through orchestration
    node ai-orchestration/scripts/cursor-chat-integration.js "@orchestrate $userRequest"
}

# Run main function with all arguments
main "$@"
