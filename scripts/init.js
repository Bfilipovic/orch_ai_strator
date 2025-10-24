#!/usr/bin/env node

/**
 * AI Orchestrator Initialization Script
 * 
 * This script initializes the AI orchestrator in a new project.
 * It detects the project type and sets up appropriate constraints.
 */

import { detectAndConfigureTesting } from './testing-detector.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(__dirname, '../..');

/**
 * Detect project type
 */
async function detectProjectType() {
  try {
    const packageJsonPath = path.join(PROJECT_ROOT, 'package.json');
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
    
    const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    // Detect framework
    if (dependencies['@sveltejs/kit']) return 'sveltekit';
    if (dependencies['next']) return 'nextjs';
    if (dependencies['react']) return 'react';
    if (dependencies['vue']) return 'vue';
    if (dependencies['angular']) return 'angular';
    
    // Detect backend
    if (dependencies['express']) return 'express';
    if (dependencies['fastify']) return 'fastify';
    if (dependencies['koa']) return 'koa';
    if (dependencies['nest']) return 'nestjs';
    
    // Detect database
    if (dependencies['mongodb']) return 'mongodb';
    if (dependencies['mongoose']) return 'mongoose';
    if (dependencies['prisma']) return 'prisma';
    if (dependencies['sequelize']) return 'sequelize';
    
    return 'generic';
  } catch (error) {
    return 'generic';
  }
}

/**
 * Generate project-specific constraints
 */
async function generateConstraints(projectType) {
  const baseConstraints = `# Project Constraints and Rules

This file contains project-specific constraints and rules that Gemini should consider when optimizing prompts for Cursor AI.

## 🎯 Project Overview
- **Type**: ${projectType.charAt(0).toUpperCase() + projectType.slice(1)} Project
- **Orchestrator**: Orch AI Strator v1.0.0
- **Integration**: Cursor AI + Gemini

## 🛡️ Security Rules
- **NEVER** send sensitive data (API keys, passwords, tokens) to external services
- Validate all user inputs on both frontend and backend
- Use environment variables for configuration
- Implement proper authentication and authorization

## 🏗️ Architecture Constraints
- Follow existing project patterns and conventions
- Use established frameworks and libraries
- Maintain consistent code style and structure
- Implement proper error handling and logging

## 📊 Development Rules
- Write clean, maintainable code
- Add appropriate tests for new features
- Use version control best practices
- Document important changes and decisions

## 🎨 Code Style
- Use meaningful variable and function names
- Add comments for complex logic
- Follow existing formatting conventions
- Keep functions focused and small

## 🧪 Testing Requirements
- Add tests for new features
- Maintain test coverage
- Test both success and error scenarios
- Use appropriate testing frameworks

## 🚀 Deployment
- Use environment-specific configurations
- Implement proper logging and monitoring
- Follow deployment best practices
- Maintain backward compatibility
`;

  return baseConstraints;
}

/**
 * Create project-specific configuration
 */
async function createProjectConfig(projectType) {
  const config = {
    projectType,
    initialized: new Date().toISOString(),
    version: '1.0.0',
    settings: {
      autoProcess: true,
      model: 'mock', // mock, gemini, openai
      triggers: ['@orchestrate', '@enhance', '@optimize']
    }
  };

  return config;
}

/**
 * Main initialization function
 */
async function initialize() {
  try {
    console.log('🚀 Initializing AI Orchestrator...');
    
    // Detect project type
    const projectType = await detectProjectType();
    console.log(`📋 Detected project type: ${projectType}`);
    
    // Generate constraints
    const constraints = await generateConstraints(projectType);
    await fs.writeFile(
      path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'project-rules.md'),
      constraints,
      'utf-8'
    );
    console.log('✅ Generated project-specific constraints');
    
    // Create project config
    const config = await createProjectConfig(projectType);
    await fs.writeFile(
      path.join(ORCH_AI_STRATOR_ROOT, 'project-config.json'),
      JSON.stringify(config, null, 2),
      'utf-8'
    );
    console.log('✅ Created project configuration');
    
    // Detect and configure testing infrastructure
    console.log('🔍 Detecting testing infrastructure...');
    try {
      const testingStrategy = await detectAndConfigureTesting();
      console.log(`✅ Testing infrastructure detected: ${testingStrategy.framework}`);
      console.log(`📁 Test directory: ${testingStrategy.testDirectory || 'Not specified'}`);
      console.log(`🚀 Test command: ${testingStrategy.testCommand || 'Not specified'}`);
    } catch (error) {
      console.error('❌ Failed to detect testing infrastructure:', error.message);
      console.log('⚠️  Continuing with generic testing configuration...');
    }
    
    // Generate initial context
    console.log('📊 Generating initial project context...');
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    
    try {
      await execAsync('npx repomix --output orch_ai_strator/context/repomix-output.xml', {
        cwd: PROJECT_ROOT
      });
      console.log('✅ Generated project context');
    } catch (error) {
      console.log('⚠️  Could not generate context (repomix not available)');
    }
    
    // Create symlinks for easy access
    const symlinkPath = path.join(PROJECT_ROOT, 'orchestrate');
    try {
      await fs.symlink('./orch_ai_strator/cursor-ai.sh', symlinkPath);
      console.log('✅ Created symlink: ./orchestrate');
    } catch (error) {
      console.log('⚠️  Could not create symlink (may already exist)');
    }
    
    console.log('\n🎉 Orch AI Strator initialized successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Set your API keys: export GEMINI_KEY=your_key_here');
    console.log('2. Test the system: ./orchestrate "Add a comment to README"');
    console.log('3. Use in Cursor chat: @orchestrate "Your request here"');
    console.log('\n📚 Documentation:');
    console.log('- README.md - Overview and setup');
    console.log('- USAGE.md - Detailed usage guide');
    console.log('- CURSOR_INTEGRATION.md - Cursor integration');
    console.log('- SEAMLESS_INTEGRATION.md - Seamless usage');
    
  } catch (error) {
    console.error('❌ Initialization failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initialize();
}
