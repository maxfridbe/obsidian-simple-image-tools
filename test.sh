#!/bin/bash

# Configuration
PLUGIN_ID="simple-image-tools"
VAULT_PATH="/var/home/maxfridbe/sync_folder/maxfridbe_vault/maxfridbe_vault"
TARGET_DIR="$VAULT_PATH/.obsidian/plugins/$PLUGIN_ID"

echo "Copying plugin to $TARGET_DIR..."

# Ensure target directory exists
mkdir -p "$TARGET_DIR"

# Copy files
# main.js is now in dist/
cp dist/main.js "$TARGET_DIR/"
cp manifest.json "$TARGET_DIR/"
cp styles.css "$TARGET_DIR/"

echo "Done! Please reload the plugin in Obsidian (Settings -> Community Plugins)."