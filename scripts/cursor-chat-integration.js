#!/usr/bin/env node

/**
 * Cursor AI Chat Integration
 * 
 * This script provides seamless integration with Cursor AI chat.
 * It can be triggered by special prefixes in chat messages.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { EfficiencyManager } from './efficiency-manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const AI_ORCHESTRATION_ROOT = path.resolve(__dirname, '..');

// Initialize efficiency manager
const efficiencyManager = new EfficiencyManager();

/**
 * Check if a message should be processed through orchestration
 */
function shouldProcessMessage(message) {
  const prefixes = [
    '@orchestrate',
    '@ai-orchestrate', 
    '@enhance',
    '@optimize',
    'ORCHESTRATE:',
    'ENHANCE:',
    'OPTIMIZE:'
  ];
  
  // Also check for confirmation responses
  const confirmationResponses = [
    'yes',
    'y',
    'proceed',
    'generate',
    'continue',
    'ok',
    'sure',
    'do it',
    'go ahead'
  ];
  
  const messageLower = message.toLowerCase().trim();
  
  // Check for orchestration prefixes
  const hasPrefix = prefixes.some(prefix => 
    messageLower.startsWith(prefix.toLowerCase())
  );
  
  // Check for confirmation responses
  const isConfirmation = confirmationResponses.some(response => 
    messageLower === response || messageLower.startsWith(response + ' ')
  );
  
  return hasPrefix || isConfirmation;
}

/**
 * Check if a message is a confirmation response
 */
function isConfirmationResponse(message) {
  const confirmationResponses = [
    'yes',
    'y',
    'proceed',
    'generate',
    'continue',
    'ok',
    'sure',
    'do it',
    'go ahead'
  ];
  
  const messageLower = message.toLowerCase().trim();
  
  return confirmationResponses.some(response => 
    messageLower === response || messageLower.startsWith(response + ' ')
  );
}

/**
 * Handle confirmation response and continue workflow
 */
