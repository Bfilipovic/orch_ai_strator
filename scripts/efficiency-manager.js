#!/usr/bin/env node

/**
 * Efficiency Optimizer for Orch AI Strator
 * 
 * Implements caching, incremental context, and smart optimizations
 * to maximize code output per dollar and speed.
 */

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const ORCH_AI_STRATOR_ROOT = path.resolve(__dirname, '..');

// Cache directories
const CACHE_DIR = path.join(ORCH_AI_STRATOR_ROOT, 'cache');
const CONTEXT_CACHE_DIR = path.join(CACHE_DIR, 'context');
const PROMPT_CACHE_DIR = path.join(CACHE_DIR, 'prompts');
const RESPONSE_CACHE_DIR = path.join(CACHE_DIR, 'responses');

/**
 * Initialize cache directories
 */
async function initializeCache() {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.mkdir(CONTEXT_CACHE_DIR, { recursive: true });
  await fs.mkdir(PROMPT_CACHE_DIR, { recursive: true });
  await fs.mkdir(RESPONSE_CACHE_DIR, { recursive: true });
}

/**
 * Generate hash for content to detect changes
 */
function generateHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').substring(0, 16);
}

/**
 * Smart Context Manager - Only regenerates when needed
 */
class SmartContextManager {
  constructor() {
    this.contextCache = new Map();
    this.lastFullContext = null;
    this.lastContextHash = null;
  }

  /**
   * Get project context with smart caching
   */
  async getProjectContext(forceRefresh = false) {
    const cacheKey = 'project_context';
    
    // Check if we have cached context
    if (!forceRefresh && this.contextCache.has(cacheKey)) {
      const cached = this.contextCache.get(cacheKey);
      if (Date.now() - cached.timestamp < 300000) { // 5 minutes
        console.log('📋 Using cached project context');
        return cached.context;
      }
    }

    // Generate new context
    console.log('📊 Generating fresh project context...');
    const context = await this.generateContext();
    
    // Cache it
    this.contextCache.set(cacheKey, {
      context,
      timestamp: Date.now()
    });

    return context;
  }

  /**
   * Generate incremental context based on changes
   */
  async getIncrementalContext(changedFiles = []) {
    if (changedFiles.length === 0) {
      return await this.getProjectContext();
    }

    // Generate context only for changed files
    const incrementalContext = await this.generateIncrementalContext(changedFiles);
    return incrementalContext;
  }

  /**
   * Generate full project context
   */
  async generateContext() {
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);

    try {
      const { stdout } = await execAsync('npx repomix --output orch_ai_strator/context/repomix-output.xml', {
        cwd: PROJECT_ROOT
      });

      const contextPath = path.join(ORCH_AI_STRATOR_ROOT, 'context', 'repomix-output.xml');
      const content = await fs.readFile(contextPath, 'utf-8');
      
      return {
        content,
        hash: generateHash(content),
        timestamp: Date.now(),
        type: 'full'
      };
    } catch (error) {
      console.error('Failed to generate context:', error.message);
      return null;
    }
  }

  /**
   * Generate incremental context for specific files
   */
  async generateIncrementalContext(changedFiles) {
    const incrementalContent = [];
    
    for (const file of changedFiles) {
      try {
        const filePath = path.join(PROJECT_ROOT, file);
        const content = await fs.readFile(filePath, 'utf-8');
        incrementalContent.push({
          file,
          content: content.substring(0, 2000), // Limit size
          hash: generateHash(content)
        });
      } catch (error) {
        console.log(`Could not read ${file}:`, error.message);
      }
    }

    return {
      content: incrementalContent,
      hash: generateHash(JSON.stringify(incrementalContent)),
      timestamp: Date.now(),
      type: 'incremental',
      changedFiles
    };
  }
}

/**
 * Prompt Optimizer - Reduces token usage
 */
class PromptOptimizer {
  constructor() {
    this.promptCache = new Map();
    this.templateCache = new Map();
  }

  /**
   * Optimize prompt for minimal token usage
   */
  optimizePrompt(userRequest, context, constraints) {
    const promptKey = this.generatePromptKey(userRequest, context, constraints);
    
    // Check cache
    if (this.promptCache.has(promptKey)) {
      console.log('📋 Using cached optimized prompt');
      return this.promptCache.get(promptKey);
    }

    // Generate optimized prompt
    const optimizedPrompt = this.generateOptimizedPrompt(userRequest, context, constraints);
    
    // Cache it
    this.promptCache.set(promptKey, optimizedPrompt);
    
    return optimizedPrompt;
  }

