#!/bin/bash
set -euo pipefail

SOURCE_URL="https://github.com/cades/buddhism-dict/archive/refs/heads/master.tar.gz"
NODE_URL="https://nodejs.org/dist/latest-v24.x"
GO_URL="https://go.dev/dl"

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

use_temporary_go() {
  local arch=amd64
  [ "$(uname -m)" = arm64 ] && arch=arm64

  echo "做 Kobo 字典要用 Go，暫時下載一份，用完就刪"
  cd "$workspace"
  curl -fsSL "$GO_URL/?mode=json" | node -e '
    const [release] = JSON.parse(require("fs").readFileSync(0, "utf8"));
    const file = release.files.find(({ os, arch, kind }) => os === "darwin" && arch === process.argv[1] && kind === "archive");
    console.log(`${file.sha256}  ${file.filename}`);
  ' "$arch" > go.sha256
  curl -fSL --progress-bar -O "$GO_URL/$(awk '{ print $2 }' go.sha256)"
  shasum -a 256 -c go.sha256
  tar -xzf go*.darwin-*.tar.gz
  export PATH="$workspace/go/bin:$PATH"

  # Go 每次編譯都會在這裡記本機使用統計，原本沒有這個資料夾的話，用完一起刪
  go_config="$HOME/Library/Application Support/go"
  [ -e "$go_config" ] || trap 'rm -rf "$workspace" "$go_config"' EXIT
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
  [ "${1:-}" != --kobo ] || command -v go >/dev/null || use_temporary_go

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
    --kobo)
      npm run kobo
      cp gen/kobo/dicthtml-佛教哲學大辭典.zip "$HOME/Downloads/"
      echo "放在「下載項目」裡：dicthtml-佛教哲學大辭典.zip"
      echo "接上 Kobo，把它放進 KOBOeReader 裡的 .kobo/custom-dict 資料夾（Finder 按 Command-Shift-. 顯示隱藏資料夾）"
      ;;
    *)
      npm start
      ;;
  esac
}

main "$@"
