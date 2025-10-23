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

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');

/**
 * Generate repomix output for project context
 */
async function generateProjectContext() {
  try {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    
    console.log('📊 Generating project context...');
    
    // Run repomix to get project context
    const { stdout } = await execAsync('npx repomix --output orch_ai_strator/context/repomix-output.xml', {
      cwd: PROJECT_ROOT
    });
    
    console.log('✅ Project context generated');
    return true;
  } catch (error) {
    console.error('❌ Failed to generate project context:', error.message);
    return false;
  }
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
    console.log('🚀 Starting AI orchestration (Mock Mode)...');
    console.log(`📝 User request: ${userRequest}`);
    
    // Step 1: Generate project context
    const contextGenerated = await generateProjectContext();
    if (!contextGenerated) {
      console.log('⚠️  Continuing without fresh context...');
    }
    
    // Step 2: Read constraints and context
    const constraints = await readConstraints();
    const projectContext = await readProjectContext();
    
    if (!projectContext) {
      console.error('❌ No project context available. Please run repomix first.');
      process.exit(1);
    }
    
    // Step 3: Generate mock optimized prompt
    const optimizedPrompt = await generateMockOptimizedPrompt(userRequest, projectContext, constraints, false);
    
    // Step 4: Save prompt
    const promptPath = await savePrompt(optimizedPrompt, userRequest, false);
    
    // Step 5: Display results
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
    // Step 1: Generate project context (silent)
    await generateProjectContext();
    
    // Step 2: Read constraints and context
    const constraints = await readConstraints();
    const projectContext = await readProjectContext();
    
    if (!projectContext) {
      throw new Error('No project context available. Please run repomix first.');
    }
    
    // Step 3: Generate mock optimized prompt (silent)
    const optimizedPrompt = await generateMockOptimizedPrompt(userRequest, projectContext, constraints, true);
    
    // Step 4: Save prompt (silent)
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
