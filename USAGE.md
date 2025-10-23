# AI Orchestration System - Usage Guide

## 🎯 Overview

The AI Orchestration System enables seamless collaboration between Gemini and Cursor AI. Gemini acts as a "prompt engineer" that reads your project context and generates optimized prompts for Cursor AI.

## 🚀 Quick Start

### 1. Setup (One-time)
```bash
# Run the setup script
./setup-ai-orchestration.sh

# Set your Gemini API key
export GEMINI_KEY=your_gemini_api_key_here
```

### 2. Basic Usage
```bash
# Generate optimized prompt for any request
./ai-orchestrate.sh "Add a new API endpoint for user profiles"
```

### 3. Review and Use
- Review the generated prompt
- Copy and paste it to Cursor AI
- Or use `./ai-orchestrate.sh confirm` to use as-is

## 📋 Workflow

```
User Request → Gemini Analysis → Optimized Prompt → User Review → Cursor AI
```

### Step-by-Step Process:

1. **User Input**: You type your request in natural language
2. **Context Gathering**: Gemini reads your project via repomix + constraints
3. **Prompt Optimization**: Gemini generates a structured prompt for Cursor AI
4. **User Review**: You can confirm, modify, or regenerate the prompt
5. **Execution**: Optimized prompt is sent to Cursor AI

## 🛠️ Commands

### Main Commands
```bash
# Generate optimized prompt
./ai-orchestrate.sh "Your request here"

# Use last generated prompt as-is
./ai-orchestrate.sh confirm

# Modify last generated prompt
./ai-orchestrate.sh modify "Your modification here"

# Show help
./ai-orchestrate.sh help
```

### Examples
```bash
# Feature requests
./ai-orchestrate.sh "Add user authentication with JWT tokens"
./ai-orchestrate.sh "Create a dashboard for admin users"
./ai-orchestrate.sh "Add email notifications for new listings"

# Bug fixes
./ai-orchestrate.sh "Fix the CORS error in the API"
./ai-orchestrate.sh "Resolve the memory leak in the frontend"
./ai-orchestrate.sh "Fix the transaction validation bug"

# Testing
./ai-orchestrate.sh "Add comprehensive tests for the NFT service"
./ai-orchestrate.sh "Create integration tests for the payment flow"

# Refactoring
./ai-orchestrate.sh "Refactor the wallet service to use TypeScript"
./ai-orchestrate.sh "Optimize the database queries for better performance"
```

## 📁 File Structure

```
ai-orchestration/
├── README.md                    # This file
├── package.json                 # Dependencies
├── constraints/
│   └── project-rules.md         # Project-specific constraints
├── context/
│   └── repomix-output.xml       # Project context (generated)
├── prompts/
│   ├── prompt-*.md             # Generated prompts (timestamped)
│   └── last-prompt.md           # Latest prompt (symlink)
├── templates/
│   └── cursor-prompt.template   # Prompt template
└── scripts/
    └── orchestrate.js           # Main orchestration script
```

## ⚙️ Configuration

### Environment Variables
```bash
# Required
export GEMINI_KEY=your_gemini_api_key_here

# Optional
export OPENAI_KEY=your_openai_key_here  # For future OpenAI integration
```

### Project Constraints
Edit `ai-orchestration/constraints/project-rules.md` to customize:
- Security rules
- Architecture constraints
- Development guidelines
- Testing requirements
- Code style preferences

## 🔧 Customization

### Adding New Constraints
1. Edit `ai-orchestration/constraints/project-rules.md`
2. Add your specific rules and requirements
3. The system will automatically use them in prompt generation

### Modifying Prompt Templates
1. Edit `ai-orchestration/templates/cursor-prompt.template`
2. Customize the structure for your needs
3. Restart the orchestration system

### Adding New Context Sources
1. Modify `ai-orchestration/scripts/orchestrate.js`
2. Add new context reading functions
3. Update the prompt generation logic

## 🐛 Troubleshooting

### Common Issues

**"GEMINI_KEY not found"**
```bash
export GEMINI_KEY=your_key_here
```

**"Project context not available"**
```bash
# Generate context manually
npx repomix --output ai-orchestration/context/repomix-output.xml
```

**"Dependencies not installed"**
```bash
cd ai-orchestration
npm install
```

**"Permission denied"**
```bash
chmod +x ai-orchestrate.sh
chmod +x setup-ai-orchestration.sh
```

### Debug Mode
```bash
# Run with verbose output
DEBUG=1 ./ai-orchestrate.sh "Your request here"
```

## 📊 Advanced Usage

### Batch Processing
```bash
# Process multiple requests
echo "Add user profiles" | ./ai-orchestrate.sh
echo "Add email notifications" | ./ai-orchestrate.sh
```

### Integration with CI/CD
```bash
# Use in automated workflows
./ai-orchestrate.sh "Add tests for new feature" > generated-prompt.md
```

### Custom Scripts
```bash
# Create your own orchestration scripts
cp ai-orchestration/scripts/orchestrate.js my-custom-orchestrator.js
# Modify as needed
```

## 🔄 Maintenance

### Updating Project Context
```bash
# Regenerate context when project changes
npx repomix --output ai-orchestration/context/repomix-output.xml
```

### Cleaning Up
```bash
# Remove old prompts
find ai-orchestration/prompts -name "prompt-*.md" -mtime +7 -delete
```

### Backup
```bash
# Backup your orchestration system
tar -czf ai-orchestration-backup.tar.gz ai-orchestration/
```

## 🎉 Benefits

- **Better Prompts**: Gemini understands your project context
- **Consistent Results**: Structured prompts lead to better AI responses
- **Time Saving**: No need to manually craft detailed prompts
- **Project Awareness**: AI understands your specific constraints and patterns
- **Reusable**: Easy to set up in new projects
- **Extensible**: Can be customized for different project types

## 🤝 Contributing

To improve the AI orchestration system:
1. Edit the templates and constraints
2. Modify the orchestration script
3. Add new context sources
4. Test with different types of requests
5. Share improvements with the team
