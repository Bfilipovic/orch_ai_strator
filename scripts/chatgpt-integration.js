#!/usr/bin/env node

/**
 * ChatGPT Integration for Test Generation and Execution
 * 
 * This script provides ChatGPT with the testing infrastructure summary
 * and handles test execution after ChatGPT generates tests.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');

/**
 * Generate testing infrastructure summary for ChatGPT
 */
async function generateTestingSummary() {
  try {
    // Read the testing strategy document
    const testingStrategyPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'testing-strategy.md');
    let testingStrategy = '';
    try {
      testingStrategy = await fs.readFile(testingStrategyPath, 'utf-8');
    } catch (error) {
      // If file doesn't exist, create a basic summary
      testingStrategy = `# Testing Strategy - SljivaStore

## Current Testing Infrastructure
- **Backend Tests**: Business logic validation
- **Frontend Tests**: Utility and state tests  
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
4. Proceed if all tests pass`;
    }

    // Read project overview for context
    const projectOverviewPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'project-overview.md');
    let projectOverview = '';
    try {
      projectOverview = await fs.readFile(projectOverviewPath, 'utf-8');
    } catch (error) {
      projectOverview = 'Project overview not available';
    }

    // Generate comprehensive summary
    const summary = `# Testing Infrastructure Summary for ChatGPT

## Project Context
${projectOverview}

## Testing Strategy
${testingStrategy}

## Test File Structure
\`\`\`
tests/
├── backend-logic.test.js    # NFT, wallet, transaction operations
├── frontend-logic.test.js    # Data handling, API, state management
└── api-integration.test.js   # Database, services, build processes
\`\`\`

## Test Patterns to Follow

### Backend Logic Tests
- Use \`assert(condition, message)\` for assertions
- Use \`logTest(testName, passed)\` for test logging
- Test business logic, not UI components
- Focus on data validation and business rules

### Frontend Logic Tests  
- Test data formatting and API communication
- Test wallet state management
- Test input validation and error handling
- Test state persistence

### API Integration Tests
- Test database connection and route structure
- Test service layer and frontend build
- Use \`require('fs')\` and \`require('path')\` for file operations

## Example Test Structure
\`\`\`javascript
async function testNewFeature() {
  try {
    // Test implementation
    assert(condition, 'Test description');
    logTest('New Feature Test', true);
    return true;
  } catch (error) {
    console.error('Test failed:', error.message);
    logTest('New Feature Test', false);
    return false;
  }
}
\`\`\`

## Instructions for ChatGPT
1. **Analyze the code changes** made by Cursor AI
2. **Generate appropriate tests** following the existing patterns
3. **Add tests to the correct test file** (backend-logic, frontend-logic, or api-integration)
4. **Follow the test structure** shown in examples
5. **Use the same assertion and logging patterns**
6. **Focus on business logic** that could break with changes
7. **Ensure tests are fast and reliable**

## Test Execution
After generating tests, they will be executed using:
- \`./test.sh quick\` for critical tests
- \`./test.sh full\` for complete test suite
- \`./test-ai.js\` for detailed output

## Success Criteria
- All new tests pass
- No existing tests break
- Tests run in under 10 seconds
- Tests cover the new functionality adequately`;

    return summary;
  } catch (error) {
    console.error('❌ Failed to generate testing summary:', error.message);
    throw error;
  }
}

/**
 * Execute tests after ChatGPT generates them
 */
async function executeTests(testMode = 'quick') {
  try {
    console.log(`🧪 Executing tests in ${testMode} mode...`);
    
    return new Promise((resolve) => {
      const command = testMode === 'quick' ? './test.sh' : './test.sh';
      const args = testMode === 'quick' ? ['quick'] : ['full'];
      
      const child = spawn(command, args, {
        cwd: PROJECT_ROOT,
        stdio: 'pipe'
      });
      
      let output = '';
      let errorOutput = '';
      
      child.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      child.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });
      
      child.on('close', (code) => {
        const result = {
          success: code === 0,
          exitCode: code,
          output: output,
          error: errorOutput
        };
        
        resolve(result);
      });
    });
  } catch (error) {
    console.error('❌ Failed to execute tests:', error.message);
    throw error;
  }
}

