import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { 
  getTemplate, 
  getTemplateFiles, 
  getTemplateVariables, 
  processTemplateContent,
  validateTemplate 
} from './templates.js';
import { validateProjectName, validatePath } from './utils.js';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a new project from template
async function createProject(options) {
  try {
    console.log(chalk.blue('🔍 Loading template...'));
    
    // Get and validate template
    const template = await getTemplate(options.template);
    validateTemplate(template);
    
    console.log(chalk.green(`✅ Template loaded: ${template.name}`));
    
    // Prepare project path
    const projectPath = path.resolve(options.path, options.name);
    
    // Check if project directory already exists
    if (await fs.pathExists(projectPath)) {
      throw new Error(`Project directory '${options.name}' already exists at '${options.path}'`);
    }
    
    console.log(chalk.blue('📁 Creating project directory...'));
    await fs.ensureDir(projectPath);
    
    // Get template variables
    const variables = getTemplateVariables(template, options);
    
    console.log(chalk.blue('📄 Processing template files...'));
    
    // Get all template files
    const templateFiles = await getTemplateFiles(options.template);
    
    // Process and copy files
    let processedFiles = 0;
    for (const file of templateFiles) {
      await processTemplateFile(file, projectPath, variables);
      processedFiles++;
      
      if (templateFiles.length >= 20) {
        const percentage = ((processedFiles / templateFiles.length) * 100).toFixed(2);
        console.log(chalk.gray(`  Processed ${processedFiles} files (${percentage}%)...`));
      }
    }
    
    console.log(chalk.green(`✅ Processed ${processedFiles} files`));
    
    // Initialize git repository BEFORE post-processing (for husky compatibility)
    if (options.git !== false) {
      console.log(chalk.blue('🔧 Initializing git repository...'));
      await initializeGitRepository(projectPath);
    }
    
    // Post-processing steps
    console.log(chalk.blue('🔧 Running post-processing...'));
    await postProcessProject(projectPath, template, variables);
    
    console.log(chalk.green('✅ Project creation completed!'));
    
  } catch (error) {
    console.error(chalk.red('❌ Error creating project:'), error.message);
    throw error;
  }
}

// Process a single template file
async function processTemplateFile(file, projectPath, variables) {
  try {
    const targetPath = path.join(projectPath, file.relative);
    
    // Remove .template extension if present
    const finalTargetPath = file.isTemplate 
      ? targetPath.replace(/\.template$/, '')
      : targetPath;
    
    // Ensure target directory exists
    await fs.ensureDir(path.dirname(finalTargetPath));
    
    // Read source file
    const content = await fs.readFile(file.source, 'utf8');
    
    // Process template content
    const processedContent = processTemplateContent(content, variables);
    
    // Write processed content to target file
    await fs.writeFile(finalTargetPath, processedContent);
    
    // Make executable if it's a script file
    if (isExecutableFile(finalTargetPath)) {
      await fs.chmod(finalTargetPath, 0o755);
    }
    
  } catch (error) {
    console.error(chalk.red(`❌ Error processing file ${file.relative}:`), error.message);
    throw error;
  }
}

// Check if file should be executable
function isExecutableFile(filePath) {
  const executableExtensions = ['.sh', '.js', '.ts', '.py', '.rb', '.pl'];
  const executableNames = ['Dockerfile', 'docker-compose.yml', 'Makefile'];
  
  const ext = path.extname(filePath);
  const name = path.basename(filePath);
  
  return executableExtensions.includes(ext) || executableNames.includes(name);
}

// Post-process the created project
async function postProcessProject(projectPath, template, variables) {
  try {
    // Run template-specific post-processing
    if (template.postProcess) {
      console.log(chalk.blue('🔧 Running template-specific post-processing...'));
      await template.postProcess(projectPath, variables);
    }
    
    // Install dependencies if package.json exists
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      console.log(chalk.blue('📦 Installing dependencies...'));
      await installDependencies(projectPath);
    }
    
    // Initialize git repository
    await initializeGitRepository(projectPath);
    
  } catch (error) {
    console.error(chalk.red('❌ Error in post-processing:'), error.message);
    throw error;
  }
}

