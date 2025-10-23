#!/usr/bin/env node

/**
 * Multi-AI Workflow Orchestrator
 * 
 * This script coordinates the complete workflow:
 * 1. Cursor AI implements code
 * 2. ChatGPT generates tests
 * 3. Tests are executed
 * 4. Errors are handled iteratively
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { integrateWithChatGPT, executeTests } from './chatgpt-integration.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');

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
  console.log('🔄 After implementation, run: node workflow-orchestrator.js test-generation');
  
  return {
    status: 'ready_for_implementation',
    message: 'Cursor AI should implement the code now',
    nextStep: 'test-generation'
  };
}

/**
 * Phase 2: Test Generation by ChatGPT
 */
async function phase2_TestGeneration() {
  console.log('🤖 Phase 2: Test Generation by ChatGPT');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'code_implementation') {
    throw new Error('Must complete code implementation first');
  }
  
  try {
    // Generate ChatGPT integration
    const chatGPTResult = await integrateWithChatGPT(workflowState.codeChanges);
    
    workflowState.currentStep = 'test_generation';
    await workflowState.save();
    
    console.log('✅ ChatGPT prompt generated');
    console.log('📝 ChatGPT should now generate tests using the prompt');
    console.log('🔄 After test generation, run: node workflow-orchestrator.js test-execution');
    
    return {
      status: 'ready_for_test_generation',
      message: 'ChatGPT should generate tests now',
      promptPath: chatGPTResult.promptPath,
      nextStep: 'test-execution'
    };
    
  } catch (error) {
    console.error('❌ Test generation phase failed:', error.message);
    throw error;
  }
}

/**
 * Phase 3: Test Execution
 */
async function phase3_TestExecution() {
  console.log('🧪 Phase 3: Test Execution');
  console.log('='.repeat(60));
  
  const workflowState = new WorkflowState();
  await workflowState.load();
  
  if (workflowState.currentStep !== 'test_generation') {
    throw new Error('Must complete test generation first');
  }
  
  try {
    // Execute tests
    const testResult = await executeTests('quick');
    
    workflowState.testResults = testResult;
    workflowState.iterationCount++;
    
    if (testResult.success) {
      workflowState.currentStep = 'completed';
      await workflowState.save();
      
      console.log('✅ All tests passed!');
      console.log('🎉 Workflow completed successfully');
      
      return {
        status: 'completed',
        message: 'All tests passed, workflow completed',
        testResults: testResult
      };
    } else {
      workflowState.currentStep = 'error_handling';
      await workflowState.save();
      
      console.log('❌ Tests failed');
      console.log('🔄 Error handling phase initiated');
      
      return {
        status: 'tests_failed',
        message: 'Tests failed, error handling required',
        testResults: testResult,
        nextStep: 'error-handling'
      };
    }
    
  } catch (error) {
    console.error('❌ Test execution phase failed:', error.message);
    throw error;
  }
}

/**
 * Phase 4: Error Handling
 */
async function phase4_ErrorHandling() {
  console.log('🔧 Phase 4: Error Handling');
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
        'Check if the test expectations are correct'
      ]
    };
  }
  
  console.log(`🔄 Iteration ${workflowState.iterationCount}/${workflowState.maxIterations}`);
  console.log('📝 Cursor AI should fix the errors and try again');
  console.log('🔄 After fixing, run: node workflow-orchestrator.js test-execution');
  
  workflowState.currentStep = 'code_implementation';
  await workflowState.save();
  
  return {
    status: 'ready_for_error_fix',
    message: 'Cursor AI should fix errors and retry',
    iterationCount: workflowState.iterationCount,
    maxIterations: workflowState.maxIterations,
    nextStep: 'test-execution'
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
        
      case 'test-generation':
        return await phase2_TestGeneration();
        
      case 'test-execution':
        return await phase3_TestExecution();
        
      case 'error-handling':
        return await phase4_ErrorHandling();
        
      case 'status':
        return await getWorkflowStatus();
        
      case 'reset':
        return await resetWorkflow();
        
      default:
        console.log('🤖 Multi-AI Workflow Orchestrator');
        console.log('='.repeat(50));
        console.log('');
        console.log('Usage: node workflow-orchestrator.js [command] [argument]');
        console.log('');
        console.log('Commands:');
        console.log('  start "optimized prompt"     - Start workflow with code implementation');
        console.log('  test-generation              - Generate tests with ChatGPT');
        console.log('  test-execution               - Execute tests');
        console.log('  error-handling               - Handle test failures');
        console.log('  status                       - Get current workflow status');
        console.log('  reset                        - Reset workflow state');
        console.log('');
        console.log('Workflow Steps:');
        console.log('  1. start "prompt"            - Cursor AI implements code');
        console.log('  2. test-generation           - ChatGPT generates tests');
        console.log('  3. test-execution            - Tests are executed');
        console.log('  4. error-handling            - Handle failures (if any)');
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
  phase2_TestGeneration, 
  phase3_TestExecution, 
  phase4_ErrorHandling,
  getWorkflowStatus,
  resetWorkflow
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