  /**
   * Generate prompt key for caching
   */
  generatePromptKey(userRequest, context, constraints) {
    const keyContent = `${userRequest}|${context.hash}|${constraints.hash}`;
    return generateHash(keyContent);
  }

  /**
   * Generate optimized prompt with minimal tokens
   */
  generateOptimizedPrompt(userRequest, context, constraints) {
    // Extract only essential context
    const essentialContext = this.extractEssentialContext(context);
    
    // Use concise template
    const template = this.getOptimizedTemplate();
    
    return template
      .replace('{{USER_REQUEST}}', userRequest)
      .replace('{{CONTEXT}}', essentialContext)
      .replace('{{CONSTRAINTS}}', constraints.essential);
  }

  /**
   * Extract only essential context to reduce tokens
   */
  extractEssentialContext(context) {
    if (context.type === 'incremental') {
      return context.content.map(file => 
        `File: ${file.file}\n${file.content.substring(0, 500)}...`
      ).join('\n\n');
    }

    // For full context, extract key sections
    const content = context.content;
    const keySections = [
      'package.json',
      'README.md',
      'server.js',
      'routes/',
      'services/',
      'lib/'
    ];

    const essentialParts = [];
    for (const section of keySections) {
      const regex = new RegExp(`<file[^>]*path="[^"]*${section}[^"]*"[^>]*>([\\s\\S]*?)</file>`, 'g');
      const matches = content.match(regex);
      if (matches) {
        essentialParts.push(matches[0].substring(0, 1000));
      }
    }

    return essentialParts.join('\n\n');
  }

  /**
   * Get optimized template
   */
  getOptimizedTemplate() {
    if (this.templateCache.has('optimized')) {
      return this.templateCache.get('optimized');
    }

    const template = `# Optimized Cursor AI Prompt

## Task
{{USER_REQUEST}}

## Essential Context
{{CONTEXT}}

## Constraints
{{CONSTRAINTS}}

## Instructions
- Implement the requested feature
- Follow existing patterns
- Add appropriate tests
- Ensure code quality

Generate the implementation now.`;

    this.templateCache.set('optimized', template);
    return template;
  }
}

/**
 * Response Cache Manager
 */
class ResponseCacheManager {
  constructor() {
    this.responseCache = new Map();
  }

  /**
   * Cache AI response
   */
  cacheResponse(promptHash, response, metadata = {}) {
    this.responseCache.set(promptHash, {
      response,
      metadata,
      timestamp: Date.now()
    });
  }

  /**
   * Get cached response
   */
  getCachedResponse(promptHash) {
    const cached = this.responseCache.get(promptHash);
    if (cached && Date.now() - cached.timestamp < 3600000) { // 1 hour
      return cached;
    }
    return null;
  }

  /**
   * Check if similar request was handled recently
   */
  findSimilarResponse(userRequest) {
    const requestHash = generateHash(userRequest.toLowerCase());
    
    for (const [key, value] of this.responseCache.entries()) {
      if (key.includes(requestHash.substring(0, 8))) {
        return value;
      }
    }
    return null;
  }
}

/**
 * File Change Detector
 */
class FileChangeDetector {
  constructor() {
    this.fileHashes = new Map();
    this.lastCheck = Date.now();
  }

  /**
   * Detect changed files since last check
   */
  async detectChanges() {
    const changedFiles = [];
    const now = Date.now();

    // Check key directories
    const keyDirs = ['backend', 'frontend', 'tests'];
    
    for (const dir of keyDirs) {
      const dirPath = path.join(PROJECT_ROOT, dir);
      try {
        const files = await this.getFilesRecursively(dirPath);
        
        for (const file of files) {
          const relativePath = path.relative(PROJECT_ROOT, file);
          const content = await fs.readFile(file, 'utf-8');
          const hash = generateHash(content);
          
          if (this.fileHashes.has(relativePath)) {
            if (this.fileHashes.get(relativePath) !== hash) {
              changedFiles.push(relativePath);
            }
          } else {
            changedFiles.push(relativePath);
          }
          
          this.fileHashes.set(relativePath, hash);
        }
      } catch (error) {
        // Directory doesn't exist, skip
      }
    }

    this.lastCheck = now;
    return changedFiles;
  }