// Install project dependencies
async function installDependencies(projectPath) {
  try {
    
    // Check if npm is available
    try {
      execSync('npm --version', { stdio: 'ignore' });
    } catch (error) {
      console.log(chalk.yellow('⚠️  npm not found, skipping dependency installation'));
      return;
    }
    
    // Install dependencies
    execSync('npm install', { 
      cwd: projectPath, 
      stdio: 'pipe',
      timeout: 300000 // 5 minutes timeout
    });
    
    console.log(chalk.green('✅ Dependencies installed successfully'));
    
  } catch (error) {
    console.warn(chalk.yellow('⚠️  Failed to install dependencies:'), error.message);
    console.log(chalk.yellow('  You can run "npm install" manually in the project directory'));
  }
}

// Initialize git repository
async function initializeGitRepository(projectPath) {
  try {
    
    // Check if git is available
    try {
      execSync('git --version', { stdio: 'ignore' });
    } catch (error) {
      console.log(chalk.yellow('⚠️  git not found, skipping repository initialization'));
      return;
    }
    
    // Initialize git repository
    execSync('git init', { cwd: projectPath, stdio: 'pipe' });
    
    // Create initial commit if there are files
    const files = await fs.readdir(projectPath);
    if (files.length > 0) {
      execSync('git add .', { cwd: projectPath, stdio: 'pipe' });
      execSync('git commit -m "Initial commit from boilerplate template"', { 
        cwd: projectPath, 
        stdio: 'pipe' 
      });
    }
    
    console.log(chalk.green('✅ Git repository initialized'));
    
  } catch (error) {
    console.warn(chalk.yellow('⚠️  Failed to initialize git repository:'), error.message);
  }
}

// Create a new template
async function createTemplate(templateId, templateConfig) {
  try {
    const templatePath = path.join(__dirname, '../templates', templateId);
    
    // Check if template already exists
    if (await fs.pathExists(templatePath)) {
      throw new Error(`Template '${templateId}' already exists`);
    }
    
    // Create template directory
    await fs.ensureDir(templatePath);
    
    // Create template configuration
    const configPath = path.join(__dirname, '../config/templates.json');
    const config = await fs.readJson(configPath);
    
    config[templateId] = {
      name: templateConfig.name,
      description: templateConfig.description,
      category: templateConfig.category,
      tags: templateConfig.tags || [],
      options: templateConfig.options || {},
      features: templateConfig.features || []
    };
    
    await fs.writeJson(configPath, config, { spaces: 2 });
    
    console.log(chalk.green(`✅ Template '${templateId}' created successfully`));
    console.log(chalk.cyan(`📁 Template directory: ${templatePath}`));
    
    return templatePath;
    
  } catch (error) {
    console.error(chalk.red('❌ Error creating template:'), error.message);
    throw error;
  }
}

// Validate project configuration
async function validateProjectConfig(options) {
  const errors = [];
  
  // Validate required fields
  if (!options.template) {
    errors.push('Template is required');
  }
  
  if (!options.name) {
    errors.push('Project name is required');
  } else if (!validateProjectName(options.name)) {
    errors.push('Invalid project name. Use only letters, numbers, hyphens, and underscores');
  }
  
  if (!options.path) {
    errors.push('Project path is required');
  } else if (!validatePath(options.path)) {
    errors.push('Invalid project path');
  }
  
  // Validate template exists
  if (options.template) {
    try {
      await getTemplate(options.template);
    } catch (error) {
      errors.push(`Template '${options.template}' not found`);
    }
  }
  
  if (errors.length > 0) {
    throw new Error(`Validation errors:\n${errors.map(e => `  - ${e}`).join('\n')}`);
  }
  
  return true;
}

export {
  createProject,
  createTemplate,
  validateProjectConfig
}; 