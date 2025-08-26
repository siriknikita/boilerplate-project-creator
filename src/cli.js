#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { createProject } from './generator.js';
import { getTemplates, validateTemplate } from './templates.js';
import { validateProjectName, validatePath } from './utils.js';

const program = new Command();

// Set up the CLI
program
  .name('boilerplate-project-creator')
  .description('A powerful CLI tool for rapidly generating new projects with pre-configured setups')
  .version('1.0.0');

// Create command
program
  .command('create')
  .description('Create a new project from a template')
  .option('-t, --template <template>', 'Template name to use')
  .option('-n, --name <name>', 'Project name')
  .option('-p, --path <path>', 'Output directory path')
  .option('-y, --yes', 'Skip prompts and use defaults')
  .option('--docker', 'Include Docker setup')
  .option('--sonarqube', 'Include SonarQube configuration')
  .option('--auth', 'Include authentication setup')
  .action(async (options) => {
    try {
      console.log(chalk.blue.bold('🚀 Boilerplate Project Creator\n'));

      let answers = { ...options };

      // If not using --yes flag, collect missing information interactively
      if (!options.yes) {
        answers = await collectProjectInfo(options);
      }

      // Validate inputs
      if (!validateProjectName(answers.name)) {
        console.error(chalk.red('❌ Invalid project name. Use only letters, numbers, hyphens, and underscores.'));
        process.exit(1);
      }

      if (!validatePath(answers.path)) {
        console.error(chalk.red('❌ Invalid path. Please provide a valid directory path.'));
        process.exit(1);
      }

      // Create the project
      await createProject(answers);
      
      console.log(chalk.green.bold('\n✅ Project created successfully!'));
      console.log(chalk.cyan(`📁 Location: ${answers.path}/${answers.name}`));
      console.log(chalk.yellow('\nNext steps:'));
      console.log(chalk.white(`  cd ${answers.name}`));
      console.log(chalk.white('  npm install'));
      console.log(chalk.white('  npm run dev'));
      
    } catch (error) {
      console.error(chalk.red('❌ Error creating project:'), error.message);
      process.exit(1);
    }
  });

// List command
program
  .command('list')
  .description('List all available templates')
  .action(async () => {
    try {
      const templates = await getTemplates();
      
      console.log(chalk.blue.bold('📋 Available Templates:\n'));
      
      const categories = {};
      templates.forEach(template => {
        if (!categories[template.category]) {
          categories[template.category] = [];
        }
        categories[template.category].push(template);
      });

      Object.entries(categories).forEach(([category, templateList]) => {
        console.log(chalk.yellow.bold(`${category.charAt(0).toUpperCase() + category.slice(1)}:`));
        templateList.forEach(template => {
          console.log(chalk.white(`  ${chalk.cyan(template.id)} - ${template.name}`));
          console.log(chalk.gray(`    ${template.description}`));
          if (template.tags && template.tags.length > 0) {
            console.log(chalk.gray(`    Tags: ${template.tags.join(', ')}`));
          }
          console.log('');
        });
      });
      
    } catch (error) {
      console.error(chalk.red('❌ Error listing templates:'), error.message);
      process.exit(1);
    }
  });

// Info command
program
  .command('info')
  .description('Show detailed information about a template')
  .argument('<template>', 'Template name')
  .action(async (templateName) => {
    try {
      const templates = await getTemplates();
      const template = templates.find(t => t.id === templateName);
      
      if (!template) {
        console.error(chalk.red(`❌ Template '${templateName}' not found.`));
        console.log(chalk.yellow('Use "bpc list" to see available templates.'));
        process.exit(1);
      }

      console.log(chalk.blue.bold(`📋 Template: ${template.name}\n`));
      console.log(chalk.white(`Description: ${template.description}`));
      console.log(chalk.white(`Category: ${template.category}`));
      if (template.tags && template.tags.length > 0) {
        console.log(chalk.white(`Tags: ${template.tags.join(', ')}`));
      }
      console.log(chalk.white(`Docker: ${template.options?.docker ? '✅' : '❌'}`));
      console.log(chalk.white(`SonarQube: ${template.options?.sonarqube ? '✅' : '❌'}`));
      console.log(chalk.white(`Authentication: ${template.options?.auth ? '✅' : '❌'}`));
      
      if (template.features) {
        console.log(chalk.yellow('\nFeatures:'));
        template.features.forEach(feature => {
          console.log(chalk.white(`  • ${feature}`));
        });
      }
      
    } catch (error) {
      console.error(chalk.red('❌ Error getting template info:'), error.message);
      process.exit(1);
    }
  });

// Interactive prompt function
async function collectProjectInfo(options) {
  const templates = await getTemplates();
  const questions = [];

  // Template selection
  if (!options.template) {
    questions.push({
      type: 'list',
      name: 'template',
      message: 'Choose a template:',
      choices: templates.map(t => ({
        name: `${t.name} - ${t.description}`,
        value: t.id
      }))
    });
  }

  // Project name
  if (!options.name) {
    questions.push({
      type: 'input',
      name: 'name',
      message: 'What is your project name?',
      default: 'my-project',
      validate: (input) => {
        if (!validateProjectName(input)) {
          return 'Project name can only contain letters, numbers, hyphens, and underscores';
        }
        return true;
      }
    });
  }

  // Project path
  if (!options.path) {
    questions.push({
      type: 'input',
      name: 'path',
      message: 'Where should the project be created?',
      default: '.',
      validate: (input) => {
        if (!validatePath(input)) {
          return 'Please provide a valid directory path';
        }
        return true;
      }
    });
  }

  // Additional options
  if (!options.docker && !options.sonarqube && !options.auth) {
    questions.push({
      type: 'checkbox',
      name: 'features',
      message: 'Select additional features:',
      choices: [
        { name: 'Docker setup', value: 'docker' },
        { name: 'SonarQube configuration', value: 'sonarqube' },
        { name: 'Authentication setup', value: 'auth' }
      ]
    });
  }

  // Author information
  questions.push({
    type: 'input',
    name: 'authorName',
    message: 'What is your name?',
    default: process.env.USER || 'Developer'
  });

  questions.push({
    type: 'input',
    name: 'authorEmail',
    message: 'What is your email?',
    default: process.env.EMAIL || 'developer@example.com'
  });

  questions.push({
    type: 'input',
    name: 'description',
    message: 'Brief description of your project:',
    default: 'A new project created with Boilerplate Project Creator'
  });

  const answers = await inquirer.prompt(questions);

  // Merge with existing options
  const result = { ...options, ...answers };
  
  // Handle features checkbox
  if (answers.features) {
    result.docker = answers.features.includes('docker');
    result.sonarqube = answers.features.includes('sonarqube');
    result.auth = answers.features.includes('auth');
  }

  return result;
}

// Parse command line arguments
program.parse(); 