# Working with Orch-AI-Strator from Cursor Chat

## 🎭 **What is Orch-AI-Strator?**

Orch-AI-Strator is an AI orchestration system that:
1. **Automatically runs repomix** to get fresh project context
2. **Intelligently detects changes** and updates project documentation
3. **Uses Gemini** (or mock) to engineer optimized prompts for Cursor AI
4. **Provides seamless integration** with Cursor chat

## 🚀 **How to Use from Cursor Chat**

### **Method 1: Direct Command (Recommended)**
Type in the chat window:
```
@orchestrate add a new API endpoint for user profiles
```

This will:
- ✅ Run repomix automatically
- ✅ Detect if project has significant changes
- ✅ Update project documentation if needed
- ✅ Generate optimized prompt for Cursor AI
- ✅ Show clean, copy-paste ready prompt

### **Method 2: Terminal Command**
```bash
./orchestrate "your request here"
```

### **Method 3: Full Orchestration**
```bash
cd orch_ai_strator && node scripts/orchestrate-mock.js "your request here"
```

## 📊 **Automatic Features**

### **Repomix Integration**
- **Runs automatically** before every orchestration cycle
- **Detects significant changes** (5% threshold on files, lines, functions, classes, imports)
- **Skips documentation updates** if no significant changes detected
- **Updates project stats** when changes are detected

### **Intelligent Documentation Updates**
When significant changes are detected, automatically updates:
- `orch_ai_strator/constraints/project-overview.md` - Project statistics and architecture
- `orch_ai_strator/constraints/testing-strategy.md` - Testing infrastructure details

### **Change Detection Metrics**
The system tracks:
- File count changes
- Total lines of code changes  
- Function count changes
- Class count changes
- Import statement changes

## 🎯 **What You Can Do from Chat**

### **1. Request New Features**
```
@orchestrate add a user dashboard page
@orchestrate create API endpoint for NFT metadata
@orchestrate add blockchain transaction history
```

### **2. Request Bug Fixes**
```
@orchestrate fix the login bug in the frontend
@orchestrate resolve CORS issues with API calls
@orchestrate fix wallet connection problems
```

### **3. Request Testing**
```
@orchestrate add tests for the new NFT creation feature
@orchestrate create regression tests for wallet operations
@orchestrate add integration tests for API endpoints
```

### **4. Request Documentation**
```
@orchestrate update API documentation
@orchestrate create user guide for the marketplace
@orchestrate document the blockchain integration
```

### **5. Request Refactoring**
```
@orchestrate refactor the wallet service to be more modular
@orchestrate optimize the database queries
@orchestrate improve error handling across the app
```

## 🔧 **How It Works**

### **Step 1: Repomix Analysis**
- Runs `npx repomix --output orch_ai_strator/context/repomix-output.xml`
- Compares with previous output to detect changes
- Extracts project metrics (files, lines, functions, etc.)

### **Step 2: Documentation Update**
- If significant changes detected (>5% threshold):
  - Updates `project-overview.md` with current stats
  - Updates `testing-strategy.md` with testing info
- If no significant changes: skips documentation update

### **Step 3: Prompt Engineering**
- Reads project context from repomix output
- Reads constraints from `project-rules.md`
- Generates context-aware, optimized prompt for Cursor AI

### **Step 4: Output**
- Shows clean, copy-paste ready prompt
- Saves prompt to `orch_ai_strator/prompts/` for reference
- Provides next steps for using the prompt

## 📁 **File Structure**

```
orch_ai_strator/
├── constraints/
│   ├── project-rules.md          # Project constraints and rules
│   ├── project-overview.md       # Auto-generated project stats
│   └── testing-strategy.md       # Auto-generated testing info
├── context/
│   └── repomix-output.xml        # Project context from repomix
├── prompts/
│   └── prompt-*.md               # Generated prompts (timestamped)
└── scripts/
    └── orchestrate-mock.js       # Main orchestration script
```

## 🎭 **Example Workflow**

### **User Types:**
```
@orchestrate add a new API endpoint for user profiles
```

### **System Does:**
1. 📊 Runs repomix to get fresh project context
2. 🔍 Detects significant changes (if any)
3. 📝 Updates documentation (if changes detected)
4. 🤖 Generates optimized prompt with:
   - Project context
   - Specific file guidance
   - Technical constraints
   - Expected output format

### **User Gets:**
```
🎭 Orch-AI-Strator has processed your prompt and came up with the following prompt:

# Context
SljivaStore is an NFT marketplace with part fragmentation functionality...

# Task
add a new API endpoint for user profiles

# Constraints
- NEVER send mnemonics or private keys to backend
- All blockchain signing must happen on frontend
...

# Files to Focus On
- backend/routes/ - Add new API endpoints
- backend/services/ - Implement business logic
...

Do you wish to proceed to generating?
```

## 💡 **Best Practices**

### **For Effective Prompts:**
- Be specific about what you want
- Mention the technology stack if relevant
- Include any constraints or requirements
- Specify if you want tests included

### **For Testing Integration:**
- Always run `./test.sh quick` after code changes
- Use the generated prompts to ensure consistency
- Check the updated documentation for current project stats

### **For Documentation:**
- The system automatically updates project stats
- Check `project-overview.md` for current metrics
- Check `testing-strategy.md` for testing information

## 🎉 **Benefits**

1. **Always Fresh Context**: Repomix runs automatically
2. **Intelligent Updates**: Only updates docs when needed
3. **Optimized Prompts**: Context-aware prompt engineering
4. **Seamless Integration**: Works directly from Cursor chat
5. **Consistent Output**: Follows project patterns and constraints
6. **Fast Execution**: Typically completes in 5-10 seconds

This system ensures that every AI interaction has the most current project context and generates prompts that are perfectly tailored to your project's architecture and constraints! 🎭✨
