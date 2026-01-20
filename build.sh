#!/bin/bash

# Ensure dist directory exists
mkdir -p dist

# Run the production build
echo "Building main.js..."
npm run build

# Copy metadata and styles to dist
echo "Copying manifest.json and styles.css..."
cp manifest.json dist/
cp styles.css dist/

echo "--------------------------"
echo "Build complete in dist/ folder:"
ls -lh dist
