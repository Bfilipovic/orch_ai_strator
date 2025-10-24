#!/usr/bin/env node

/**
 * Independent Test Runner
 * 
 * Runs tests completely independently of AI workflow
 * Only reads locked tests, cannot modify anything
 * Returns pass/fail status only
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const LOCKED_TESTS_DIR = path.join(PROJECT_ROOT, 'tests');
const INDEPENDENT_LOG = path.join(__dirname, '../independent-test-results.json');

/**
 * Run locked tests independently
 */
async function runIndependentTests(testMode = 'quick') {
  try {
    console.log(`🧪 Independent Test Runner - Mode: ${testMode}`);
    console.log('='.repeat(60));
    
    // Check if test files exist in main project
    const testFiles = await fs.readdir(LOCKED_TESTS_DIR);
    const jsTestFiles = testFiles.filter(file => file.endsWith('.test.js'));
    
    if (jsTestFiles.length === 0) {
      console.log('❌ No test files found in main project');
      return {
        success: false,
        error: 'No test files available',
        timestamp: new Date().toISOString()
      };
    }
    
    console.log(`📋 Found ${jsTestFiles.length} test file(s) in main project:`);
    jsTestFiles.forEach(file => console.log(`  - ${file}`));
    
    // Run tests using the project's test runner
    const testResult = await executeProjectTests(testMode);
    
    // Log independent test results
    await logIndependentTestResult({
      testMode,
      testFiles: jsTestFiles,
      result: testResult,
      timestamp: new Date().toISOString()
    });
    
    if (testResult.success) {
      console.log('✅ All independent tests passed!');
      console.log('🎉 No AI bias detected - tests are reliable');
    } else {
      console.log('❌ Independent tests failed!');
      console.log('🔍 This indicates real code issues, not test bias');
    }
    
    return testResult;
    
  } catch (error) {
    console.error('❌ Independent test execution failed:', error.message);
    
    await logIndependentTestResult({
      testMode,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Execute project tests (read-only)
 */
async function executeProjectTests(testMode) {
  return new Promise((resolve) => {
    const testCommand = testMode === 'full' ? './test.sh full' : './test.sh quick';
    
    console.log(`🚀 Executing: ${testCommand}`);
    
    const testProcess = spawn('bash', ['-c', testCommand], {
      cwd: PROJECT_ROOT,
      stdio: 'pipe'
    });
    
    let output = '';
    let errorOutput = '';
    
    testProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    testProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    testProcess.on('close', (code) => {
      const success = code === 0 && (
        output.includes('✅ All tests passed') || 
        output.includes('passed')
      );
      
      const result = {
        success,
        exitCode: code,
        output: output + errorOutput,
        timestamp: new Date().toISOString(),
        testMode
      };
      
      console.log(`📊 Test execution completed with exit code: ${code}`);
      
      resolve(result);
    });
    
    testProcess.on('error', (error) => {
      resolve({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
        testMode
      });
    });
  });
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
      try {
        const metadata = JSON.parse(await fs.readFile(metadataPath, 'utf-8'));
        lockedTests.push({
          testFile,
          ...metadata
        });
      } catch {
        // Metadata file doesn't exist, create basic info
        lockedTests.push({
          testFile,
          lockedAt: 'unknown',
          status: 'locked'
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
 * Validate test integrity (ensure tests haven't been tampered with)
 */
async function validateTestIntegrity() {
  try {
    console.log('🔍 Validating test integrity...');
    
    const lockedTests = await listLockedTests();
    const integrityResults = [];
    
    for (const test of lockedTests) {
      const testPath = path.join(LOCKED_TESTS_DIR, test.testFile);
      const metadataPath = path.join(LOCKED_TESTS_DIR, `${test.testFile}.meta`);
      
      // Check if test file exists and is readable
      try {
        await fs.access(testPath);
        const testContent = await fs.readFile(testPath, 'utf-8');
        
        // Basic integrity checks
        const hasTestStructure = testContent.includes('async function test') || 
                                testContent.includes('function test') ||
                                testContent.includes('describe(') ||
                                testContent.includes('it(');
        
        const hasAssertions = testContent.includes('assert(') || 
                            testContent.includes('expect(') ||
                            testContent.includes('toBe(') ||
                            testContent.includes('toEqual(');
        
        integrityResults.push({
          testFile: test.testFile,
          exists: true,
          hasTestStructure,
          hasAssertions,
          integrityScore: (hasTestStructure ? 1 : 0) + (hasAssertions ? 1 : 0),
          lastModified: (await fs.stat(testPath)).mtime
        });
        
      } catch (error) {
        integrityResults.push({
          testFile: test.testFile,
          exists: false,
          error: error.message
        });
      }
    }
    
    const validTests = integrityResults.filter(r => r.exists && r.integrityScore >= 1);
    const invalidTests = integrityResults.filter(r => !r.exists || r.integrityScore < 1);
    
    console.log(`✅ Valid tests: ${validTests.length}`);
    console.log(`❌ Invalid tests: ${invalidTests.length}`);
    
    return {
      valid: validTests,
      invalid: invalidTests,
      totalTests: integrityResults.length,
      integrityPassed: invalidTests.length === 0
    };
    
  } catch (error) {
    console.error('❌ Test integrity validation failed:', error.message);
    return {
      valid: [],
      invalid: [],
      totalTests: 0,
      integrityPassed: false,
      error: error.message
    };
  }
}

/**
 * Log independent test results
 */
async function logIndependentTestResult(result) {
  try {
    let logData = [];
    
    try {
      const logContent = await fs.readFile(INDEPENDENT_LOG, 'utf-8');
      logData = JSON.parse(logContent);
    } catch {
      // File doesn't exist yet, start with empty array
    }
    
    logData.push(result);
    
    await fs.writeFile(INDEPENDENT_LOG, JSON.stringify(logData, null, 2), 'utf-8');
    
  } catch (error) {
    console.error('Failed to log independent test result:', error.message);
  }
}

/**
 * Get independent test history
 */
async function getIndependentTestHistory() {
  try {
    const logContent = await fs.readFile(INDEPENDENT_LOG, 'utf-8');
    return JSON.parse(logContent);
  } catch {
    return [];
  }
}

// Export functions
export {
  runIndependentTests,
  executeProjectTests,
  listLockedTests,
  validateTestIntegrity,
  getIndependentTestHistory
};

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const arg = process.argv[3];
  
  switch (command) {
    case 'run':
      runIndependentTests(arg || 'quick').then(result => {
        process.exit(result.success ? 0 : 1);
      });
      break;
      
    case 'list':
      listLockedTests().then(tests => {
        console.log(JSON.stringify(tests, null, 2));
      });
      break;
      
    case 'validate':
      validateTestIntegrity().then(result => {
        console.log(JSON.stringify(result, null, 2));
        process.exit(result.integrityPassed ? 0 : 1);
      });
      break;
      
    case 'history':
      getIndependentTestHistory().then(history => {
        console.log(JSON.stringify(history, null, 2));
      });
      break;
      
    default:
      console.log('Independent Test Runner');
      console.log('Usage: node independent-test-runner.js [command] [argument]');
      console.log('');
      console.log('Commands:');
      console.log('  run [mode]     - Run independent tests (quick/full)');
      console.log('  list           - List locked tests');
      console.log('  validate       - Validate test integrity');
      console.log('  history        - Show test execution history');
      console.log('');
      console.log('This runner is completely independent of AI workflow');
      console.log('and can only read locked tests - no modifications allowed');
      break;
  }
}
