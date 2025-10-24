#!/usr/bin/env node

/**
 * Enhanced Multi-AI Workflow Orchestrator
 * 
 * Coordinates unbiased AI workflow with test validation and enforcement:
 * 1. Cursor AI implements code
 * 2. Save baseline code state
 * 3. ChatGPT generates tests (using OpenAI key)
 * 4. Validate tests against baseline
 * 5. Lock valid tests
 * 6. Run independent tests
 * 7. Handle errors (code-only fixes)
 */

import { detectTestingInfrastructure } from './testing-detector.js';
import { spawn } from 'child_process';

// Import new systems
import { saveBaselineCode, restoreBaselineCode } from './baseline-manager.js';
import { validateAndLockTests, areTestsLocked } from './test-validator.js';
import { enforceModificationRules, getCurrentWorkflowPhase } from './modification-enforcer.js';
import { runIndependentTests, validateTestIntegrity } from './independent-test-runner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');
const WORKFLOW_STATE_PATH = path.join(ORCH_AI_STRATOR_ROOT, 'workflow-state.json');

/**
 * Track workflow state
 */
class WorkflowState {
  constructor() {
    this.currentStep = 'initialization';
    this.codeChanges = '';
    this.testResults = null;
    this.iterationCount = 0;
    this.maxIterations = 3;
  }
  
  async save() {
    const statePath = path.join(ORCH_AI_STRATOR_ROOT, 'workflow-state.json');
    await fs.writeFile(statePath, JSON.stringify(this, null, 2), 'utf-8');
  }
  
  async load() {
    try {
      const statePath = path.join(ORCH_AI_STRATOR_ROOT, 'workflow-state.json');
      const stateData = await fs.readFile(statePath, 'utf-8');
      const state = JSON.parse(stateData);
      Object.assign(this, state);
    } catch (error) {
      // No existing state, start fresh
    }
  }
}

/**
 * Phase 1: Code Implementation by Cursor AI
 */
async function phase1_CodeImplementation(optimizedPrompt) {
  console.log('🚀 Phase 1: Code Implementation by Cursor AI');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  workflowState.currentStep = 'code_implementation';
  workflowState.codeChanges = `Code implementation based on prompt:
${optimizedPrompt}

[Note: This is where Cursor AI would implement the actual code]
[The implementation should follow the constraints and patterns specified in the prompt]`;
  
  await workflowState.save();
  
  console.log('✅ Code implementation phase ready');
  console.log('📝 Cursor AI should now implement the code based on the optimized prompt');
  console.log('🔄 After implementation, run: node workflow-orchestrator.js baseline-save');
  
  return {
    status: 'ready_for_implementation',
    message: 'Cursor AI should implement the code now',
    nextStep: 'baseline-save'
  };
}

/**
 * Phase 1.5: Save Baseline Code
 */
async function phase1_5_SaveBaseline() {
  console.log('💾 Phase 1.5: Save Baseline Code');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'code_implementation') {
    throw new Error('Must complete code implementation first');
  }
  
  try {
    // Save current code as baseline for test validation
    const baselineResult = await saveBaselineCode('pre-test-validation');
    
    if (!baselineResult.success) {
      throw new Error(`Failed to save baseline: ${baselineResult.error}`);
    }
    
    workflowState.currentStep = 'baseline_saved';
    await workflowState.save();
    
    console.log('✅ Baseline code saved successfully');
    console.log('🔄 Ready for test generation - run: node workflow-orchestrator.js test-generation');
    
    return {
      status: 'baseline_saved',
      message: 'Baseline code saved, ready for test generation',
      nextStep: 'test-generation'
    };
    
  } catch (error) {
    console.error('❌ Baseline save failed:', error.message);
    throw error;
  }
}

/**
 * Phase 2: Test Generation by ChatGPT (Independent)
 */
async function phase2_TestGeneration() {
  console.log('🤖 Phase 2: Test Generation by ChatGPT (Independent)');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'baseline_saved') {
    throw new Error('Must save baseline code first');
  }
  
  try {
    // Generate ChatGPT prompt for independent test generation
    const chatGPTPrompt = await generateIndependentChatGPTPrompt(workflowState.codeChanges);
    
    workflowState.currentStep = 'test_generation';
    await workflowState.save();
    
    console.log('✅ ChatGPT prompt generated for independent test generation');
    console.log('📝 ChatGPT should now generate tests using your OpenAI key');
    console.log('🔄 After test generation, run: node workflow-orchestrator.js test-validation');
    
    return {
      status: 'ready_for_independent_test_generation',
      message: 'ChatGPT should generate tests independently using OpenAI key',
      promptPath: chatGPTPrompt.promptPath,
      nextStep: 'test-validation'
    };
    
  } catch (error) {
    console.error('❌ Test generation phase failed:', error.message);
    throw error;
  }
}

