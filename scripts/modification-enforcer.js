#!/usr/bin/env node

/**
 * Modification Enforcement System
 * 
 * Enforces what files can be modified in each workflow phase
 * Prevents lazy fixes by restricting test modifications during error handling
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { enforceTestImmutability, logAuditEvent } from './test-validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ENFORCEMENT_LOG = path.join(__dirname, 'modification-enforcement.json');

/**
 * Modification rules for each workflow phase
 */
const MODIFICATION_RULES = {
  'initialization': {
    allowed: ['orch_ai_strator/'],
    description: 'Only AI orchestration files can be modified'
  },
  'code_implementation': {
    allowed: [
      'frontend/src/',
      'backend/',
      'tests/',
      'orch_ai_strator/workflow-state.json'
    ],
    description: 'Code files and workflow state can be modified'
  },
  'test_generation': {
    allowed: [
      'orch_ai_strator/generated-tests/',
      'orch_ai_strator/workflow-state.json'
    ],
    description: 'Only test generation files can be modified'
  },
  'test_validation': {
    allowed: [
      'orch_ai_strator/generated-tests/',
      'orch_ai_strator/locked-tests/',
      'orch_ai_strator/workflow-state.json'
    ],
    description: 'Test validation and locking can modify test files'
  },
  'test_execution': {
    allowed: [
      'orch_ai_strator/workflow-state.json'
    ],
    description: 'Only workflow state can be modified during test execution'
  },
  'error_handling': {
    allowed: [
      'frontend/src/',
      'backend/',
      'orch_ai_strator/workflow-state.json'
    ],
    description: 'Only code files can be modified during error handling (tests are locked)'
  },
  'completed': {
    allowed: [],
    description: 'No modifications allowed after completion'
  }
};

/**
 * Check if file modification is allowed in current phase
 */
