#!/usr/bin/env node

/**
 * Cursor Chat Auto-Processor
 * 
 * This script automatically detects orchestration requests in Cursor chat
 * and processes them without manual script execution.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const AI_ORCHESTRATION_ROOT = path.resolve(__dirname, '..');

/**
 * Check if a message contains orchestration triggers
 */
function hasOrchestrationTriggers(message) {
  const triggers = [
    '@orchestrate',
    '@ai-orchestrate', 
    '@enhance',
    '@optimize',
    'ORCHESTRATE:',
    'ENHANCE:',
    'OPTIMIZE:',
    'AUTO-ORCHESTRATE:',
    'AUTO-ENHANCE:',
    'AUTO-OPTIMIZE:'
  ];
  
  return triggers.some(trigger => 
    message.toLowerCase().includes(trigger.toLowerCase())
  );
}

/**
 * Extract request from message with triggers
 */
function extractRequest(message) {
  const triggers = [
    '@orchestrate',
    '@ai-orchestrate', 
    '@enhance',
    '@optimize',
    'ORCHESTRATE:',
    'ENHANCE:',
    'OPTIMIZE:',
    'AUTO-ORCHESTRATE:',
    'AUTO-ENHANCE:',
    'AUTO-OPTIMIZE:'
  ];
  
  for (const trigger of triggers) {
    const index = message.toLowerCase().indexOf(trigger.toLowerCase());
    if (index !== -1) {
      return message.substring(index + trigger.length).trim();
    }
  }
  
  return message;
}

/**
 * Process request through AI orchestration
 */
async function processRequest(userRequest) {
  try {
    // Import the orchestration function
    const { orchestrate } = await import('./orchestrate-mock.js');
    
    // Process the request
    const optimizedPrompt = await orchestrate(userRequest);
    
    return optimizedPrompt;
    
  } catch (error) {
    console.error('❌ Failed to process request:', error.message);
    throw error;
  }
}

/**
 * Main auto-processing function
 */
async function autoProcess(message) {
  // Check if this message should be auto-processed
  if (!hasOrchestrationTriggers(message)) {
    return null; // No auto-processing needed
  }
  
  // Extract the actual request
  const request = extractRequest(message);
  
  if (!request) {
    return "❌ No request found after orchestration trigger.";
  }
  
  try {
    // Process through orchestration
    const optimizedPrompt = await processRequest(request);
    
    // Return formatted response for Cursor AI
    return `🎯 **AUTO-ORCHESTRATED PROMPT:**

${optimizedPrompt}

---
*This prompt was automatically enhanced with project context and constraints.*`;
    
  } catch (error) {
    return `❌ **Auto-orchestration failed:** ${error.message}`;
  }
}

/**
 * Command line interface
 */
async function main() {
  const message = process.argv[2];
  
  if (!message) {
    console.log('Usage: node auto-processor.js "Your message here"');
    console.log('');
    console.log('Auto-triggers:');
    console.log('  @orchestrate "Your request"');
    console.log('  @enhance "Your request"');
    console.log('  @optimize "Your request"');
    console.log('  AUTO-ORCHESTRATE: Your request');
    console.log('  AUTO-ENHANCE: Your request');
    console.log('  AUTO-OPTIMIZE: Your request');
    process.exit(1);
  }
  
  const result = await autoProcess(message);
  
  if (result) {
    console.log(result);
  } else {
    console.log('No auto-orchestration needed for this message.');
  }
}

// Export for use in other scripts
export { autoProcess, hasOrchestrationTriggers, extractRequest };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