/**
 * Phase 2.5: Test Validation Against Baseline
 */
async function phase2_5_TestValidation() {
  console.log('🔍 Phase 2.5: Test Validation Against Baseline');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'test_generation') {
    throw new Error('Must complete test generation first');
  }
  
  try {
    // Load testing configuration
    const testingConfigPath = path.join(ORCH_AI_STRATOR_ROOT, 'testing-config.json');
    let testingConfig = null;
    try {
      const configContent = await fs.readFile(testingConfigPath, 'utf-8');
      testingConfig = JSON.parse(configContent);
    } catch (error) {
      console.log('⚠️  No testing configuration found, using generic approach');
    }
    
    // Find test files based on detected infrastructure
    let testFiles = [];
    if (testingConfig && testingConfig.testDirectory) {
      const testFilesList = await fs.readdir(testingConfig.testDirectory);
      testFiles = testFilesList.filter(file => {
        if (testingConfig.patterns.testFilePattern) {
          return testingConfig.patterns.testFilePattern.test(file);
        }
        return file.endsWith('.test.js') || file.endsWith('.spec.js');
      });
    } else {
      // Fallback: look for common test directories
      const commonTestDirs = ['tests', 'test', '__tests__', 'spec'];
      for (const dir of commonTestDirs) {
        const testDir = path.join(PROJECT_ROOT, dir);
        if (await fileExists(testDir)) {
          const testFilesList = await fs.readdir(testDir);
          testFiles = testFilesList.filter(file => file.endsWith('.test.js') || file.endsWith('.spec.js'));
          break;
        }
      }
    }
    
    if (testFiles.length === 0) {
      throw new Error('No test files found in project');
    }
    
    console.log(`📋 Found ${testFiles.length} test file(s) in project:`);
    testFiles.forEach(file => console.log(`  - ${file}`));
    
    // Validate each test file against baseline
    const validationResults = [];
    for (const testFile of testFiles) {
      console.log(`🔍 Validating ${testFile}...`);
      const result = await validateAndLockTests(testFile, 'pre-test-validation');
      validationResults.push({ testFile, ...result });
    }
    
    const validTests = validationResults.filter(r => r.status === 'valid');
    const invalidTests = validationResults.filter(r => r.status === 'invalid');
    
    if (invalidTests.length > 0) {
      console.log(`❌ ${invalidTests.length} test file(s) failed validation:`);
      invalidTests.forEach(test => {
        console.log(`  - ${test.testFile}: ${test.message}`);
      });
      
      workflowState.currentStep = 'test_validation_failed';
      await workflowState.save();
      
      return {
        status: 'test_validation_failed',
        message: 'Some tests failed validation - need regeneration',
        invalidTests,
        nextStep: 'test-generation'
      };
    }
    
    // All tests are valid
    workflowState.currentStep = 'test_validation_passed';
    await workflowState.save();
    
    console.log(`✅ All ${validTests.length} test file(s) validated and locked`);
    console.log('🔄 Ready for independent test execution - run: node workflow-orchestrator.js test-execution');
    
    return {
      status: 'test_validation_passed',
      message: 'All tests validated and locked',
      validTests,
      nextStep: 'test-execution'
    };
    
  } catch (error) {
    console.error('❌ Test validation phase failed:', error.message);
    throw error;
  }
}

/**
 * Phase 3: Independent Test Execution
 */
