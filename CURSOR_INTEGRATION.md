# Cursor AI Integration Guide

## 🎯 **How to Use AI Orchestration in Cursor Chat**

### **Method 1: Direct Command (Recommended)**

Use the `cursor-orchestrate.sh` script to process any request:

```bash
./cursor-orchestrate.sh "Add a new API endpoint for user profiles"
```

This will:
1. Process your request through AI orchestration
2. Generate an optimized prompt with project context
3. Return it formatted for Cursor AI

### **Method 2: Special Prefixes in Chat**

You can use these prefixes directly in Cursor chat:

```
@orchestrate Add a new API endpoint for user profiles
@enhance Fix the login bug in the frontend  
@optimize Add tests for the new feature
ORCHESTRATE: Create a dashboard for admin users
ENHANCE: Refactor the wallet service
OPTIMIZE: Improve database performance
```

### **Method 3: Manual Integration**

If you want to manually process a request:

```bash
node ai-orchestration/scripts/cursor-chat-integration.js "@orchestrate Your request here"
```

## 🔄 **Workflow**

1. **Type your request** in Cursor chat or use the command
2. **AI orchestration processes** it with project context
3. **Optimized prompt** is generated with:
   - Project context and constraints
   - Specific file guidance
   - Technical requirements
4. **Copy the optimized prompt** to Cursor AI
5. **Get better results** with project-aware responses

## 📋 **Example Usage**

### **Before (Regular Cursor Chat):**
```
Add a new API endpoint for user profiles
```

### **After (AI Orchestration Enhanced):**
```
# Context
SljivaStore is an NFT marketplace with part fragmentation functionality...

# Task
Add a new API endpoint for user profiles

# Constraints
- NEVER send mnemonics or private keys to backend
- Follow existing service patterns in backend/services/
- Add regression tests for new features

# Files to Focus On
- backend/routes/ - Add new API endpoints
- backend/services/ - Implement business logic
- backend/tests/regression/core-business-logic.test.js - Add tests

# Expected Output
- Working implementation following project patterns
- Proper error handling and validation
- Regression tests for new functionality
```

## 🛠️ **Configuration**

### **Environment Variables**
```bash
# Optional: Set your Gemini API key for real AI processing
export GEMINI_KEY=your_gemini_api_key_here

# Optional: Set OpenAI key for future OpenAI integration
export OPENAI_KEY=your_openai_key_here
```

### **Current Mode**
- **Mock Mode**: Uses intelligent mock processing (default)
- **Gemini Mode**: Uses real Gemini API (when GEMINI_KEY is set)
- **OpenAI Mode**: Uses OpenAI API (future feature)

## 🚀 **Quick Start**

1. **Test the integration:**
   ```bash
   ./cursor-orchestrate.sh "Add a comment to the README"
   ```

2. **Use in Cursor chat:**
   ```
   @orchestrate Add a new API endpoint for user profiles
   ```

3. **Copy the optimized prompt** to Cursor AI

4. **Get better results** with project context!

## 🔧 **Advanced Usage**

### **Batch Processing**
```bash
# Process multiple requests
echo "Add user profiles" | ./cursor-orchestrate.sh
echo "Add email notifications" | ./cursor-orchestrate.sh
```

### **Custom Constraints**
Edit `ai-orchestration/constraints/project-rules.md` to customize:
- Security rules
- Architecture constraints
- Development guidelines
- Testing requirements

### **Integration with CI/CD**
```bash
# Use in automated workflows
./cursor-orchestrate.sh "Add tests for new feature" > generated-prompt.md
```

## 🎉 **Benefits**

- **Better Prompts**: Project-aware context
- **Consistent Results**: Structured, detailed prompts
- **Time Saving**: No manual prompt crafting
- **Project Awareness**: AI understands your specific patterns
- **Seamless Integration**: Works directly in Cursor chat
- **Reusable**: Easy to copy to new projects

## 🐛 **Troubleshooting**

### **Common Issues**

**"Permission denied"**
```bash
chmod +x cursor-orchestrate.sh
```

**"Node module not found"**
```bash
cd ai-orchestration && npm install
```

**"Project context not available"**
```bash
npx repomix --output ai-orchestration/context/repomix-output.xml
```

### **Debug Mode**
```bash
# Run with verbose output
DEBUG=1 ./cursor-orchestrate.sh "Your request here"
```

## 📊 **Performance**

- **Processing Time**: ~2-5 seconds
- **Context Size**: ~260KB project context
- **Memory Usage**: Minimal
- **Dependencies**: Node.js + repomix

## 🔄 **Maintenance**

### **Update Project Context**
```bash
# Regenerate when project changes
npx repomix --output ai-orchestration/context/repomix-output.xml
```

### **Clean Up Old Prompts**
```bash
# Remove prompts older than 7 days
find ai-orchestration/prompts -name "prompt-*.md" -mtime +7 -delete
```

### **Backup System**
```bash
# Backup orchestration system
tar -czf ai-orchestration-backup.tar.gz ai-orchestration/
```
