#!/bin/bash

# AI Orchestration Setup Script
# Installs dependencies and sets up the AI orchestration system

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

print_header "AI Orchestration Setup"

# Check if we're in the project root
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the project root directory"
    exit 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is required but not installed"
    exit 1
fi

print_success "Node.js found: $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is required but not installed"
    exit 1
fi

print_success "npm found: $(npm --version)"

# Install AI orchestration dependencies
print_header "Installing AI Orchestration Dependencies"

cd ai-orchestration

if [ ! -f "package.json" ]; then
    print_error "package.json not found in ai-orchestration directory"
    exit 1
fi

print_success "Installing dependencies..."
npm install

print_success "Dependencies installed successfully"

# Check environment variables
print_header "Environment Check"

if [ -z "$GEMINI_KEY" ]; then
    print_warning "GEMINI_KEY environment variable not set"
    print_warning "Please set it with: export GEMINI_KEY=your_key_here"
else
    print_success "GEMINI_KEY environment variable is set"
fi

# Create initial context
print_header "Generating Initial Project Context"

cd ..

# Install repomix globally if not already installed
if ! command -v repomix &> /dev/null; then
    print_success "Installing repomix globally..."
    npm install -g repomix
else
    print_success "repomix already installed"
fi

# Generate initial project context
print_success "Generating project context..."
npx repomix --output ai-orchestration/context/repomix-output.xml

print_success "Project context generated"

# Test the system
print_header "Testing AI Orchestration System"

if [ -n "$GEMINI_KEY" ]; then
    print_success "Testing with a simple request..."
    echo "Testing: Add a comment to the README"
    node ai-orchestration/scripts/orchestrate.js "Add a comment to the README"
else
    print_warning "Skipping test - GEMINI_KEY not set"
fi

print_header "Setup Complete!"

echo ""
echo "🎉 AI Orchestration System is ready!"
echo ""
echo "Usage:"
echo "  ./ai-orchestrate.sh \"Your request here\""
echo ""
echo "Examples:"
echo "  ./ai-orchestrate.sh \"Add a new API endpoint for user profiles\""
echo "  ./ai-orchestrate.sh \"Fix the login bug in the frontend\""
echo "  ./ai-orchestrate.sh \"Add tests for the new feature\""
echo ""
echo "Make sure to set your GEMINI_KEY environment variable:"
echo "  export GEMINI_KEY=your_key_here"
echo ""