  /**
   * Get files recursively
   */
  async getFilesRecursively(dir) {
    const files = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const subFiles = await this.getFilesRecursively(fullPath);
        files.push(...subFiles);
      } else if (entry.isFile() && this.isRelevantFile(entry.name)) {
        files.push(fullPath);
      }
    }
    
    return files;
  }

  /**
   * Check if file is relevant for context
   */
  isRelevantFile(filename) {
    const relevantExtensions = ['.js', '.ts', '.svelte', '.json', '.md'];
    const relevantNames = ['package.json', 'README.md', 'server.js'];
    
    return relevantExtensions.some(ext => filename.endsWith(ext)) ||
           relevantNames.includes(filename);
  }
}

/**
 * Main Efficiency Manager
 */
class EfficiencyManager {
  constructor() {
    this.contextManager = new SmartContextManager();
    this.promptOptimizer = new PromptOptimizer();
    this.responseCache = new ResponseCacheManager();
    this.changeDetector = new FileChangeDetector();
  }

  /**
   * Process request with maximum efficiency
   */
  async processRequest(userRequest, forceRefresh = false) {
    console.log('🚀 Processing request with efficiency optimizations...');

    // 1. Check for similar recent requests
    const similarResponse = this.responseCache.findSimilarResponse(userRequest);
    if (similarResponse && !forceRefresh) {
      console.log('📋 Found similar recent response, adapting...');
      return this.adaptSimilarResponse(similarResponse, userRequest);
    }

    // 2. Detect file changes
    const changedFiles = await this.changeDetector.detectChanges();
    console.log(`📊 Detected ${changedFiles.length} changed files`);

    // 3. Get appropriate context
    let context;
    if (changedFiles.length === 0 && !forceRefresh) {
      context = await this.contextManager.getProjectContext();
    } else {
      context = await this.contextManager.getIncrementalContext(changedFiles);
    }

    // 4. Load constraints
    const constraints = await this.loadConstraints();

    // 5. Optimize prompt
    const optimizedPrompt = this.promptOptimizer.optimizePrompt(userRequest, context, constraints);

    // 6. Cache the prompt
    const promptHash = generateHash(optimizedPrompt);
    this.responseCache.cacheResponse(promptHash, optimizedPrompt, {
      userRequest,
      contextType: context.type,
      changedFiles: changedFiles.length
    });

    return {
      prompt: optimizedPrompt,
      contextType: context.type,
      changedFiles: changedFiles.length,
      cached: false
    };
  }

  /**
   * Adapt similar response for new request
   */
  adaptSimilarResponse(similarResponse, newRequest) {
    // Simple adaptation - could be more sophisticated
    const adaptedPrompt = similarResponse.response.replace(
      /## Task\n.*?\n\n##/s,
      `## Task\n${newRequest}\n\n##`
    );

    return {
      prompt: adaptedPrompt,
      contextType: 'cached',
      changedFiles: 0,
      cached: true,
      adapted: true
    };
  }

  /**
   * Load project constraints
   */
  async loadConstraints() {
    try {
      const constraintsPath = path.join(ORCH_AI_STRATOR_ROOT, 'constraints', 'project-rules.md');
      const content = await fs.readFile(constraintsPath, 'utf-8');
      
      return {
        content,
        hash: generateHash(content),
        essential: content.substring(0, 1000) // First 1000 chars
      };
    } catch (error) {
      return {
        content: '',
        hash: 'default',
        essential: 'Follow existing patterns and best practices.'
      };
    }
  }

  /**
   * Get efficiency metrics
   */
  getEfficiencyMetrics() {
    return {
      contextCacheSize: this.contextManager.contextCache.size,
      promptCacheSize: this.promptOptimizer.promptCache.size,
      responseCacheSize: this.responseCache.responseCache.size,
      fileHashesSize: this.changeDetector.fileHashes.size
    };
  }

  /**
   * Clear caches
   */
  clearCaches() {
    this.contextManager.contextCache.clear();
    this.promptOptimizer.promptCache.clear();
    this.responseCache.responseCache.clear();
    this.changeDetector.fileHashes.clear();
    console.log('🧹 Caches cleared');
  }
}

// Export the efficiency manager
export { EfficiencyManager };

// Initialize cache if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeCache().then(() => {
    console.log('✅ Efficiency optimizer initialized');
  }).catch(console.error);
}
