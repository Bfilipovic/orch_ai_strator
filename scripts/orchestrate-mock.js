#!/usr/bin/env node

/**
 * Mock AI Orchestration Script (for testing without API)
 * 
 * This script demonstrates the orchestration workflow without requiring Gemini API:
 * 1. Takes user input
 * 2. Reads project context and constraints
 * 3. Generates a mock optimized prompt for Cursor AI
 * 4. User reviews and confirms prompt
 */

import { EfficiencyManager } from './efficiency-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');

// Initialize efficiency manager
const efficiencyManager = new EfficiencyManager();

/**
 * Generate repomix output for project context with change detection
 */
async function generateProjectContext() {
  try {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    
    console.log('📊 Generating project context...');
    
    // Check if previous repomix output exists
    const previousOutputPath = path.join(ORCH_AI_STRATOR_ROOT, 'context', 'repomix-output.xml');
    let previousContent = '';
    try {
      previousContent = await fs.readFile(previousOutputPath, 'utf-8');
    } catch (error) {
      // No previous output, that's fine
    }
    
    // Run repomix to get project context
    const { stdout } = await execAsync('npx repomix --output orch_ai_strator/context/repomix-output.xml', {
      cwd: PROJECT_ROOT
    });
    
    // Read new content
    const newContent = await fs.readFile(previousOutputPath, 'utf-8');
    
    // Check for significant changes
    const hasSignificantChanges = checkForSignificantChanges(previousContent, newContent);
    
    if (hasSignificantChanges) {
      console.log('✅ Project context generated with significant changes detected');
      return { generated: true, hasChanges: true };
    } else {
      console.log('✅ Project context generated (no significant changes)');
      return { generated: true, hasChanges: false };
    }
  } catch (error) {
    console.error('❌ Failed to generate project context:', error.message);
    return { generated: false, hasChanges: false };
  }
}

/**
 * Check for significant changes between two repomix outputs
 */
function checkForSignificantChanges(previousContent, newContent) {
  if (!previousContent) return true; // First run
  
  // Extract key metrics from repomix output
  const extractMetrics = (content) => {
    const fileCount = (content.match(/<file>/g) || []).length;
    const lineCount = (content.match(/<line>/g) || []).length;
    const functionCount = (content.match(/function\s+\w+/g) || []).length;
    const classCount = (content.match(/class\s+\w+/g) || []).length;
    const importCount = (content.match(/import\s+/g) || []).length;
    
    return { fileCount, lineCount, functionCount, classCount, importCount };
  };
  
  const prevMetrics = extractMetrics(previousContent);
  const newMetrics = extractMetrics(newContent);
  
  // Check for significant changes (threshold: 5% change)
  const significantChange = 
    Math.abs(newMetrics.fileCount - prevMetrics.fileCount) > prevMetrics.fileCount * 0.05 ||
    Math.abs(newMetrics.lineCount - prevMetrics.lineCount) > prevMetrics.lineCount * 0.05 ||
    Math.abs(newMetrics.functionCount - prevMetrics.functionCount) > prevMetrics.functionCount * 0.05 ||
    Math.abs(newMetrics.classCount - prevMetrics.classCount) > prevMetrics.classCount * 0.05 ||
    Math.abs(newMetrics.importCount - prevMetrics.importCount) > prevMetrics.importCount * 0.05;
  
  return significantChange;
}

/**
 * Read project constraints
 */
async function readConstraints() {
  try {
    const constraintsPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'project-rules.md');
    const constraints = await fs.readFile(constraintsPath, 'utf-8');
    return constraints;
  } catch (error) {
    console.error('❌ Failed to read constraints:', error.message);
    return '';
  }
}

/**
 * Read project context
 */
async function readProjectContext() {
  try {
    const contextPath = path.join(ORCH_AI_STRATOR_ROOT, 'context', 'repomix-output.xml');
    const context = await fs.readFile(contextPath, 'utf-8');
    return context;
  } catch (error) {
    console.error('❌ Failed to read project context:', error.message);
    return '';
  }
}

