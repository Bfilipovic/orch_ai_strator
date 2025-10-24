#!/usr/bin/env node

/**
 * Testing Infrastructure Detector
 * 
 * Automatically detects and adapts to any project's existing testing infrastructure
 * This makes the orchestrator project-agnostic
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');

/**
 * Detect testing infrastructure in the project
 */
async function detectTestingInfrastructure() {
  const testingConfig = {
    type: 'unknown',
    testDirectory: null,
    testFiles: [],
    testRunner: null,
    testCommand: null,
    patterns: {
      testFilePattern: null,
      testFunctionPattern: null,
      assertionPattern: null
    }
  };

  try {
    // Check for common testing frameworks
    const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
    if (await fileExists(packageJsonPath)) {
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      // Detect testing framework
      if (dependencies.jest) {
        testingConfig.type = 'jest';
        testingConfig.testRunner = 'jest';
        testingConfig.testCommand = 'npm test';
        testingConfig.patterns.testFilePattern = /\.(test|spec)\.(js|ts|jsx|tsx)$/;
        testingConfig.patterns.testFunctionPattern = /(describe|it|test)\s*\(/;
        testingConfig.patterns.assertionPattern = /(expect|assert)\s*\(/;
      } else if (dependencies.vitest) {
        testingConfig.type = 'vitest';
        testingConfig.testRunner = 'vitest';
        testingConfig.testCommand = 'npm run test';
        testingConfig.patterns.testFilePattern = /\.(test|spec)\.(js|ts|jsx|tsx)$/;
        testingConfig.patterns.testFunctionPattern = /(describe|it|test)\s*\(/;
        testingConfig.patterns.assertionPattern = /(expect|assert)\s*\(/;
      } else if (dependencies.mocha) {
        testingConfig.type = 'mocha';
        testingConfig.testRunner = 'mocha';
        testingConfig.testCommand = 'npm test';
        testingConfig.patterns.testFilePattern = /\.(test|spec)\.(js|ts)$/;
        testingConfig.patterns.testFunctionPattern = /(describe|it)\s*\(/;
        testingConfig.patterns.assertionPattern = /(assert|expect)\s*\(/;
      }
    }

    // Check for custom testing infrastructure (like the current project)
    const testDir = path.join(PROJECT_ROOT, 'tests');
    if (await fileExists(testDir)) {
      const testFiles = await fs.readdir(testDir);
      const jsTestFiles = testFiles.filter(file => file.endsWith('.test.js'));
      
      if (jsTestFiles.length > 0) {
        testingConfig.type = 'custom';
        testingConfig.testDirectory = testDir;
        testingConfig.testFiles = jsTestFiles;
        testingConfig.testRunner = 'custom';
        testingConfig.testCommand = './test.sh quick';
        testingConfig.patterns.testFilePattern = /\.test\.js$/;
        testingConfig.patterns.testFunctionPattern = /async function test/;
        testingConfig.patterns.assertionPattern = /assert\s*\(/;
      }
    }

    // Check for test scripts in package.json
    if (await fileExists(packageJsonPath)) {
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
      const scripts = packageJson.scripts || {};
      
      if (scripts.test && !testingConfig.testCommand) {
        testingConfig.testCommand = `npm run ${scripts.test}`;
      }
    }

    // Check for test.sh script
    const testShPath = path.join(PROJECT_ROOT, 'test.sh');
    if (await fileExists(testShPath)) {
      testingConfig.testCommand = './test.sh quick';
    }

    return testingConfig;
    
  } catch (error) {
    console.error('Error detecting testing infrastructure:', error.message);
    return testingConfig;
  }
}

/**
 * Generate testing strategy based on detected infrastructure
 */
async function generateTestingStrategy(testingConfig) {
  const strategy = {
    framework: testingConfig.type,
    testDirectory: testingConfig.testDirectory,
    testFiles: testingConfig.testFiles,
    testCommand: testingConfig.testCommand,
    patterns: testingConfig.patterns,
    instructions: {
      testGeneration: '',
      testValidation: '',
      testExecution: ''
    }
  };

  switch (testingConfig.type) {
    case 'jest':
      strategy.instructions.testGeneration = `
## Jest Testing Instructions
- Add tests to existing test files or create new \`.test.js\` files
- Use \`describe()\` and \`it()\` for test structure
- Use \`expect()\` for assertions
- Follow existing Jest patterns in the project
`;
      strategy.instructions.testValidation = 'Run tests using `npm test` to validate against baseline';
      strategy.instructions.testExecution = 'Execute tests using `npm test`';
      break;

    case 'vitest':
      strategy.instructions.testGeneration = `
## Vitest Testing Instructions
- Add tests to existing test files or create new \`.test.js\` files
- Use \`describe()\` and \`it()\` for test structure
- Use \`expect()\` for assertions
- Follow existing Vitest patterns in the project
`;
      strategy.instructions.testValidation = 'Run tests using `npm run test` to validate against baseline';
      strategy.instructions.testExecution = 'Execute tests using `npm run test`';
      break;

    case 'mocha':
      strategy.instructions.testGeneration = `
## Mocha Testing Instructions
- Add tests to existing test files or create new \`.test.js\` files
- Use \`describe()\` and \`it()\` for test structure
- Use \`assert()\` or \`expect()\` for assertions
- Follow existing Mocha patterns in the project
`;
      strategy.instructions.testValidation = 'Run tests using `npm test` to validate against baseline';
      strategy.instructions.testExecution = 'Execute tests using `npm test`';
      break;

    case 'custom':
      strategy.instructions.testGeneration = `
## Custom Testing Instructions
- Add tests to existing test files in \`tests/\` directory
- Use \`async function testFunctionName()\` for test structure
- Use \`assert(condition, message)\` for assertions
- Use \`logTest(testName, passed)\` for test logging
- Follow existing custom patterns in the project
`;
      strategy.instructions.testValidation = 'Run tests using `./test.sh quick` to validate against baseline';
      strategy.instructions.testExecution = 'Execute tests using `./test.sh quick`';
      break;

    default:
      strategy.instructions.testGeneration = `
## Generic Testing Instructions
- Look for existing test files and follow their patterns
- Use appropriate testing framework if detected
- Focus on business logic testing
- Ensure tests integrate with existing infrastructure
`;
      strategy.instructions.testValidation = 'Run tests using detected test command to validate against baseline';
      strategy.instructions.testExecution = 'Execute tests using detected test command';
  }

  return strategy;
}

/**
 * Save testing strategy to orchestrator configuration
 */
async function saveTestingStrategy(strategy) {
  const configPath = path.join(__dirname, '../testing-config.json');
  await fs.writeFile(configPath, JSON.stringify(strategy, null, 2));
  console.log('✅ Testing strategy saved to testing-config.json');
}

/**
 * Check if file exists
 */
async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Main detection function
 */
async function detectAndConfigureTesting() {
  console.log('🔍 Detecting testing infrastructure...');
  
  const testingConfig = await detectTestingInfrastructure();
  console.log('📋 Detected testing infrastructure:', testingConfig.type);
  
  const strategy = await generateTestingStrategy(testingConfig);
  await saveTestingStrategy(strategy);
  
  console.log('✅ Testing infrastructure configured successfully');
  return strategy;
}

// Export functions
export {
  detectTestingInfrastructure,
  generateTestingStrategy,
  saveTestingStrategy,
  detectAndConfigureTesting
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  detectAndConfigureTesting().catch(console.error);
}
