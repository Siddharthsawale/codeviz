#!/bin/bash

# CodeViz Setup Script
# This script sets up the project for local development

echo "🚀 Setting up CodeViz..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    cp .env.example .env.local
    echo "✅ Created .env.local - Please add your Supabase credentials"
else
    echo "✅ .env.local already exists"
fi

# Create .gitignore entries if needed
if ! grep -q ".env.local" .gitignore 2>/dev/null; then
    echo ".env.local" >> .gitignore
    echo "✅ Added .env.local to .gitignore"
fi

# Build the project to check for errors
echo "🔨 Building project..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Setup complete!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Get Supabase credentials from https://supabase.com"
    echo "2. Add them to .env.local"
    echo "3. Run: npm run dev"
    echo ""
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi
