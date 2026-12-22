#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/home/runner/work/PlayGround/PlayGround}"
DIST_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_OUTPUT="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}/deployment-output.json"
PORT="${PORT:-3000}"
export PORT

run() {
  /usr/bin/time -p "$@"
}

cd "$PROJECT_DIR"

# Install local dependencies only when this project declares any. This project
# is static and loads Three.js directly from its CDN, so it has no npm deps.
if [[ -f package.json ]]; then
  run npm install
fi

# Build the complete static site in-project. Keep dist clean of stale assets.
run rm -rf "$DIST_DIR"
run mkdir -p "$DIST_DIR"
run cp "$PROJECT_DIR/index.html" "$PROJECT_DIR/game3d.js" "$PROJECT_DIR/styles.css" "$DIST_DIR/"
# OrbitControls imports the bare specifier "three"; map it for native browser modules.
run python3 -c 'from pathlib import Path; import sys; p=Path(sys.argv[1]); s=p.read_text(); marker="</head>"; snippet="  <script type=\"importmap\">{\"imports\":{\"three\":\"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js\"}}</script>\n"; assert marker in s, "Missing head close tag"; p.write_text(s.replace(marker, snippet+marker, 1))' "$DIST_DIR/index.html"
# Avoid a browser-generated favicon request becoming a misleading same-origin 404.
run python3 -c 'from pathlib import Path; import base64,sys; Path(sys.argv[1]).write_bytes(base64.b64decode("AAABAAEAAQEAAAEAIABoBAAAFgAAACgAAAAQAAAAIAAAAAEAGAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"))' "$DIST_DIR/favicon.ico"

run mkdir -p "$(dirname "$DEPLOYMENT_OUTPUT")"
run python3 -c 'import json,sys; json.dump({"project":sys.argv[1],"directory":sys.argv[2]},open(sys.argv[3],"w"),indent=2); print()' "$PROJECT_DIR" "$DIST_DIR" "$DEPLOYMENT_OUTPUT"

cd "$DIST_DIR"
echo "Serving $DIST_DIR on port $PORT"
run python3 -m http.server "$PORT" --bind 0.0.0.0
