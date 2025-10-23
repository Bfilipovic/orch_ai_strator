#!/usr/bin/env node

/**
 * Simple @orchestrate Handler for Cursor Integration
 * This script processes @orchestrate requests and returns clean output
 */

import { integrateWithCursor } from './scripts/cursor-chat-integration.js';

async function main() {
  const message = process.argv[2];
  
  if (!message) {
    console.log('Usage: node handle-orchestrate.js "Your message here"');
    process.exit(1);
  }
  
  const result = await integrateWithCursor(message);
  
  if (result) {
    console.log(result);
  }
}

main().catch(console.error);