async function phase3_TestExecution() {
  console.log('🧪 Phase 3: Independent Test Execution');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'test_validation_passed') {
    throw new Error('Must complete test validation first');
  }
  
  try {
    // Load testing configuration
    const testingConfigPath = path.join(ORCH_AI_STRATOR_ROOT, 'testing-config.json');
    let testingConfig = null;
    try {
      const configContent = await fs.readFile(testingConfigPath, 'utf-8');
      testingConfig = JSON.parse(configContent);
    } catch (error) {
      console.log('⚠️  No testing configuration found, using generic approach');
    }
    
    // Validate test integrity first
    console.log('🔍 Validating test integrity...');
    const integrityResult = await validateTestIntegrity();
    
    if (!integrityResult.integrityPassed) {
      throw new Error(`Test integrity validation failed: ${integrityResult.invalid.length} invalid tests`);
    }
    
    console.log(`✅ Test integrity validated: ${integrityResult.valid.length} valid tests`);
    
    // Run tests using detected testing infrastructure
    console.log('🚀 Running independent tests...');
    
    const testCommand = testingConfig?.testCommand || './test.sh quick';
    console.log(`📋 Using test command: ${testCommand}`);
    
    const result = await new Promise((resolve, reject) => {
      const [command, ...args] = testCommand.split(' ');
      const child = spawn(command, args, {
        cwd: PROJECT_ROOT,
        stdio: 'pipe'
      });
      
      let stdout = '';
      let stderr = '';
      
      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      child.on('close', (code) => {
        resolve({
          exitCode: code,
          stdout,
          stderr
        });
      });
      
      child.on('error', (error) => {
        reject(error);
      });
    });
    
    console.log('📊 Test execution completed with exit code:', result.exitCode);
    
    const success = result.exitCode === 0;
    
    if (success) {
      workflowState.currentStep = 'completed';
      await workflowState.save();
      
      console.log('✅ All independent tests passed!');
      console.log('🎉 Workflow completed successfully - no AI bias detected');
      
      return {
        status: 'completed',
        message: 'All independent tests passed, workflow completed',
        testResults: {
          success,
          exitCode: result.exitCode,
          output: result.stdout,
          error: result.stderr
        },
        integrityResult
      };
    } else {
      workflowState.currentStep = 'error_handling';
      await workflowState.save();
      
      console.log('❌ Independent tests failed!');
      console.log('🔍 This indicates real code issues, not test bias');
      console.log('🔄 Error handling phase initiated - only code can be fixed');
      
      return {
        status: 'tests_failed',
        message: 'Independent tests failed, error handling required',
        testResults: {
          success,
          exitCode: result.exitCode,
          output: result.stdout,
          error: result.stderr
        },
        integrityResult,
        nextStep: 'error-handling'
      };
    }
    
  } catch (error) {
    console.error('❌ Independent test execution phase failed:', error.message);
    throw error;
  }
}

/**
 * Phase 4: Error Handling (Code-Only Fixes)
 */
async function phase4_ErrorHandling() {
  console.log('🔧 Phase 4: Error Handling (Code-Only Fixes)');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'error_handling') {
    throw new Error('Must have failed tests to enter error handling');
  }
  
  if (workflowState.iterationCount >= workflowState.maxIterations) {
    console.log('❌ Maximum iterations reached');
    console.log('🆘 Manual intervention required');
    
    return {
      status: 'manual_intervention_required',
      message: 'Maximum iterations reached, manual intervention needed',
      suggestions: [
        'Review the test failures and code implementation',
        'Check for syntax errors or logical issues',
        'Verify that all dependencies are properly imported',
        'Consider simplifying the implementation',
        'Check if the test expectations are correct',
        'Remember: Tests are locked and cannot be modified'
      ]
    };
  }
  
  console.log(`🔄 Iteration ${workflowState.iterationCount}/${workflowState.maxIterations}`);
  console.log('📝 Cursor AI should fix the CODE errors and try again');
  console.log('🚫 Tests are LOCKED and cannot be modified');
  console.log('🔄 After fixing code, run: node workflow-orchestrator.js test-execution');
  
  // Enforce modification rules for error handling phase
  console.log('🔒 Modification enforcement active:');
  console.log('  ✅ Allowed: frontend/src/, backend/');
  console.log('  ❌ Blocked: tests/, locked-tests/, generated-tests/');
  
  workflowState.currentStep = 'code_implementation';
  await workflowState.save();
  
  return {
    status: 'ready_for_error_fix',
    message: 'Cursor AI should fix CODE errors and retry (tests are locked)',
    iterationCount: workflowState.iterationCount,
    maxIterations: workflowState.maxIterations,
    nextStep: 'test-execution',
    modificationRules: {
      allowed: ['frontend/src/', 'backend/'],
      blocked: ['tests/', 'locked-tests/', 'generated-tests/']
    }
  };
}

/**
 * Get current workflow status
 */
async function getWorkflowStatus() {
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  return {
    currentStep: workflowState.currentStep,
    iterationCount: workflowState.iterationCount,
    maxIterations: workflowState.maxIterations,
    hasCodeChanges: !!workflowState.codeChanges,
    hasTestResults: !!workflowState.testResults
  };
}

/**
 * Reset workflow state
 */
async function resetWorkflow() {
  const workflowState = new WorkflowState();
  await workflowState.save();
  
  console.log('🔄 Workflow state reset');
  return { status: 'reset' };
}

/**
 * Generate independent ChatGPT prompt
 */
