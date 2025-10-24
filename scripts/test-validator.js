#!/usr/bin/env node

/**
 * Test Validation and Locking System
 * 
 * Validates ChatGPT-generated tests against baseline code
 * Locks valid tests to prevent modification bias
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { saveBaselineCode, validateTestsAgainstBaseline, logAuditEvent } from './baseline-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const GENERATED_TESTS_DIR = path.join(PROJECT_ROOT, 'tests');
const LOCKED_TESTS_DIR = path.join(__dirname, '../locked-tests');
const VALIDATION_LOG = path.join(__dirname, '../test-validation.json');

/**
 * Validate and lock ChatGPT-generated tests
 */
async function validateAndLockTests(testFile, baselineName = 'current') {
  try {
    console.log(`🔍 Validating test file: ${testFile}`);
    
    // Check if test file exists in main project tests directory
    const mainProjectTestPath = path.join(GENERATED_TESTS_DIR, testFile);
    if (!await fileExists(mainProjectTestPath)) {
      throw new Error(`Test file ${testFile} not found in main project tests`);
    }
    
    // Validate tests against baseline code
    const validationResult = await validateTestsAgainstBaseline(testFile, baselineName);
    
    if (validationResult.success) {
      // Tests are valid - mark them as validated (no need to move files)
      await logAuditEvent('tests_validated', {
        testFile,
        baselineName,
        timestamp: new Date().toISOString(),
        description: `Tests validated against baseline: ${testFile}`
      });
      
      console.log(`✅ Tests validated: ${testFile}`);
      return { 
        status: 'valid', 
        message: 'Tests validated successfully',
        testFile 
      };
      
    } else {
      // Tests are invalid - need regeneration
      await logAuditEvent('tests_validation_failed', {
        testFile,
        baselineName,
        error: validationResult.error,
        timestamp: new Date().toISOString(),
        description: `Tests failed validation against baseline: ${testFile}`
      });
      
      console.log(`❌ Tests failed validation: ${testFile}`);
      console.log(`Reason: ${validationResult.error}`);
      
      return { 
        status: 'invalid', 
        message: 'Tests failed validation - need regeneration',
        error: validationResult.error,
        testFile 
      };
    }
    
  } catch (error) {
    console.error('❌ Test validation process failed:', error.message);
    await logAuditEvent('test_validation_process_failed', {
      testFile,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    return { 
      status: 'error', 
      message: 'Validation process failed',
      error: error.message 
    };
  }
}

/**
 * Lock validated tests (move from generated to locked)
 */
async function lockTests(testFile) {
  try {
    // Ensure locked tests directory exists
    await fs.mkdir(LOCKED_TESTS_DIR, { recursive: true });
    
    const generatedPath = path.join(GENERATED_TESTS_DIR, testFile);
    const lockedPath = path.join(LOCKED_TESTS_DIR, testFile);
    
    // Move test file to locked directory
    await fs.copyFile(generatedPath, lockedPath);
    await fs.unlink(generatedPath);
    
    // Create lock metadata
    const lockMetadata = {
      testFile,
      lockedAt: new Date().toISOString(),
      lockedBy: 'test-validation-system',
      status: 'locked',
      canModify: false
    };
    
    const metadataPath = path.join(LOCKED_TESTS_DIR, `${testFile}.meta`);
    await fs.writeFile(metadataPath, JSON.stringify(lockMetadata, null, 2), 'utf-8');
    
    console.log(`🔒 Tests locked: ${testFile}`);
    return { success: true, lockedPath };
    
  } catch (error) {
    console.error('❌ Failed to lock tests:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Check if tests are locked
 */
async function areTestsLocked(testFile) {
  try {
    const lockedPath = path.join(LOCKED_TESTS_DIR, testFile);
    const metadataPath = path.join(LOCKED_TESTS_DIR, `${testFile}.meta`);
    
    const testExists = await fileExists(lockedPath);
    const metadataExists = await fileExists(metadataPath);
    
    if (testExists && metadataExists) {
      const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));
      return {
        locked: true,
        metadata,
        lockedPath
      };
    }
    
    return { locked: false };
    
  } catch (error) {
    return { locked: false, error: error.message };
  }
}

/**
 * Prevent test modification (enforcement)
 */
async function enforceTestImmutability(testFile, operation = 'modify') {
  try {
    const lockStatus = await areTestsLocked(testFile);
    
    if (lockStatus.locked) {
      await logAuditEvent('test_modification_blocked', {
        testFile,
        operation,
        timestamp: new Date().toISOString(),
        description: `Attempted ${operation} on locked test file: ${testFile}`
      });
      
      throw new Error(`Test file ${testFile} is locked and cannot be modified`);
    }
    
    return { allowed: true };
    
  } catch (error) {
    return { allowed: false, error: error.message };
  }
}

/**
 * Get validation history
 */
async function getValidationHistory() {
  try {
    const logContent = await fs.readFile(VALIDATION_LOG, 'utf-8');
    return JSON.parse(logContent);
  } catch {
    return [];
  }
}

/**
 * List locked tests
 */
async function listLockedTests() {
  try {
    const files = await fs.readdir(LOCKED_TESTS_DIR);
    const testFiles = files.filter(file => file.endsWith('.js') && !file.endsWith('.meta'));
    
    const lockedTests = [];
    
    for (const testFile of testFiles) {
      const metadataPath = path.join(LOCKED_TESTS_DIR, `${testFile}.meta`);
      if (await fileExists(metadataPath)) {
        const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));
        lockedTests.push({
          testFile,
          ...metadata
        });
      }
    }
    
    return lockedTests;
    
  } catch (error) {
    console.error('Failed to list locked tests:', error.message);
    return [];
  }
}

/**
 * Utility: Check if file exists
 */
async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

// Export functions
export {
  validateAndLockTests,
  lockTests,
  areTestsLocked,
  enforceTestImmutability,
  getValidationHistory,
  listLockedTests
};

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  switch (command) {
    case 'validate':
      validateAndLockTests(arg).then(result => {
        console.log(JSON.stringify(result, null, 2));
        process.exit(result.status === 'valid' ? 0 : 1);
      });
      break;
      
    case 'lock':
      lockTests(arg).then(result => {
        process.exit(result.success ? 0 : 1);
      });
      break;
      
    case 'check':
      areTestsLocked(arg).then(result => {
        console.log(JSON.stringify(result, null, 2));
        process.exit(result.locked ? 0 : 1);
      });
      break;
      
    case 'list':
      listLockedTests().then(tests => {
        console.log(JSON.stringify(tests, null, 2));
      });
      break;
      
    case 'history':
      getValidationHistory().then(history => {
        console.log(JSON.stringify(history, null, 2));
      });
      break;
      
    default:
      console.log('Test Validation and Locking System');
      console.log('Usage: node test-validator.js [command] [argument]');
      console.log('');
      console.log('Commands:');
      console.log('  validate [file] - Validate and lock tests');
      console.log('  lock [file]    - Lock tests (manual)');
      console.log('  check [file]   - Check if tests are locked');
      console.log('  list           - List all locked tests');
      console.log('  history        - Show validation history');
      break;
  }
}
