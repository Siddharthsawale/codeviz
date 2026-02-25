#!/bin/bash

# Script to push CodeViz to GitHub

echo "🚀 Pushing CodeViz to GitHub..."
echo ""

# Check if remote exists
if git remote get-url origin &>/dev/null; then
    echo "✅ Remote 'origin' already exists"
    REMOTE_URL=$(git remote get-url origin)
    echo "   Current remote: $REMOTE_URL"
    echo ""
    read -p "Push to existing remote? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git push -u origin main
        exit 0
    fi
fi

# Get GitHub username
echo "📋 To push to GitHub, you need to:"
echo ""
echo "1. Create a repository on GitHub:"
echo "   Go to: https://github.com/new"
echo "   Name: codeviz"
echo "   Description: Real-time collaborative code review platform with AI integration"
echo "   Visibility: Public (recommended for portfolio)"
echo "   DO NOT initialize with README"
echo "   Click 'Create repository'"
echo ""
read -p "Have you created the repository? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Please create the repository first, then run this script again."
    exit 1
fi

# Get username
read -p "Enter your GitHub username: " GITHUB_USERNAME

if [ -z "$GITHUB_USERNAME" ]; then
    echo "❌ Username is required"
    exit 1
fi

# Add remote and push
echo ""
echo "🔗 Adding remote repository..."
git remote add origin https://github.com/$GITHUB_USERNAME/codeviz.git 2>/dev/null || git remote set-url origin https://github.com/$GITHUB_USERNAME/codeviz.git

echo "📤 Pushing to GitHub..."
git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "🌐 Your repository is now at:"
    echo "   https://github.com/$GITHUB_USERNAME/codeviz"
    echo ""
else
    echo ""
    echo "❌ Push failed. Common issues:"
    echo "   - Repository doesn't exist (create it first)"
    echo "   - Authentication required (GitHub may prompt for credentials)"
    echo "   - Check your internet connection"
    echo ""
fi