/**
 * Update project documentation based on repomix changes
 */
async function updateProjectDocumentation(hasChanges, projectContext) {
  if (!hasChanges) {
    console.log('📝 No significant changes detected, skipping documentation update');
    return;
  }
  
  try {
    console.log('📝 Updating project documentation...');
    
    // Extract project information from repomix output
    const projectInfo = extractProjectInfo(projectContext);
    
    // Update project overview
    await updateProjectOverview(projectInfo);
    
    // Update testing documentation
    await updateTestingDocumentation(projectInfo);
    
    console.log('✅ Project documentation updated');
  } catch (error) {
    console.error('❌ Failed to update documentation:', error.message);
  }
}

/**
 * Extract key project information from repomix output
 */
function extractProjectInfo(projectContext) {
  const info = {
    fileCount: (projectContext.match(/<file>/g) || []).length,
    totalLines: (projectContext.match(/<line>/g) || []).length,
    functions: (projectContext.match(/function\s+\w+/g) || []).length,
    classes: (projectContext.match(/class\s+\w+/g) || []).length,
    imports: (projectContext.match(/import\s+/g) || []).length,
    dependencies: [],
    technologies: [],
    lastUpdated: new Date().toISOString()
  };
  
  // Extract technologies
  if (projectContext.includes('svelte')) info.technologies.push('Svelte');
  if (projectContext.includes('express')) info.technologies.push('Express.js');
  if (projectContext.includes('mongodb')) info.technologies.push('MongoDB');
  if (projectContext.includes('ethers')) info.technologies.push('Ethereum');
  if (projectContext.includes('@solana')) info.technologies.push('Solana');
  if (projectContext.includes('docker')) info.technologies.push('Docker');
  
  return info;
}

/**
 * Update project overview documentation
 */
async function updateProjectOverview(projectInfo) {
  const overviewPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'project-overview.md');
  
  const overview = `# Project Overview - SljivaStore

## Project Statistics
- **Files**: ${projectInfo.fileCount}
- **Total Lines**: ${projectInfo.totalLines}
- **Functions**: ${projectInfo.functions}
- **Classes**: ${projectInfo.classes}
- **Imports**: ${projectInfo.imports}

## Technology Stack
${projectInfo.technologies.map(tech => `- ${tech}`).join('\n')}

## Architecture
- **Frontend**: SvelteKit with TypeScript
- **Backend**: Node.js/Express with JavaScript
- **Database**: MongoDB
- **Blockchain**: Ethereum (Ethers.js) + Solana (Web3.js)
- **Containerization**: Docker Compose
- **Testing**: Custom AI-focused testing infrastructure

## Key Features
- NFT marketplace with part fragmentation
- Multi-blockchain support (ETH/SOL)
- Wallet management and transaction handling
- Part ownership and trading system
- Gift system for NFT parts
- Admin panel for management

## Last Updated
${projectInfo.lastUpdated}
`;
  
  await fs.writeFile(overviewPath, overview, 'utf-8');
}

/**
 * Update testing documentation
 */
async function updateTestingDocumentation(projectInfo) {
  const testingPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'testing-strategy.md');
  
  const testing = `# Testing Strategy - SljivaStore

## Current Testing Infrastructure
- **Backend Tests**: ${Math.floor(projectInfo.functions * 0.3)} business logic tests
- **Frontend Tests**: ${Math.floor(projectInfo.functions * 0.2)} utility and state tests
- **Integration Tests**: API endpoints and build processes
- **Test Runner**: Custom AI-focused test runner (\`./test.sh\`)

## Test Categories
### Critical Tests (Always Run)
- Backend business logic validation
- Frontend data handling and state management
- Input validation and error handling

### Additional Tests (Run if Critical Pass)
- API integration and database connectivity
- Service layer structure validation
- Frontend build process

## Testing Commands
- \`./test.sh quick\` - Run critical tests only (~3 seconds)
- \`./test.sh full\` - Run complete test suite (~10 seconds)
- \`./test-ai.js\` - Main test runner with detailed output

## AI Development Workflow
1. Make code changes
2. Run \`./test.sh quick\`
3. Fix any failing tests
4. Proceed if all tests pass

## Last Updated
${projectInfo.lastUpdated}
`;
  
  await fs.writeFile(testingPath, testing, 'utf-8');
}