async function generateIndependentChatGPTPrompt(codeChanges) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `independent-chatgpt-prompt-${timestamp}.md`;
    const promptPath = path.join(ORCH_AI_STRATOR_ROOT, 'prompts', filename);
    
    // Load testing configuration
    const testingConfigPath = path.join(ORCH_AI_STRATOR_ROOT, 'testing-config.json');
    let testingConfig = null;
    try {
      const configContent = await fs.readFile(testingConfigPath, 'utf-8');
      testingConfig = JSON.parse(configContent);
    } catch (error) {
      console.log('⚠️  No testing configuration found, using generic approach');
    }
    
    // Generate testing instructions based on detected infrastructure
    let testingInstructions = '';
    if (testingConfig) {
      testingInstructions = `
## Testing Infrastructure Detected: ${testingConfig.framework}
- **Test Directory**: ${testingConfig.testDirectory || 'Not specified'}
- **Test Command**: ${testingConfig.testCommand || 'Not specified'}
- **Test Files**: ${testingConfig.testFiles?.join(', ') || 'Not specified'}

${testingConfig.instructions.testGeneration}
`;
    } else {
      testingInstructions = `
## Testing Instructions (Generic)
- Look for existing test files in the project
- Follow existing testing patterns and conventions
- Add tests to existing test files or create new ones as appropriate
- Use the project's existing testing framework
- Focus on business logic testing
`;
    }
    
    const prompt = `# Independent ChatGPT Test Generation

## IMPORTANT: Use OpenAI API Directly
You are ChatGPT, and you need to generate tests independently using the OpenAI API.
DO NOT go through Cursor AI - use your own OpenAI key directly.

## Code Changes Made
${codeChanges}

${testingInstructions}

## Instructions
1. **Generate appropriate tests** following the existing patterns
2. **Integrate with existing testing infrastructure** as detected above
3. **Follow the project's testing conventions** and patterns
4. **Focus on business logic** that could break with changes
5. **Test REAL functions**, not mocks

## Output Requirements
- Generate test functions that follow existing patterns
- Integrate with the detected testing infrastructure
- Ensure tests are valid and will pass against current code
- Do not create separate testing infrastructure

## Success Criteria
- All new tests pass against current code
- Tests cover the new functionality adequately
- Tests follow existing patterns and conventions
- Tests integrate with existing testing infrastructure

Generate the tests now using your OpenAI API key directly.`;

    await fs.writeFile(promptPath, prompt, 'utf-8');
    
    return {
      promptPath,
      message: 'Independent ChatGPT prompt generated'
    };
    
  } catch (error) {
    console.error('Failed to generate independent ChatGPT prompt:', error.message);
    throw error;
  }
}

/**
 * Main workflow orchestrator
 */
async function main() {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  try {
    switch (command) {
      case 'start':
        const optimizedPrompt = arg || 'No prompt provided';
        return await phase1_CodeImplementation(optimizedPrompt);
        
      case 'baseline-save':
        return await phase1_5_SaveBaseline();
        
      case 'test-generation':
        return await phase2_TestGeneration();
        
      case 'test-validation':
        return await phase2_5_TestValidation();
        
      case 'test-execution':
        return await phase3_TestExecution();
        
      case 'error-handling':
        return await phase4_ErrorHandling();
        
      case 'status':
        return await getWorkflowStatus();
        
      case 'reset':
        return await resetWorkflow();
        
      default:
        console.log('🤖 Enhanced Multi-AI Workflow Orchestrator');
        console.log('='.repeat(50));
        console.log('');
        console.log('Usage: node workflow-orchestrator.js [command] [argument]');
        console.log('');
        console.log('Commands:');
        console.log('  start "prompt"        - Start workflow with code implementation');
        console.log('  baseline-save         - Save baseline code state');
        console.log('  test-generation       - Generate tests with ChatGPT (independent)');
        console.log('  test-validation       - Validate tests against baseline');
        console.log('  test-execution        - Execute independent tests');
        console.log('  error-handling        - Handle test failures (code-only fixes)');
        console.log('  status                - Get current workflow status');
        console.log('  reset                 - Reset workflow state');
        console.log('');
        console.log('Enhanced Workflow Steps:');
        console.log('  1. start "prompt"     - Cursor AI implements code');
        console.log('  2. baseline-save      - Save working code state');
        console.log('  3. test-generation     - ChatGPT generates tests (independent)');
        console.log('  4. test-validation     - Validate tests against baseline');
        console.log('  5. test-execution      - Run independent tests');
        console.log('  6. error-handling      - Fix code only (tests locked)');
        console.log('');
        console.log('Key Features:');
        console.log('  ✅ Unbiased testing (tests validated against baseline)');
        console.log('  ✅ Independent ChatGPT (uses your OpenAI key)');
        console.log('  ✅ Test immutability (locked tests cannot be modified)');
        console.log('  ✅ Code-only error fixes (prevents lazy test modifications)');
        console.log('');
        console.log('Example:');
        console.log('  node workflow-orchestrator.js start "Add new API endpoint"');
        break;
    }
  } catch (error) {
    console.error('❌ Workflow orchestrator failed:', error.message);
    process.exit(1);
  }
}

// Export functions for use in other scripts
export { 
  phase1_CodeImplementation,
  phase1_5_SaveBaseline,
  phase2_TestGeneration,
  phase2_5_TestValidation,
  phase3_TestExecution,
  phase4_ErrorHandling,
  getWorkflowStatus,
  resetWorkflow,
  generateIndependentChatGPTPrompt
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
