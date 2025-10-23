# Orch AI Strator

A portable AI orchestration system that enhances your development workflow by using Gemini to engineer optimized prompts for Cursor AI.

## 🎭 What is Orch AI Strator?

Orch AI Strator is a self-contained, portable system that acts as a "prompt engineer" for your development projects. It reads your project context, applies constraints, and generates optimized prompts for Cursor AI to give you better, more contextual results.

## 🚀 Quick Start

1. **Clone this repository** into your project:
   ```bash
   git clone https://github.com/yourusername/orch_ai_strator.git
   ```

2. **Install dependencies**:
   ```bash
   cd orch_ai_strator
   npm install
   ```

3. **Initialize in your project**:
   ```bash
   node scripts/init.js
   ```

4. **Set up environment variables**:
   ```bash
   export GEMINI_KEY="your_gemini_api_key"
   ```

5. **Use it!**:
   ```bash
   # Command line
   ./orchestrate "add new API endpoint"
   
   # Or in Cursor chat
   @orchestrate add new API endpoint
   ```

## ✨ Features

- **🎯 Context-Aware**: Reads your entire project using repomix
- **🔒 Constraint-Based**: Applies project-specific rules and constraints
- **🎭 Clean Interface**: `@orchestrate` prefix provides clean, copyable prompts
- **📦 Portable**: Self-contained folder that works in any project
- **⚡ Fast**: Optimized for speed with targeted file operations
- **🧪 Test-Ready**: Includes testing infrastructure and regression tests
- **📊 Auto-Repomix**: Automatically runs repomix before each cycle
- **🔍 Change Detection**: Intelligently detects significant project changes
- **📝 Auto-Documentation**: Updates project stats and testing info automatically

## 🔄 Enhanced Workflow

### **Automatic Repomix Integration**
- **Runs automatically** before every orchestration cycle
- **Detects significant changes** (5% threshold on files, lines, functions, classes, imports)
- **Skips documentation updates** if no significant changes detected
- **Updates project stats** when changes are detected

### **Intelligent Documentation Updates**
When significant changes are detected, automatically updates:
- `constraints/project-overview.md` - Project statistics and architecture
- `constraints/testing-strategy.md` - Testing infrastructure details

### **Change Detection Metrics**
The system tracks:
- File count changes
- Total lines of code changes  
- Function count changes
- Class count changes
- Import statement changes

## 📁 Structure

```
orch_ai_strator/
├── scripts/
│   ├── orchestrate-mock.js    # Main orchestration logic
│   ├── init.js                # Project initialization
│   └── cursor-chat-integration.js # Cursor integration
├── constraints/
│   └── project-rules.md       # Project-specific constraints
├── templates/
│   └── cursor-prompt.template  # Prompt template
├── context/                   # Generated project context
├── prompts/                   # Saved prompts
├── package.json
└── README.md
```

## 🎯 Usage

### Command Line
```bash
./orchestrate "your request here"
```

### Cursor Chat Integration
Use the `@orchestrate` prefix in Cursor chat:
```
@orchestrate add new API endpoint
@orchestrate fix login bug
@orchestrate add tests for new feature
```

### Other Prefixes
- `@enhance` - Full verbose output
- `@optimize` - Full verbose output
- `ORCHESTRATE:` - Full verbose output

## ⚙️ Configuration

### Environment Variables
- `GEMINI_KEY` - Your Gemini API key (optional, uses mock mode if not set)

### Project Rules
Edit `constraints/project-rules.md` to customize constraints for your project.

## 🔧 Customization

### Adding New Constraints
1. Edit `constraints/project-rules.md`
2. Add your project-specific rules
3. The system will automatically apply them

### Modifying Prompt Templates
1. Edit `templates/cursor-prompt.template`
2. Customize the prompt structure
3. Restart the system

## 🧪 Testing

The system includes comprehensive testing:
```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
```

## 📈 Benefits

- **Better Prompts**: Context-aware prompts lead to better AI responses
- **Consistency**: Standardized prompt format across projects
- **Efficiency**: No more manually crafting detailed prompts
- **Portability**: Works in any project with minimal setup
- **Learning**: Understands your project structure and constraints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- [GitHub Repository](https://github.com/yourusername/orch_ai_strator)
- [Documentation](https://github.com/yourusername/orch_ai_strator/blob/main/USAGE.md)
- [Issues](https://github.com/yourusername/orch_ai_strator/issues)

---

**Made with 🎭 by developers, for developers**