#!/bin/bash

echo "🚀 Deploying Kamal's AI Robot Arm Interface to GitHub Pages..."

# Build the project
echo "📦 Building project..."
npm run build

# Add all changes
echo "📝 Adding changes to git..."
git add .

# Commit changes
echo "💾 Committing changes..."
git commit -m "Update: $(date)"

# Push to GitHub
echo "⬆️ Pushing to GitHub..."
git push origin main

echo "✅ Deployment complete!"
echo "🌐 Your site will be available at: https://sherawatkamal.github.io/AI-Robot-Arm-Interface"
echo "⏱️ It may take a few minutes for changes to appear on GitHub Pages."
