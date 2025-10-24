#!/usr/bin/env node

/**
 * Baseline Code Management System
 * 
 * Manages "known good" code states for test validation
 * Prevents test bias by validating tests against working code
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const BASELINE_DIR = path.join(__dirname, 'baseline-code');
const AUDIT_LOG = path.join(__dirname, 'audit-trail.json');

/**
 * Save current working code as baseline
 */
async function saveBaselineCode(baselineName = 'current') {
  try {
    const baselinePath = path.join(BASELINE_DIR, baselineName);
    
    // Create baseline directory
    await fs.mkdir(baselinePath, { recursive: true });
    
    // Copy frontend code
    await copyDirectory(
      path.join(PROJECT_ROOT, 'frontend/src'),
      path.join(baselinePath, 'frontend/src')
    );
    
    // Copy backend code
    await copyDirectory(
      path.join(PROJECT_ROOT, 'backend'),
      path.join(baselinePath, 'backend')
    );
    
    // Copy test files
    await copyDirectory(
      path.join(PROJECT_ROOT, 'tests'),
      path.join(baselinePath, 'tests')
    );
    
    // Log the baseline creation
    await logAuditEvent('baseline_saved', {
      baselineName,
      timestamp: new Date().toISOString(),
      description: `Saved baseline code state: ${baselineName}`
    });
    
    console.log(`✅ Baseline code saved: ${baselineName}`);
    return { success: true, baselinePath };
    
  } catch (error) {
    console.error('❌ Failed to save baseline code:', error.message);
    await logAuditEvent('baseline_save_failed', {
      error: error.message,
      timestamp: new Date().toISOString()
    });
    return { success: false, error: error.message };
  }
}

/**
 * Restore code from baseline
 */
async function restoreBaselineCode(baselineName = 'current') {
  try {
    const baselinePath = path.join(BASELINE_DIR, baselineName);
    
    if (!await directoryExists(baselinePath)) {
      throw new Error(`Baseline ${baselineName} does not exist`);
    }
    
    // Restore frontend code
    await copyDirectory(
      path.join(baselinePath, 'frontend/src'),
      path.join(PROJECT_ROOT, 'frontend/src')
    );
    
    // Restore backend code
    await copyDirectory(
      path.join(baselinePath, 'backend'),
      path.join(PROJECT_ROOT, 'backend')
    );
    
    // Restore test files
    await copyDirectory(
      path.join(baselinePath, 'tests'),
      path.join(PROJECT_ROOT, 'tests')
    );
    
    // Log the restoration
    await logAuditEvent('baseline_restored', {
      baselineName,
      timestamp: new Date().toISOString(),
      description: `Restored code from baseline: ${baselineName}`
    });
    
    console.log(`✅ Code restored from baseline: ${baselineName}`);
    return { success: true };
    
  } catch (error) {
    console.error('❌ Failed to restore baseline code:', error.message);
    await logAuditEvent('baseline_restore_failed', {
      error: error.message,
      timestamp: new Date().toISOString()
    });
    return { success: false, error: error.message };
  }
}

/**
 * Validate tests against baseline code
 */
async function validateTestsAgainstBaseline(testFile, baselineName = 'current') {
  try {
    console.log(`🧪 Validating tests against baseline: ${baselineName}`);
    
    // Save current state
    await saveBaselineCode('temp_current');
    
    // Restore baseline code
    const restoreResult = await restoreBaselineCode(baselineName);
    if (!restoreResult.success) {
      throw new Error(`Failed to restore baseline: ${restoreResult.error}`);
    }
    
    // Run tests against baseline
    const testResult = await runTestsAgainstCurrentCode(testFile);
    
    // Restore current state
    await restoreBaselineCode('temp_current');
    
    // Clean up temp baseline
    await fs.rm(path.join(BASELINE_DIR, 'temp_current'), { recursive: true, force: true });
    
    // Log validation result
    await logAuditEvent('test_validation', {
      testFile,
      baselineName,
      passed: testResult.success,
      timestamp: new Date().toISOString(),
      description: `Test validation against baseline ${baselineName}: ${testResult.success ? 'PASSED' : 'FAILED'}`
    });
    
    return testResult;
    
  } catch (error) {
    console.error('❌ Test validation failed:', error.message);
    await logAuditEvent('test_validation_failed', {
      testFile,
      baselineName,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    return { success: false, error: error.message };
  }
}

/**
 * Run tests against current code
 */
async function runTestsAgainstCurrentCode(testFile = null) {
  try {
    const testCommand = testFile ? `node tests/${testFile}` : './test.sh quick';
    
    console.log(`🧪 Running tests: ${testCommand}`);
    
    const result = execSync(testCommand, {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      stdio: 'pipe'
    });
    
    const success = result.includes('✅ All tests passed') || result.includes('passed');
    
    return {
      success,
      output: result,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    return {
      success: false,
      output: error.stdout || error.message,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Utility: Copy directory recursively
 */
async function copyDirectory(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  
  const entries = await fs.readdir(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

/**
 * Utility: Check if directory exists
 */
async function directoryExists(dirPath) {
  try {
    const stat = await fs.stat(dirPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Log audit events
 */
async function logAuditEvent(eventType, data) {
  try {
    let auditLog = [];
    
    try {
      const logContent = await fs.readFile(AUDIT_LOG, 'utf-8');
      auditLog = JSON.parse(logContent);
    } catch {
      // File doesn't exist yet, start with empty array
    }
    
    auditLog.push({
      eventType,
      ...data
    });
    
    await fs.writeFile(AUDIT_LOG, JSON.stringify(auditLog, null, 2), 'utf-8');
    
  } catch (error) {
    console.error('Failed to log audit event:', error.message);
  }
}

/**
 * Get audit trail
 */
async function getAuditTrail() {
  try {
    const logContent = await fs.readFile(AUDIT_LOG, 'utf-8');
    return JSON.parse(logContent);
  } catch {
    return [];
  }
}

// Export functions
export {
  saveBaselineCode,
  restoreBaselineCode,
  validateTestsAgainstBaseline,
  runTestsAgainstCurrentCode,
  getAuditTrail,
  logAuditEvent
};

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  switch (command) {
    case 'save':
      saveBaselineCode(arg).then(result => {
        process.exit(result.success ? 0 : 1);
      });
      break;
      
    case 'restore':
      restoreBaselineCode(arg).then(result => {
        process.exit(result.success ? 0 : 1);
      });
      break;
      
    case 'validate':
      validateTestsAgainstBaseline(arg).then(result => {
        process.exit(result.success ? 0 : 1);
      });
      break;
      
    case 'audit':
      getAuditTrail().then(trail => {
        console.log(JSON.stringify(trail, null, 2));
      });
      break;
      
    default:
      console.log('Baseline Code Management System');
      console.log('Usage: node baseline-manager.js [command] [argument]');
      console.log('');
      console.log('Commands:');
      console.log('  save [name]     - Save current code as baseline');
      console.log('  restore [name]  - Restore code from baseline');
      console.log('  validate [file] - Validate tests against baseline');
      console.log('  audit           - Show audit trail');
      break;
  }
}
