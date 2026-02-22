#!/bin/bash

# CodeViz Deployment Script
# This script helps deploy to Vercel

echo "🚀 CodeViz Deployment Helper"
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - CodeViz project"
    echo "✅ Git initialized"
    echo ""
    echo "⚠️  Please create a GitHub repository and run:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/codeviz.git"
    echo "   git push -u origin main"
    echo ""
    read -p "Press enter after you've pushed to GitHub..."
fi

# Check environment variables
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.example .env.local
    echo "Please add your Supabase credentials to .env.local"
    exit 1
fi

# Read environment variables
source .env.local

if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [ "$NEXT_PUBLIC_SUPABASE_URL" == "your_supabase_project_url" ]; then
    echo "⚠️  Supabase credentials not configured in .env.local"
    echo "Please add your Supabase URL and key"
    exit 1
fi

echo "✅ Environment variables found"
echo ""

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
echo ""
echo "You'll be prompted to:"
echo "1. Login to Vercel (if not already)"
echo "2. Link your project"
echo "3. Confirm deployment settings"
echo ""

vercel --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Don't forget to add environment variables in Vercel dashboard:"
echo "   - NEXT_PUBLIC_SUPABASE_URL"
echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo ""
