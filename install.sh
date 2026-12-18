#!/bin/bash
set -euo pipefail

SOURCE_URL="https://github.com/cades/buddhism-dict/archive/refs/heads/master.tar.gz"
NODE_URL="https://nodejs.org/dist/latest-v24.x"

can_run_typescript() {
  command -v npm >/dev/null && node -e 'process.exit(process.features.typescript ? 0 : 1)' 2>/dev/null
}

use_temporary_node() {
  local arch=x64
  [ "$(uname -m)" = arm64 ] && arch=arm64

  echo "沒有合用的 Node.js，暫時下載一份，用完就刪"
  cd "$workspace"
  curl -fsSL "$NODE_URL/SHASUMS256.txt" | grep "darwin-$arch.tar.gz$" > node.sha256
  curl -fSL --progress-bar -O "$NODE_URL/$(awk '{ print $2 }' node.sha256)"
  shasum -a 256 -c node.sha256
  mkdir node
  tar -xzf node-*.tar.gz -C node --strip-components 1
  export PATH="$workspace/node/bin:$PATH"
}

main() {
  if [ "$(uname)" != Darwin ]; then
    echo "這是給 Mac 用的辭典，其他系統不能裝" >&2
    exit 1
  fi

  workspace=$(mktemp -d)
  trap 'rm -rf "$workspace"' EXIT
  export TMPDIR="$workspace"

  can_run_typescript || use_temporary_node

  mkdir "$workspace/source"
  curl -fsSL "$SOURCE_URL" | tar -xz -C "$workspace/source" --strip-components 1
  cd "$workspace/source"
  export npm_config_cache="$workspace/npm-cache" npm_config_omit=dev npm_config_update_notifier=false

  case "${1:-}" in
    --mdx)
      npm run mdx
      cp gen/佛教哲學大辭典.mdx "$HOME/Downloads/"
      echo "放在「下載項目」裡：佛教哲學大辭典.mdx"
      ;;
    --stardict)
      npm run stardict
      rm -f "$HOME/Downloads/佛教哲學大辭典-StarDict.zip"
      zip -q -j -X "$HOME/Downloads/佛教哲學大辭典-StarDict.zip" gen/stardict/buddhism-dict.*
      echo "放在「下載項目」裡：佛教哲學大辭典-StarDict.zip"
      ;;
    *)
      npm start
      ;;
  esac
}

main "$@"
