#!/usr/bin/env bash
set -euo pipefail

CAPTURE_URL="${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
CAPTURE_DIR="${CAPTURE_DIR:-${RUNNER_TEMP:-/home/runner/work/_temp}/captures}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"

run() {
  /usr/bin/time -p "$@"
}

run mkdir -p "$CAPTURE_DIR"
# This worker-provided Playwright runner opens CAPTURE_URL itself, waits for the
# WebGL canvas, captures both viewport sizes, closes its browser, and leaves the
# application server untouched. Exit 75 is reserved for transient browser/network
# infrastructure failures; rendering, HTTP, and script failures remain exit 1.
run env CAPTURE_URL="$CAPTURE_URL" CAPTURE_DIR="$CAPTURE_DIR" \
  CAPTURE_STRICT=1 CAPTURE_AUTO_START=false CAPTURE_READY_SELECTOR='#game canvas' \
  node "$RUNTIME_DIR/scripts/default-capture.mjs"
