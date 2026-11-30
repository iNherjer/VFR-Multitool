#!/bin/zsh
# Shows the tracker window with invented data (no tracker, no login, no downloads).
cd "$(dirname "$0")" || exit 1
npm run preview:ui
