# Boilerplate Project Creator

A powerful CLI tool for rapidly generating new projects with pre-configured setups, eliminating the tedious process of setting up authentication, error handling, documentation, and other essential project infrastructure.

## 🎯 Vision

When it comes to quick development setup and creating new projects, it can be quite tedious to re-implement authentication processes, error handling, basic AI instructions in documentation, and other important infrastructure components. This boilerplate project creator solves that problem by providing pre-defined configurations that automatically set up everything you need for a new project.

This tool ensures you can quickly spin up new projects with:

- **Docker container setup** (single container or Docker Compose)
- **Pre-configured SonarQube and SonarScanner** with beautiful reports
- **Comprehensive documentation** with AI instructions
- **Authentication systems** ready to use
- **Error handling** patterns
- **Modern tech stacks** (React + TanStack + Next.js, React Query, TanStack Router, etc.)

## ✨ Features

- **Template-based generation** with string substitution
- **Multiple project types** support (React, Next.js, Node.js, etc.)
- **Docker integration** (single container and Docker Compose)
- **Code quality tools** (SonarQube, ESLint, Prettier)
- **Authentication boilerplate** (JWT, OAuth, etc.)
- **Error handling patterns** with proper logging
- **Documentation templates** with AI instructions
- **Easy template addition** system
- **Interactive CLI** with prompts and validation

## 🚀 Quick Start

```bash
# Install globally
npm install -g boilerplate-project-creator

# Create a new project
boilerplate-project-creator create

# Or use the short alias
bpc create
```

## 📋 Available Templates

### React + TanStack Stack

- **react-tanstack-next**: Full-stack React application with Next.js, TanStack Query, and TanStack Router
- **react-tanstack-vite**: React application with Vite, TanStack Query, and TanStack Router

### Node.js Backend

- **node-express**: Express.js server with authentication, error handling, and documentation
- **node-fastify**: Fastify server with TypeScript and comprehensive setup

### Full-Stack Applications

- **fullstack-next**: Complete Next.js application with API routes and database setup
- **fullstack-remix**: Remix application with modern tooling

### Microservices

- **microservice-docker**: Docker-based microservice with health checks and monitoring
- **microservice-k8s**: Kubernetes-ready microservice template

## 🛠️ Usage

### Interactive Mode

```bash
bpc create
```

This will start an interactive session where you can:

1. Choose a template
2. Enter project details
3. Configure options
4. Generate the project

### Direct Mode

```bash
bpc create --template react-tanstack-next --name my-app --path ./projects
```

### Available Options

- `--template, -t`: Template name
- `--name, -n`: Project name
- `--path, -p`: Output directory
- `--yes, -y`: Skip prompts and use defaults
- `--docker`: Include Docker setup
- `--sonarqube`: Include SonarQube configuration

## 📁 Project Structure

```
boilerplate-project-creator/
├── templates/                 # Template definitions
│   ├── react-tanstack-next/
│   ├── node-express/
│   └── ...
├── src/
│   ├── cli.js                # CLI entry point
│   ├── generator.js          # Project generation logic
│   ├── templates.js          # Template management
│   └── utils.js              # Utility functions
├── config/
│   └── templates.json        # Template configuration
└── docs/
    └── templates/            # Template documentation
```

## 🔧 Adding New Templates

### 1. Create Template Directory

```bash
mkdir templates/my-new-template
```

### 2. Add Template Files

Place your template files in the directory. Use placeholders for dynamic content:

- `{{projectName}}` - Project name
- `{{authorName}}` - Author name
- `{{description}}` - Project description
- `{{packageName}}` - NPM package name

### 3. Create Template Configuration

Add to `config/templates.json`:

```json
{
  "my-new-template": {
    "name": "My New Template",
    "description": "Description of the template",
    "category": "frontend",
    "tags": ["react", "typescript"],
    "options": {
      "docker": true,
      "sonarqube": false
    }
  }
}
```

### 4. Template Structure Example

```
templates/my-new-template/
├── package.json.template
├── src/
│   ├── App.tsx.template
│   └── main.tsx.template
├── public/
│   └── index.html.template
├── Dockerfile.template
├── docker-compose.yml.template
├── .env.example.template
├── README.md.template
└── sonar-project.properties.template
```

## 🐳 Docker Integration

Templates can include Docker configurations:

- **Single container**: Basic Dockerfile with multi-stage builds
- **Docker Compose**: Multi-service setup with databases, caching, etc.
- **Development environment**: Hot reload and debugging setup
- **Production ready**: Optimized builds and security configurations

## 📊 Code Quality

### SonarQube Integration

- Pre-configured `sonar-project.properties`
- Quality gate configurations
- Coverage reporting setup
- Security hotspot analysis

### Code Standards

- ESLint configurations
- Prettier formatting
- TypeScript strict mode
- Git hooks with Husky

## 🔐 Authentication Templates

Common authentication patterns included:

- JWT-based authentication
- OAuth 2.0 integration
- Session-based authentication
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)

## 📚 Documentation

Each template includes:

- **README.md**: Project overview and setup instructions
- **API Documentation**: OpenAPI/Swagger specifications
- **AI Instructions**: Documentation for AI assistants
- **Deployment Guides**: Step-by-step deployment instructions
- **Contributing Guidelines**: Development workflow

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add your template or improvements
4. Update documentation
5. Submit a pull request

## 📄 License

ISC License - see LICENSE file for details

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/siriknikita/boilerplate-project-creator/issues)
- **Discussions**: [GitHub Discussions](https://github.com/siriknikita/boilerplate-project-creator/discussions)
- **Documentation**: [Wiki](https://github.com/siriknikita/boilerplate-project-creator/wiki)

---

**Happy coding! 🚀**
