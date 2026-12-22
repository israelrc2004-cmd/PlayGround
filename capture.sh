#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:?Set CAPTURE_DIR to the evidence directory}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export CAPTURE_URL CAPTURE_DIR

run() {
  /usr/bin/time -p "$@"
}

run mkdir -p "$CAPTURE_DIR"
# Use the worker's isolated browser driver; it opens CAPTURE_URL, waits for the
# game canvas, saves desktop/mobile PNGs, and closes the browser it launched.
run env CAPTURE_STRICT=1 CAPTURE_READY_SELECTOR='canvas#game' node "$RUNTIME_DIR/scripts/default-capture.mjs"