async function handleConfirmation() {
  try {
    // Read the last generated prompt
    const promptsDir = path.join(AI_ORCHESTRATION_ROOT, 'prompts');
    const files = await fs.readdir(promptsDir);
    
    // Find the most recent prompt file
    const promptFiles = files.filter(file => file.startsWith('prompt-') && file.endsWith('.md'));
    if (promptFiles.length === 0) {
      return "❌ No recent prompt found. Please start with @orchestrate first.";
    }
    
    // Sort by filename (which includes timestamp) to get the latest
    promptFiles.sort().reverse();
    const latestPromptFile = promptFiles[0];
    const promptPath = path.join(promptsDir, latestPromptFile);
    
    // Read the prompt content
    const promptContent = await fs.readFile(promptPath, 'utf-8');
    
    // Extract the optimized prompt from the file
    const promptMatch = promptContent.match(/## Optimized Prompt for Cursor AI:\s*\n(.*?)\n---/s);
    if (!promptMatch) {
      return "❌ Could not extract prompt from file. Please try again.";
    }
    
    const optimizedPrompt = promptMatch[1].trim();
    
    // Start the multi-AI workflow
    const { spawn } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(spawn);
    
    // Start the workflow orchestrator
    const workflowProcess = spawn('node', ['scripts/workflow-orchestrator.js', 'start', optimizedPrompt], {
      cwd: AI_ORCHESTRATION_ROOT,
      stdio: 'pipe'
    });
    
    let workflowOutput = '';
    workflowProcess.stdout.on('data', (data) => {
      workflowOutput += data.toString();
    });
    
    workflowProcess.stderr.on('data', (data) => {
      workflowOutput += data.toString();
    });
    
    return new Promise((resolve) => {
      workflowProcess.on('close', (code) => {
        resolve(`✅ Confirmation received! Multi-AI workflow started:

${optimizedPrompt}

🚀 **Multi-AI Workflow Active:**
1. **Phase 1**: I'll implement the code based on this prompt
2. **Phase 2**: ChatGPT will add tests using the testing infrastructure summary  
3. **Phase 3**: Tests will be executed to verify the implementation
4. **Phase 4**: Any errors will be fixed iteratively (max 3 attempts)

**Workflow Commands:**
- \`node scripts/workflow-orchestrator.js status\` - Check workflow status
- \`node scripts/workflow-orchestrator.js test-generation\` - Move to test generation
- \`node scripts/workflow-orchestrator.js test-execution\` - Execute tests
- \`node scripts/workflow-orchestrator.js error-handling\` - Handle failures

**Ready to proceed with implementation!**`);
      });
    });
    
  } catch (error) {
    console.error('❌ Failed to handle confirmation:', error.message);
    return `❌ **Confirmation handling failed:** ${error.message}`;
  }
}

/**
 * Extract the actual request from a prefixed message
 */
function extractRequest(message) {
  const prefixes = [
    '@orchestrate',
    '@ai-orchestrate', 
    '@enhance',
    '@optimize',
    'ORCHESTRATE:',
    'ENHANCE:',
    'OPTIMIZE:'
  ];
  
  for (const prefix of prefixes) {
    if (message.toLowerCase().startsWith(prefix.toLowerCase())) {
      return message.substring(prefix.length).trim();
    }
  }
  
  return message;
}

/**
 * Process request through AI orchestration with efficiency optimizations
 */
async function processRequest(userRequest, useCleanMode = false) {
  try {
    console.log('🚀 Processing request with efficiency optimizations...');
    
    const startTime = Date.now();
    
    // Use efficiency manager to process request
    const result = await efficiencyManager.processRequest(userRequest);
    
    const processingTime = Date.now() - startTime;
    
    if (result.cached) {
      console.log('📋 Using cached/adapted response');
    }
    
    // Generate optimized prompt using efficiency manager
    const optimizedPrompt = result.prompt;
    
    // Save prompt for user review
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `optimized-prompt-${timestamp}.md`;
    const promptPath = path.join(AI_ORCHESTRATION_ROOT, 'prompts', filename);
    
    await fs.writeFile(promptPath, optimizedPrompt, 'utf-8');
    
    // Create symlink for easy access
    const lastPromptPath = path.join(AI_ORCHESTRATION_ROOT, 'prompts', 'last-prompt.md');
    await fs.unlink(lastPromptPath).catch(() => {}); // Ignore if doesn't exist
    await fs.symlink(filename, lastPromptPath);
    
    // Show efficiency metrics
    const metrics = efficiencyManager.getEfficiencyMetrics();
    console.log('📊 Efficiency Metrics:');
    console.log(`  Context Cache: ${metrics.contextCacheSize} entries`);
    console.log(`  Prompt Cache: ${metrics.promptCacheSize} entries`);
    console.log(`  Response Cache: ${metrics.responseCacheSize} entries`);
    console.log(`  File Hashes: ${metrics.fileHashesSize} files`);
    
    if (useCleanMode) {
      // Clean mode - just return the prompt
      return `🎭 Orch-AI-Strator has processed your prompt and came up with the following prompt:

${optimizedPrompt}

Do you wish to proceed to generating?`;
    } else {
      // Full mode - return the prompt with efficiency info
      return `🎭 Orch-AI-Strator has processed your prompt with efficiency optimizations:

${optimizedPrompt}

🚀 **Efficiency Summary:**
- Context type: ${result.contextType}
- Changed files: ${result.changedFiles}
- Cached: ${result.cached ? 'Yes' : 'No'}
- Processing time: ${processingTime}ms

Do you wish to proceed to generating?`;
    }
    
  } catch (error) {
    console.error('❌ Failed to process request:', error.message);
    throw error;
  }
}

/**
 * Main integration function
 */
async function integrateWithCursor(message) {
  // Check if this message should be processed
  if (!shouldProcessMessage(message)) {
    return null; // No processing needed
  }
  
  // Check if this is a confirmation response
  if (isConfirmationResponse(message)) {
    return await handleConfirmation();
  }
  
  // Extract the actual request
  const request = extractRequest(message);
  
  if (!request) {
    return "❌ No request found after orchestration prefix.";
  }
  
  try {
    // Check if this is @orchestrate prefix for clean mode
    const useCleanMode = message.toLowerCase().startsWith('@orchestrate');
    
    // Process through orchestration
    const result = await processRequest(request, useCleanMode);
    
    return result;
    
  } catch (error) {
    return `❌ **Orchestration failed:** ${error.message}`;
  }
}

/**
 * Command line interface
 */
async function main() {
  const message = process.argv[2];
  
  if (!message) {
    console.log('Usage: node cursor-chat-integration.js "Your message here"');
    console.log('');
    console.log('Special prefixes:');
    console.log('  @orchestrate "Your request"');
    console.log('  @enhance "Your request"');
    console.log('  @optimize "Your request"');
    console.log('  ORCHESTRATE: Your request');
    console.log('  ENHANCE: Your request');
    console.log('  OPTIMIZE: Your request');
    process.exit(1);
  }
  
  const result = await integrateWithCursor(message);
  
  if (result) {
    console.log(result);
  } else {
    console.log('No orchestration needed for this message.');
  }
}

// Export for use in other scripts
export { integrateWithCursor, shouldProcessMessage, extractRequest };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