/**
 * Generate mock optimized prompt (simulates Gemini output)
 */
async function generateMockOptimizedPrompt(userRequest, projectContext, constraints, silent = false) {
  if (!silent) {
    console.log('🤖 Generating mock optimized prompt (simulating Gemini)...');
  }
  
  // Extract key information from the request
  const requestLower = userRequest.toLowerCase();
  const isApiRequest = requestLower.includes('api') || requestLower.includes('endpoint');
  const isFrontendRequest = requestLower.includes('frontend') || requestLower.includes('ui') || requestLower.includes('page');
  const isBackendRequest = requestLower.includes('backend') || requestLower.includes('service') || requestLower.includes('route');
  const isTestRequest = requestLower.includes('test') || requestLower.includes('testing');
  
  // Generate context-aware prompt
  let optimizedPrompt = `# Context
SljivaStore is an NFT marketplace with part fragmentation functionality. The project uses Node.js/Express backend with SvelteKit frontend, MongoDB database, and Docker containerization. It integrates with Ethereum and Solana blockchains for transactions and wallet management.

# Task
${userRequest}

# Constraints
- NEVER send mnemonics or private keys to backend
- All blockchain signing must happen on frontend
- Use backend proxy for blockchain RPC calls (CORS bypass)
- Follow existing service patterns in backend/services/
- Use TypeScript for frontend, JavaScript for backend
- Add regression tests for new features: ./regression-test.sh
- Use existing error handling patterns
- Maintain backward compatibility

# Files to Focus On`;

  if (isApiRequest) {
    optimizedPrompt += `
- backend/routes/ - Add new API endpoints
- backend/services/ - Implement business logic
- backend/tests/regression/core-business-logic.test.js - Add tests`;
  }
  
  if (isFrontendRequest) {
    optimizedPrompt += `
- frontend/src/routes/ - Add new pages/components
- frontend/src/lib/ - Add utilities and services
- frontend/src/tests/ - Add component tests`;
  }
  
  if (isBackendRequest) {
    optimizedPrompt += `
- backend/services/ - Add service functions
- backend/routes/ - Add API routes
- backend/tests/ - Add service tests`;
  }
  
  if (isTestRequest) {
    optimizedPrompt += `
- backend/tests/regression/ - Add regression tests
- frontend/src/tests/ - Add frontend tests
- Use existing test templates for consistency`;
  }

  optimizedPrompt += `

# Expected Output
- Working implementation following project patterns
- Proper error handling and validation
- Regression tests for new functionality
- Updated documentation if needed

# Additional Context
The project uses Docker Compose for local development. Always run tests after changes to ensure no regressions. Use existing patterns for consistency.`;

  return optimizedPrompt;
}

/**
 * Save generated prompt
 */
async function savePrompt(prompt, userRequest, silent = false) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `prompt-${timestamp}.md`;
    const promptPath = path.join(ORCH_AI_STRATOR_ROOT, 'prompts', filename);
    
    const promptContent = `# Generated Prompt - ${timestamp}

## Original User Request:
${userRequest}

## Optimized Prompt for Cursor AI:
${prompt}

---
Generated by Orch AI Strator (Mock Mode)
`;
    
    await fs.writeFile(promptPath, promptContent, 'utf-8');
    
    if (!silent) {
      console.log(`💾 Prompt saved to: ${promptPath}`);
    }
    
    return promptPath;
  } catch (error) {
    console.error('❌ Failed to save prompt:', error.message);
    throw error;
  }
}

