import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load template configuration
async function loadTemplateConfig() {
  try {
    const configPath = path.join(__dirname, '../config/templates.json');
    const config = await fs.readJson(configPath);
    return config;
  } catch (error) {
    console.error(chalk.red('❌ Error loading template configuration:'), error.message);
    throw new Error('Failed to load template configuration');
  }
}

// Get all available templates
async function getTemplates() {
  try {
    const config = await loadTemplateConfig();
    const templates = [];

    for (const [id, template] of Object.entries(config)) {
      const templatePath = path.join(__dirname, '../templates', id);
      
      // Check if template directory exists
      if (await fs.pathExists(templatePath)) {
        templates.push({
          id,
          path: templatePath,
          ...template
        });
      } else {
        // TODO: Add more templates
        // console.warn(chalk.yellow(`⚠️  Template directory not found: ${id}`));
      }
    }

    return templates;
  } catch (error) {
    console.error(chalk.red('❌ Error getting templates:'), error.message);
    throw error;
  }
}

// Get a specific template
async function getTemplate(templateId) {
  try {
    const templates = await getTemplates();
    const template = templates.find(t => t.id === templateId);
    
    if (!template) {
      throw new Error(`Template '${templateId}' not found`);
    }

    return template;
  } catch (error) {
    console.error(chalk.red('❌ Error getting template:'), error.message);
    throw error;
  }
}

// Validate template
function validateTemplate(template) {
  const requiredFields = ['name', 'description', 'category'];
  const missingFields = requiredFields.filter(field => !template[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Template missing required fields: ${missingFields.join(', ')}`);
  }

  const validCategories = ['frontend', 'backend', 'fullstack', 'microservice', 'library'];
  if (!validCategories.includes(template.category)) {
    throw new Error(`Invalid category: ${template.category}. Must be one of: ${validCategories.join(', ')}`);
  }

  return true;
}

// Get template files
async function getTemplateFiles(templateId) {
  try {
    const template = await getTemplate(templateId);
    const templatePath = template.path;
    
    const files = [];
    
    async function scanDirectory(dirPath, relativePath = '') {
      const items = await fs.readdir(dirPath);
      
      for (const item of items) {
        const fullPath = path.join(dirPath, item);
        const relativeItemPath = path.join(relativePath, item);
        const stat = await fs.stat(fullPath);
        
        if (stat.isDirectory()) {
          await scanDirectory(fullPath, relativeItemPath);
        } else {
          files.push({
            source: fullPath,
            relative: relativeItemPath,
            isTemplate: item.endsWith('.template')
          });
        }
      }
    }
    
    await scanDirectory(templatePath);
    return files;
  } catch (error) {
    console.error(chalk.red('❌ Error getting template files:'), error.message);
    throw error;
  }
}

// Get template variables
function getTemplateVariables(template, options = {}) {
  const variables = {
    // Project information
    projectName: options.name || 'my-project',
    packageName: (options.name || 'my-project').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    description: options.description || 'A new project created with Boilerplate Project Creator',
    
    // Author information
    authorName: options.authorName || 'Developer',
    authorEmail: options.authorEmail || 'developer@example.com',
    
    // Current date
    currentYear: new Date().getFullYear(),
    currentDate: new Date().toISOString().split('T')[0],
    
    // Template information
    templateName: template.name,
    templateCategory: template.category,
    
    // Feature flags
    hasDocker: options.docker || false,
    hasSonarQube: options.sonarqube || false,
    hasAuth: options.auth || false,
    
    // Generated values
    projectId: generateProjectId(),
    apiKey: generateApiKey(),
    jwtSecret: generateJwtSecret()
  };

  return variables;
}

// Generate a unique project ID
function generateProjectId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Generate a random API key
function generateApiKey() {
  return 'sk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Generate a JWT secret
function generateJwtSecret() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Process template content with variable substitution
function processTemplateContent(content, variables) {
  let processedContent = content;
  
  // Replace variables in the format {{variableName}}
  for (const [key, value] of Object.entries(variables)) {
    const placeholder = new RegExp(`{{${key}}}`, 'g');
    processedContent = processedContent.replace(placeholder, value);
  }
  
  // Handle conditional blocks
  processedContent = processConditionalBlocks(processedContent, variables);
  
  return processedContent;
}

// Process conditional blocks in templates
function processConditionalBlocks(content, variables) {
  // Handle {{#if variable}}...{{/if}} blocks
  const ifBlockRegex = /{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g;
  
  content = content.replace(ifBlockRegex, (match, condition, blockContent) => {
    if (variables[condition]) {
      return processTemplateContent(blockContent, variables);
    }
    return '';
  });
  
  // Handle {{#unless variable}}...{{/unless}} blocks
  const unlessBlockRegex = /{{#unless\s+(\w+)}}([\s\S]*?){{\/unless}}/g;
  
  content = content.replace(unlessBlockRegex, (match, condition, blockContent) => {
    if (!variables[condition]) {
      return processTemplateContent(blockContent, variables);
    }
    return '';
  });
  
  return content;
}

// Get template documentation
async function getTemplateDocumentation(templateId) {
  try {
    const docPath = path.join(__dirname, '../docs/templates', `${templateId}.md`);
    
    if (await fs.pathExists(docPath)) {
      return await fs.readFile(docPath, 'utf8');
    }
    
    return null;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not load documentation for template ${templateId}:`, error.message));
    return null;
  }
}

export {
  getTemplates,
  getTemplate,
  validateTemplate,
  getTemplateFiles,
  getTemplateVariables,
  processTemplateContent,
  getTemplateDocumentation
}; 