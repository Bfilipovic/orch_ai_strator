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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const AI_ORCHESTRATION_ROOT = path.resolve(__dirname, '..');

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
  
  return prefixes.some(prefix => 
    message.toLowerCase().startsWith(prefix.toLowerCase())
  );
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
 * Process request through AI orchestration
 */
async function processRequest(userRequest, useCleanMode = false) {
  try {
    if (useCleanMode) {
      // Use clean orchestration for @orchestrate prefix
      const { orchestrateClean } = await import('./orchestrate-mock.js');
      const optimizedPrompt = await orchestrateClean(userRequest);
      
      return `🎭 Orch-AI-Strator has processed your prompt and came up with the following prompt:

${optimizedPrompt}

Do you wish to proceed to generating?`;
    } else {
      console.log('🤖 Processing request through AI orchestration...');
      
      // Import the orchestration function from the mock script
      const { orchestrate } = await import('./orchestrate-mock.js');
      
      // Call the orchestrate function directly
      const optimizedPrompt = await orchestrate(userRequest);
      
      return optimizedPrompt;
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
