#!/usr/bin/env bash
# Build the extension and install it in Cursor for testing.
# Requires: npm, vsce (npm i -g @vscode/vsce), cursor on PATH.
set -e
cd "$(dirname "$0")"

echo "Installing dependencies..."
npm install

echo "Compiling..."
npm run compile

echo "Packaging VSIX..."
vsce package --no-dependencies --allow-missing-repository

VSIX=$(ls -t ./*.vsix 2>/dev/null | head -1)
if [[ -z "$VSIX" ]]; then
  echo "No .vsix file produced." >&2
  exit 1
fi

echo "Installing into Cursor: $VSIX"
cursor --install-extension "$VSIX"

echo "Done. Reload Cursor (or restart) to use the extension."
