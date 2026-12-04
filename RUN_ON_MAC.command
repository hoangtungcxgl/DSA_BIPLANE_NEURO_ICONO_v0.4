#!/bin/bash
set -e
cd "$(dirname "$0")"
dsa_port=8765
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$dsa_port" --bind 127.0.0.1 --directory dist &
elif command -v node >/dev/null 2>&1; then
  node scripts/serve.mjs --directory dist --host 127.0.0.1 --port "$dsa_port" &
else
  echo 'Không có Python/Node: mở HTML tự chứa.'
  open DSA_BIPLANE_NEURO_OFFLINE.html
  exit 0
fi
dsa_server_pid=$!
trap 'kill "$dsa_server_pid" 2>/dev/null || true' EXIT
sleep 1
if ! kill -0 "$dsa_server_pid" 2>/dev/null; then
  echo 'Server không khởi động được (có thể cổng 8765 đã dùng). Mở HTML hoặc chọn cổng khác.'
  exit 1
fi
open "http://127.0.0.1:$dsa_port/"
echo "DSA v0.4 tại http://127.0.0.1:$dsa_port/ — Ctrl+C để dừng."
wait "$dsa_server_pid"
