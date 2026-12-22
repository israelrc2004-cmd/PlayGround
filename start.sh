#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/home/runner/work/PlayGround/PlayGround}"
DIST_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_OUTPUT="/home/runner/work/_temp/omgithub-web/deployment-output.json"
PORT="${PORT:-3000}"
export PORT

run() {
  /usr/bin/time -p "$@"
}

cd "$PROJECT_DIR"
# This project is dependency-free static HTML/JS/CSS; copying sources is its build step.
run mkdir -p "$DIST_DIR"
run cp "$PROJECT_DIR/index.html" "$PROJECT_DIR/game.js" "$PROJECT_DIR/styles.css" "$DIST_DIR/"
run mkdir -p "$(dirname "$DEPLOYMENT_OUTPUT")"
run python3 -c 'import json,sys; json.dump({"project":sys.argv[1],"directory":sys.argv[2]},open(sys.argv[3],"w"),indent=2); print()' "$PROJECT_DIR" "$DIST_DIR" "$DEPLOYMENT_OUTPUT"
cd "$DIST_DIR"
echo "Serving $DIST_DIR on port $PORT"
run python3 -m http.server "$PORT" --bind 0.0.0.0
