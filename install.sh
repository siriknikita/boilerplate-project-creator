#!/bin/bash

# Boilerplate Project Creator Installation Script

echo "🚀 Installing Boilerplate Project Creator..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Make the CLI globally accessible
echo "🔗 Creating global symlinks..."
sudo ln -sf "$(pwd)/index.js" /usr/local/bin/boilerplate-project-creator
sudo ln -sf "$(pwd)/index.js" /usr/local/bin/bpc

# Make the script executable
chmod +x index.js

echo "✅ Installation completed!"
echo ""
echo "You can now use the CLI with:"
echo "  boilerplate-project-creator --help"
echo "  bpc --help"
echo ""
echo "Available commands:"
echo "  bpc list                    - List all templates"
echo "  bpc info <template>         - Show template details"
echo "  bpc create                  - Create a new project"
echo ""
echo "Example:"
echo "  bpc create --template react-tanstack-next --name my-app" 