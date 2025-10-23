#!/usr/bin/env node

/**
 * Clean Orchestration Handler for @orchestrate prefix
 * Provides a clean interface without console spam
 */

import { orchestrateClean } from './orchestrate-mock.js';

async function handleOrchestrateRequest(userRequest) {
  try {
    // Process the request silently
    const optimizedPrompt = await orchestrateClean(userRequest);
    
    // Display clean message
    console.log('\n🎭 Orch-AI-Strator has processed your prompt and came up with the following prompt:\n');
    
    // Display prompt in a clean, copyable format
    console.log('```');
    console.log(optimizedPrompt);
    console.log('```\n');
    
    console.log('Do you wish to proceed to generating?');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const userRequest = process.argv[2];
  
  if (!userRequest) {
    console.log('Usage: node clean-orchestrate.js "Your request here"');
    process.exit(1);
  }
  
  handleOrchestrateRequest(userRequest);
}
