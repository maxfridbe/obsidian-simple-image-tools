#!/bin/bash

# Configuration
PLUGIN_ID="simple-image-tools"
VAULT_PATH="/var/home/maxfridbe/sync_folder/maxfridbe_vault/maxfridbe_vault"
TARGET_DIR="$VAULT_PATH/.obsidian/plugins/$PLUGIN_ID"

# Run build first to ensure files are fresh
./build.sh

echo "Copying plugin from dist/ to $TARGET_DIR..."

# Ensure target directory exists
mkdir -p "$TARGET_DIR"

# Copy everything from dist
cp dist/* "$TARGET_DIR/"

echo "Done! Please reload the plugin in Obsidian (Settings -> Community Plugins)."
