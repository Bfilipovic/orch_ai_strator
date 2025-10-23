#!/usr/bin/env node

/**
 * Cursor AI Integration Script
 * 
 * This script integrates the AI orchestration system with Cursor AI.
 * It can be called from Cursor's command palette or automatically triggered.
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
 * Process user request through AI orchestration
 */
async function processRequest(userRequest) {
  try {
    console.log('🤖 Processing request through AI orchestration...');
    
    // Import the orchestration function
    const { orchestrate } = await import('./orchestrate-mock.js');
    
    // Process the request
    const optimizedPrompt = await orchestrate(userRequest);
    
    // Return the optimized prompt for Cursor AI
    return optimizedPrompt;
    
  } catch (error) {
    console.error('❌ Failed to process request:', error.message);
    throw error;
  }
}

/**
 * Main function for Cursor integration
 */
async function main() {
  const userRequest = process.argv[2];
  
  if (!userRequest) {
    console.log('Usage: node cursor-integration.js "Your request here"');
    process.exit(1);
  }
  
  try {
    const optimizedPrompt = await processRequest(userRequest);
    
    // Output the optimized prompt for Cursor AI to use
    console.log('\n' + '='.repeat(80));
    console.log('🎯 OPTIMIZED PROMPT FOR CURSOR AI:');
    console.log('='.repeat(80));
    console.log(optimizedPrompt);
    console.log('='.repeat(80));
    
  } catch (error) {
    console.error('❌ Integration failed:', error.message);
    process.exit(1);
  }
}

// Export for use in other scripts
export { processRequest };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
