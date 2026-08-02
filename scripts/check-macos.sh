#!/usr/bin/env bash
set -euo pipefail

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Keynote rendering requires macOS." >&2
  exit 1
fi

if [[ ! -d "/Applications/Keynote.app" ]]; then
  echo "Keynote.app was not found in /Applications." >&2
  exit 1
fi

echo "macOS and Keynote detected."
