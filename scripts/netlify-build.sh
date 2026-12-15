#!/usr/bin/env bash
# Angular CLI 22 needs Node.js >= 22.22. If the build starts on an older Node,
# switch to a newer version installed through nvm before building.
set -euo pipefail

major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$major" -lt 22 ]; then
  nvm_dir="${NVM_DIR:-$HOME/.nvm}"
  for dir in "$nvm_dir"/versions/node/v24* "$nvm_dir"/versions/node/v22*; do
    if [ -x "$dir/bin/node" ]; then
      export PATH="$dir/bin:$PATH"
      break
    fi
  done
fi

echo "Building with Node.js $(node -v)"
npm run build
