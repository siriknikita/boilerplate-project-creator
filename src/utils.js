import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate project name
function validateProjectName(name) {
  if (!name || typeof name !== 'string') {
    return false;
  }
  
  // Check length
  if (name.length < 1 || name.length > 50) {
    return false;
  }
  
  // Check for valid characters (letters, numbers, hyphens, underscores)
  const validNameRegex = /^[a-zA-Z0-9_-]+$/;
  if (!validNameRegex.test(name)) {
    return false;
  }
  
  // Check for reserved names
  const reservedNames = [
    'node_modules', 'package', 'package.json', 'package-lock.json',
    'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', '.git', '.gitignore',
    'README.md', 'LICENSE', 'Dockerfile', 'docker-compose.yml',
    'tsconfig.json', 'jsconfig.json', '.env', '.env.example'
  ];
  
  if (reservedNames.includes(name.toLowerCase())) {
    return false;
  }
  
  return true;
}

// Validate path
function validatePath(pathString) {
  if (!pathString || typeof pathString !== 'string') {
    return false;
  }
  
  try {
    // Check if path is absolute or relative
    const resolvedPath = path.resolve(pathString);
    
    // Check if parent directory exists
    const parentDir = path.dirname(resolvedPath);
    return fs.pathExistsSync(parentDir);
  } catch (error) {
    return false;
  }
}

// Sanitize package name
function sanitizePackageName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// Generate a random string
function generateRandomString(length = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Generate a secure random string
function generateSecureRandomString(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Get directory size
async function getDirectorySize(dirPath) {
  try {
    let totalSize = 0;
    
    const items = await fs.readdir(dirPath);
    
    for (const item of items) {
      const itemPath = path.join(dirPath, item);
      const stat = await fs.stat(itemPath);
      
      if (stat.isDirectory()) {
        totalSize += await getDirectorySize(itemPath);
      } else {
        totalSize += stat.size;
      }
    }
    
    return totalSize;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not calculate directory size for ${dirPath}:`, error.message));
    return 0;
  }
}

// Copy directory with progress
async function copyDirectoryWithProgress(src, dest, onProgress) {
  try {
    const items = await fs.readdir(src);
    let copiedItems = 0;
    
    for (const item of items) {
      const srcPath = path.join(src, item);
      const destPath = path.join(dest, item);
      const stat = await fs.stat(srcPath);
      
      if (stat.isDirectory()) {
        await fs.ensureDir(destPath);
        await copyDirectoryWithProgress(srcPath, destPath, onProgress);
      } else {
        await fs.copy(srcPath, destPath);
        copiedItems++;
        
        if (onProgress) {
          onProgress(copiedItems, items.length, item);
        }
      }
    }
  } catch (error) {
    console.error(chalk.red(`❌ Error copying directory from ${src} to ${dest}:`), error.message);
    throw error;
  }
}

// Check if directory is empty
async function isDirectoryEmpty(dirPath) {
  try {
    const items = await fs.readdir(dirPath);
    return items.length === 0;
  } catch (error) {
    return true; // If we can't read the directory, consider it empty
  }
}

// Create a backup of a file
async function createBackup(filePath) {
  try {
    const backupPath = `${filePath}.backup.${Date.now()}`;
    await fs.copy(filePath, backupPath);
    return backupPath;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not create backup of ${filePath}:`, error.message));
    return null;
  }
}

// Restore from backup
async function restoreFromBackup(backupPath, originalPath) {
  try {
    await fs.copy(backupPath, originalPath);
    await fs.remove(backupPath);
    return true;
  } catch (error) {
    console.error(chalk.red(`❌ Error restoring from backup ${backupPath}:`), error.message);
    return false;
  }
}

// Find all backup files
async function findBackupFiles(dirPath) {
  try {
    const backupFiles = [];
    
    async function scanDirectory(currentPath) {
      const items = await fs.readdir(currentPath);
      
      for (const item of items) {
        const itemPath = path.join(currentPath, item);
        const stat = await fs.stat(itemPath);
        
        if (stat.isDirectory()) {
          await scanDirectory(itemPath);
        } else if (item.includes('.backup.')) {
          backupFiles.push(itemPath);
        }
      }
    }
    
    await scanDirectory(dirPath);
    return backupFiles;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not scan for backup files in ${dirPath}:`, error.message));
    return [];
  }
}

// Clean up backup files
async function cleanupBackupFiles(dirPath, maxAge = 24 * 60 * 60 * 1000) { // 24 hours default
  try {
    const backupFiles = await findBackupFiles(dirPath);
    const now = Date.now();
    let cleanedCount = 0;
    
    for (const backupFile of backupFiles) {
      const stat = await fs.stat(backupFile);
      const age = now - stat.mtime.getTime();
      
      if (age > maxAge) {
        await fs.remove(backupFile);
        cleanedCount++;
      }
    }
    
    if (cleanedCount > 0) {
      console.log(chalk.gray(`🧹 Cleaned up ${cleanedCount} old backup files`));
    }
    
    return cleanedCount;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not clean up backup files in ${dirPath}:`, error.message));
    return 0;
  }
}

// Validate email format
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate URL format
function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
}

// Capitalize first letter
function capitalizeFirst(str) {
  if (!str || typeof str !== 'string') return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Convert to kebab case
function toKebabCase(str) {
  if (!str || typeof str !== 'string') return str;
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

// Convert to camel case
function toCamelCase(str) {
  if (!str || typeof str !== 'string') return str;
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
    .replace(/^(.)/, c => c.toLowerCase());
}

// Convert to Pascal case
function toPascalCase(str) {
  if (!str || typeof str !== 'string') return str;
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
    .replace(/^(.)/, c => c.toUpperCase());
}

// Sleep function
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry function with exponential backoff
async function retry(fn, maxRetries = 3, baseDelay = 1000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.log(chalk.yellow(`⚠️  Attempt ${attempt} failed, retrying in ${delay}ms...`));
      await sleep(delay);
    }
  }
}

export {
  validateProjectName,
  validatePath,
  sanitizePackageName,
  generateRandomString,
  generateSecureRandomString,
  formatFileSize,
  getDirectorySize,
  copyDirectoryWithProgress,
  isDirectoryEmpty,
  createBackup,
  restoreFromBackup,
  findBackupFiles,
  cleanupBackupFiles,
  validateEmail,
  validateUrl,
  capitalizeFirst,
  toKebabCase,
  toCamelCase,
  toPascalCase,
  sleep,
  retry
}; 