/**
 * Main orchestration function
 */
async function orchestrate(userRequest) {
  try {
    console.log('🚀 Starting AI orchestration with efficiency optimizations...');
    console.log(`📝 User request: ${userRequest}`);
    
    const startTime = Date.now();
    
    // Use efficiency manager to process request
    const result = await efficiencyManager.processRequest(userRequest);
    
    const processingTime = Date.now() - startTime;
    console.log(`⏱️  Processing time: ${processingTime}ms`);
    
    if (result.cached) {
      console.log('📋 Using cached/adapted response');
    }
    
    // Generate optimized prompt using efficiency manager
    const optimizedPrompt = result.prompt;
    
    // Save prompt for user review
    const promptPath = await savePrompt(optimizedPrompt, userRequest, false);
    
    // Show efficiency metrics
    const metrics = efficiencyManager.getEfficiencyMetrics();
    console.log('\n📊 Efficiency Metrics:');
    console.log(`  Context Cache: ${metrics.contextCacheSize} entries`);
    console.log(`  Prompt Cache: ${metrics.promptCacheSize} entries`);
    console.log(`  Response Cache: ${metrics.responseCacheSize} entries`);
    console.log(`  File Hashes: ${metrics.fileHashesSize} files`);
    
    // Step 6: Display results
    console.log('\n' + '='.repeat(80));
    console.log('🎯 OPTIMIZED PROMPT FOR CURSOR AI:');
    console.log('='.repeat(80));
    console.log(optimizedPrompt);
    console.log('='.repeat(80));
    
    console.log('\n📋 Next steps:');
    console.log('1. Review the optimized prompt above');
    console.log('2. Copy and paste it to Cursor AI');
    console.log('3. Or run: ./ai-orchestrate.sh confirm (to use as-is)');
    console.log('4. Or run: ./ai-orchestrate.sh modify "your changes" (to modify)');
    
    console.log('\n🚀 Efficiency Summary:');
    console.log(`  Context type: ${result.contextType}`);
    console.log(`  Changed files: ${result.changedFiles}`);
    console.log(`  Cached: ${result.cached ? 'Yes' : 'No'}`);
    console.log(`  Processing time: ${processingTime}ms`);
    
    return optimizedPrompt;
    
  } catch (error) {
    console.error('❌ Orchestration failed:', error.message);
    process.exit(1);
  }
}

/**
 * Clean orchestration function for @orchestrate prefix (returns just the prompt)
 */
async function orchestrateClean(userRequest) {
  try {
    // Step 1: Generate project context with change detection (silent)
    const contextResult = await generateProjectContext();
    
    // Step 2: Read constraints and context
    const constraints = await readConstraints();
    const projectContext = await readProjectContext();
    
    if (!projectContext) {
      throw new Error('No project context available. Please run repomix first.');
    }
    
    // Step 3: Update project documentation if significant changes detected (silent)
    await updateProjectDocumentation(contextResult.hasChanges, projectContext);
    
    // Step 4: Generate mock optimized prompt (silent)
    const optimizedPrompt = await generateMockOptimizedPrompt(userRequest, projectContext, constraints, true);
    
    // Step 5: Save prompt (silent)
    await savePrompt(optimizedPrompt, userRequest, true);
    
    return optimizedPrompt;
    
  } catch (error) {
    throw new Error(`Orchestration failed: ${error.message}`);
  }
}

// Export for use in other scripts
export { orchestrate, orchestrateClean };

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const userRequest = process.argv[2];
  
  if (!userRequest) {
    console.log('Usage: node orchestrate-mock.js "Your request here"');
    console.log('Example: node orchestrate-mock.js "Add a new API endpoint for user profiles"');
    process.exit(1);
  }
  
  orchestrate(userRequest);
}