/**
 * Generate ChatGPT prompt for test generation
 */
async function generateChatGPTPrompt(codeChanges, testingSummary) {
  const prompt = `# ChatGPT Test Generation Task

## Context
You are ChatGPT, and you need to add tests for code changes made by Cursor AI in the SljivaStore project.

## Code Changes Made
${codeChanges}

## Testing Infrastructure Summary
${testingSummary}

## Your Task
1. **Analyze the code changes** above
2. **Generate appropriate tests** following the existing patterns
3. **Add tests to the correct test file**:
   - Backend changes → \`tests/backend-logic.test.js\`
   - Frontend changes → \`tests/frontend-logic.test.js\`
   - API/Integration changes → \`tests/api-integration.test.js\`
4. **Follow the test structure** and patterns shown in the summary
5. **Focus on business logic** that could break with these changes

## Test Requirements
- Use \`assert(condition, message)\` for assertions
- Use \`logTest(testName, passed)\` for test logging
- Test business logic, not UI components
- Ensure tests are fast and reliable
- Cover the new functionality adequately

## Output Format
Provide the complete test function(s) that should be added to the appropriate test file. Include:
- Function name following the pattern \`test[FeatureName]\`
- Proper error handling with try/catch
- Appropriate assertions
- Test logging
- Return true/false based on test result

## Example
\`\`\`javascript
async function testNewAPIEndpoint() {
  try {
    // Test the new API endpoint
    const response = await mockAPI('/api/users');
    assert(response.ok, 'API endpoint should return success');
    assert(Array.isArray(response.data), 'Response should be an array');
    
    logTest('New API Endpoint', true);
    return true;
  } catch (error) {
    console.error('New API Endpoint test failed:', error.message);
    logTest('New API Endpoint', false);
    return false;
  }
}
\`\`\`

Generate the tests now:`;

  return prompt;
}

/**
 * Main ChatGPT integration function
 */
async function integrateWithChatGPT(codeChanges) {
  try {
    console.log('🤖 Generating ChatGPT integration...');
    
    // Generate testing summary
    const testingSummary = await generateTestingSummary();
    
    // Generate ChatGPT prompt
    const chatGPTPrompt = await generateChatGPTPrompt(codeChanges, testingSummary);
    
    // Save the prompt for ChatGPT
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const promptPath = path.join(ORCH_AI_STRATOR_ROOT, 'prompts', `chatgpt-test-prompt-${timestamp}.md`);
    
    await fs.writeFile(promptPath, chatGPTPrompt, 'utf-8');
    
    console.log(`💾 ChatGPT prompt saved to: ${promptPath}`);
    
    return {
      prompt: chatGPTPrompt,
      promptPath: promptPath,
      testingSummary: testingSummary
    };
    
  } catch (error) {
    console.error('❌ ChatGPT integration failed:', error.message);
    throw error;
  }
}

// Export functions for use in other scripts
export { generateTestingSummary, executeTests, generateChatGPTPrompt, integrateWithChatGPT };

// Command line interface
async function main() {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  if (command === 'summary') {
    const summary = await generateTestingSummary();
    console.log(summary);
  } else if (command === 'test') {
    const result = await executeTests(arg || 'quick');
    console.log('Test Result:', result);
  } else if (command === 'prompt') {
    const codeChanges = arg || 'Code changes not specified';
    const result = await integrateWithChatGPT(codeChanges);
    console.log('ChatGPT Prompt Generated:', result.promptPath);
  } else {
    console.log('Usage: node chatgpt-integration.js [command] [argument]');
    console.log('');
    console.log('Commands:');
    console.log('  summary                    - Generate testing infrastructure summary');
    console.log('  test [quick|full]          - Execute tests');
    console.log('  prompt "code changes"      - Generate ChatGPT prompt for test generation');
    console.log('');
    console.log('Examples:');
    console.log('  node chatgpt-integration.js summary');
    console.log('  node chatgpt-integration.js test quick');
    console.log('  node chatgpt-integration.js prompt "Added new API endpoint"');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