async function checkModificationAllowed(filePath, currentPhase) {
  try {
    // Normalize file path to be relative to project root
    const normalizedPath = path.relative(PROJECT_ROOT, filePath);
    
    // Get modification rules for current phase
    const rules = MODIFICATION_RULES[currentPhase];
    if (!rules) {
      throw new Error(`Unknown workflow phase: ${currentPhase}`);
    }
    
    // Check if file path matches any allowed directory
    const isAllowed = rules.allowed.some(allowedDir => 
      normalizedPath.startsWith(allowedDir) || 
      normalizedPath === allowedDir.replace('/', '')
    );
    
    // Special case: Check if it's a locked test file
    if (normalizedPath.includes('locked-tests/') && currentPhase === 'error_handling') {
      const testFile = path.basename(normalizedPath);
      const immutabilityCheck = await enforceTestImmutability(testFile, 'modify');
      
      if (!immutabilityCheck.allowed) {
        await logAuditEvent('modification_blocked_locked_test', {
          filePath: normalizedPath,
          phase: currentPhase,
          timestamp: new Date().toISOString(),
          description: `Attempted to modify locked test file: ${testFile}`
        });
        
        return {
          allowed: false,
          reason: 'Test file is locked and cannot be modified',
          phase: currentPhase,
          filePath: normalizedPath
        };
      }
    }
    
    // Log the modification attempt
    await logAuditEvent('modification_check', {
      filePath: normalizedPath,
      phase: currentPhase,
      allowed: isAllowed,
      timestamp: new Date().toISOString(),
      description: `Modification check for ${normalizedPath} in phase ${currentPhase}: ${isAllowed ? 'ALLOWED' : 'BLOCKED'}`
    });
    
    return {
      allowed: isAllowed,
      reason: isAllowed ? 'File modification allowed' : `File modification not allowed in phase: ${currentPhase}`,
      phase: currentPhase,
      filePath: normalizedPath,
      allowedDirs: rules.allowed
    };
    
  } catch (error) {
    console.error('❌ Modification check failed:', error.message);
    await logAuditEvent('modification_check_failed', {
      filePath,
      phase: currentPhase,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    
    return {
      allowed: false,
      reason: `Modification check failed: ${error.message}`,
      phase: currentPhase,
      filePath
    };
  }
}

/**
 * Enforce modification rules (throw error if not allowed)
 */
async function enforceModificationRules(filePath, currentPhase) {
  const check = await checkModificationAllowed(filePath, currentPhase);
  
  if (!check.allowed) {
    const error = new Error(`MODIFICATION BLOCKED: ${check.reason}`);
    error.code = 'MODIFICATION_BLOCKED';
    error.details = check;
    throw error;
  }
  
  return check;
}

/**
 * Get current workflow phase from state
 */
async function getCurrentWorkflowPhase() {
  try {
    const workflowStatePath = path.join(__dirname, 'workflow-state.json');
    const stateContent = await fs.readFile(workflowStatePath, 'utf-8');
    const state = JSON.parse(stateContent);
    return state.currentStep || 'initialization';
  } catch {
    return 'initialization';
  }
}

/**
 * Monitor file modifications during workflow
 */
async function monitorFileModifications(filePath, operation = 'modify') {
  try {
    const currentPhase = await getCurrentWorkflowPhase();
    const check = await checkModificationAllowed(filePath, currentPhase);
    
    if (!check.allowed) {
      console.error(`🚫 MODIFICATION BLOCKED: ${check.reason}`);
      console.error(`📁 File: ${filePath}`);
      console.error(`🔄 Phase: ${currentPhase}`);
      console.error(`✅ Allowed directories: ${check.allowedDirs?.join(', ') || 'None'}`);
      
      await logAuditEvent('modification_blocked', {
        filePath,
        operation,
        phase: currentPhase,
        timestamp: new Date().toISOString(),
        description: `Blocked ${operation} on ${filePath} in phase ${currentPhase}`
      });
      
      return false;
    }
    
    await logAuditEvent('modification_allowed', {
      filePath,
      operation,
      phase: currentPhase,
      timestamp: new Date().toISOString(),
      description: `Allowed ${operation} on ${filePath} in phase ${currentPhase}`
    });
    
    return true;
    
  } catch (error) {
    console.error('❌ File modification monitoring failed:', error.message);
    return false;
  }
}

/**
 * Get modification rules for a phase
 */
function getModificationRules(phase) {
  return MODIFICATION_RULES[phase] || {
    allowed: [],
    description: 'Unknown phase - no modifications allowed'
  };
}

/**
 * List all modification rules
 */
function listAllModificationRules() {
  return Object.entries(MODIFICATION_RULES).map(([phase, rules]) => ({
    phase,
    ...rules
  }));
}

/**
 * Get enforcement history
 */
async function getEnforcementHistory() {
  try {
    const logContent = await fs.readFile(ENFORCEMENT_LOG, 'utf-8');
    return JSON.parse(logContent);
  } catch {
    return [];
  }
}

// Export functions
export {
  checkModificationAllowed,
  enforceModificationRules,
  getCurrentWorkflowPhase,
  monitorFileModifications,
  getModificationRules,
  listAllModificationRules,
  getEnforcementHistory
};

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  switch (command) {
    case 'check':
      checkModificationAllowed(arg, process.argv[4] || 'code_implementation').then(result => {
        console.log(JSON.stringify(result, null, 2));
        process.exit(result.allowed ? 0 : 1);
      });
      break;
      
    case 'enforce':
      enforceModificationRules(arg, process.argv[4] || 'code_implementation').then(result => {
        console.log(JSON.stringify(result, null, 2));
      }).catch(error => {
        console.error('ENFORCEMENT FAILED:', error.message);
        process.exit(1);
      });
      break;
      
    case 'phase':
      getCurrentWorkflowPhase().then(phase => {
        console.log(phase);
      });
      break;
      
    case 'rules':
      const phase = arg || 'code_implementation';
      const rules = getModificationRules(phase);
      console.log(JSON.stringify(rules, null, 2));
      break;
      
    case 'list':
      listAllModificationRules().then(rules => {
        console.log(JSON.stringify(rules, null, 2));
      });
      break;
      
    case 'history':
      getEnforcementHistory().then(history => {
        console.log(JSON.stringify(history, null, 2));
      });
      break;
      
    default:
      console.log('Modification Enforcement System');
      console.log('Usage: node modification-enforcer.js [command] [argument]');
      console.log('');
      console.log('Commands:');
      console.log('  check [file] [phase]  - Check if file modification is allowed');
      console.log('  enforce [file] [phase] - Enforce modification rules');
      console.log('  phase                 - Get current workflow phase');
      console.log('  rules [phase]         - Get modification rules for phase');
      console.log('  list                  - List all modification rules');
      console.log('  history               - Show enforcement history');
      break;
  }
}
