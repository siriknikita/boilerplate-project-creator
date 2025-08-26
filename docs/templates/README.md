# Adding New Templates

This guide explains how to add new templates to the Boilerplate Project Creator.

## Overview

Templates are the core of the boilerplate project creator. Each template defines a complete project structure with all necessary files, configurations, and dependencies.

## Template Structure

A template consists of:

1. **Template Directory** - Contains all template files
2. **Configuration** - Metadata in `config/templates.json`
3. **Documentation** - Optional documentation in `docs/templates/`

## Step-by-Step Guide

### 1. Create Template Directory

Create a new directory in the `templates/` folder:

```bash
mkdir templates/my-new-template
```

### 2. Add Template Files

Place your template files in the directory. Use `.template` extension for files that need variable substitution:

```
templates/my-new-template/
├── package.json.template
├── README.md.template
├── src/
│   ├── App.tsx.template
│   └── main.tsx.template
├── public/
│   └── index.html.template
├── Dockerfile.template
├── docker-compose.yml.template
├── .env.example.template
└── sonar-project.properties.template
```

### 3. Add Template Configuration

Add your template to `config/templates.json`:

```json
{
  "my-new-template": {
    "name": "My New Template",
    "description": "Description of the template",
    "category": "frontend",
    "tags": ["react", "typescript"],
    "options": {
      "docker": true,
      "sonarqube": false,
      "auth": true
    },
    "features": [
      "Feature 1",
      "Feature 2",
      "Feature 3"
    ]
  }
}
```

### 4. Template Variables

Use these variables in your template files:

#### Project Information
- `{{projectName}}` - Project name (e.g., "my-app")
- `{{packageName}}` - NPM package name (e.g., "my-app")
- `{{description}}` - Project description
- `{{projectId}}` - Unique project ID

#### Author Information
- `{{authorName}}` - Author name
- `{{authorEmail}}` - Author email

#### Generated Values
- `{{apiKey}}` - Generated API key
- `{{jwtSecret}}` - Generated JWT secret
- `{{currentYear}}` - Current year
- `{{currentDate}}` - Current date

#### Template Information
- `{{templateName}}` - Template display name
- `{{templateCategory}}` - Template category

#### Feature Flags
- `{{hasDocker}}` - Boolean for Docker support
- `{{hasSonarQube}}` - Boolean for SonarQube support
- `{{hasAuth}}` - Boolean for authentication support

### 5. Conditional Blocks

Use conditional blocks for optional features:

```handlebars
{{#if hasDocker}}
# Docker Configuration
FROM node:18-alpine
{{/if}}

{{#unless hasAuth}}
# No authentication required
{{/unless}}
```

### 6. Template Categories

Available categories:
- `frontend` - Frontend applications
- `backend` - Backend services
- `fullstack` - Full-stack applications
- `microservice` - Microservices
- `library` - Libraries and packages

### 7. Template Options

Configure what features your template supports:

```json
{
  "options": {
    "docker": true,        // Include Docker setup
    "sonarqube": true,     // Include SonarQube config
    "auth": false          // Include authentication
  }
}
```

## Example Template

Here's a complete example of a React template:

### Directory Structure
```
templates/react-app/
├── package.json.template
├── README.md.template
├── src/
│   ├── App.tsx.template
│   ├── index.tsx.template
│   └── styles.css.template
├── public/
│   └── index.html.template
├── tsconfig.json.template
├── .eslintrc.js.template
├── .prettierrc.template
├── Dockerfile.template
└── docker-compose.yml.template
```

### Configuration
```json
{
  "react-app": {
    "name": "React Application",
    "description": "Modern React application with TypeScript",
    "category": "frontend",
    "tags": ["react", "typescript", "vite"],
    "options": {
      "docker": true,
      "sonarqube": true,
      "auth": false
    },
    "features": [
      "React 18 with TypeScript",
      "Vite for fast development",
      "ESLint and Prettier",
      "Testing with Vitest",
      "Docker support",
      "SonarQube integration"
    ]
  }
}
```

### Template Files

#### package.json.template
```json
{
  "name": "{{packageName}}",
  "version": "0.1.0",
  "description": "{{description}}",
  "author": "{{authorName}} <{{authorEmail}}>",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^4.0.0"
  }
}
```

#### README.md.template
```markdown
# {{projectName}}

{{description}}

## Features

- React 18 with TypeScript
- Vite for fast development
- ESLint and Prettier
- Testing with Vitest

{{#if hasDocker}}
## Docker

```bash
docker build -t {{packageName}} .
docker run -p 3000:3000 {{packageName}}
```
{{/if}}

## Getting Started

1. Install dependencies: `npm install`
2. Start development: `npm run dev`
3. Build for production: `npm run build`
```

## Best Practices

### 1. File Organization
- Keep related files together
- Use clear, descriptive names
- Follow the target framework's conventions

### 2. Variable Usage
- Use descriptive variable names
- Provide sensible defaults
- Document custom variables

### 3. Conditional Features
- Use conditional blocks for optional features
- Keep core functionality always included
- Make advanced features optional

### 4. Documentation
- Include comprehensive README
- Document setup steps
- Provide usage examples

### 5. Testing
- Test your template thoroughly
- Verify all variables are substituted
- Check that conditional blocks work

## Testing Your Template

1. **Add the template** following the steps above
2. **Test the CLI commands**:
   ```bash
   node index.js list
   node index.js info my-new-template
   node index.js create --template my-new-template --name test --path ./test --yes
   ```
3. **Verify the generated project**:
   - Check variable substitution
   - Verify file structure
   - Test build process
   - Run the application

## Common Issues

### Variable Not Substituted
- Check variable name spelling
- Ensure variable is defined in `getTemplateVariables()`
- Verify template file has `.template` extension

### Conditional Block Not Working
- Check condition variable name
- Ensure variable is boolean
- Verify syntax: `{{#if variable}}...{{/if}}`

### Template Not Found
- Check template ID in `config/templates.json`
- Verify template directory exists
- Ensure configuration is valid JSON

## Contributing

When adding new templates:

1. Follow the existing patterns
2. Test thoroughly
3. Update documentation
4. Add to the template list in README.md

## Support

If you encounter issues:

1. Check the template configuration
2. Verify file structure
3. Test with a simple template first
4. Review existing templates for examples 