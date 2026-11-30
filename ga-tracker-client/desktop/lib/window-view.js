'use strict';
// Compact window (small status window) and large window (menu on the left).
const WINDOW_VIEWS = Object.freeze({
  compact: Object.freeze({ width: 520, height: 840, minWidth: 460, minHeight: 680 }),
  full: Object.freeze({ width: 1180, height: 820, minWidth: 880, minHeight: 620 })
});

function normalizeWindowView(value) {
  // Large is the default; compact only when the pilot chose it.
  return value === 'compact' ? 'compact' : 'full';
}

function clamp(value, low, high) {
  return Math.min(Math.max(value, low), Math.max(low, high));
}

// Never larger than the screen (small laptops, Windows scaling).
function windowViewSize(view, workArea) {
  const size = WINDOW_VIEWS[normalizeWindowView(view)];
  const width = Math.min(size.width, workArea.width);
  const height = Math.min(size.height, workArea.height);
  return { width, height, minWidth: Math.min(size.minWidth, width), minHeight: Math.min(size.minHeight, height) };
}

// Keeps the window centre and stays on the screen it is on.
function applyWindowView(window, view, screen) {
  const bounds = window.getBounds();
  const { workArea } = screen.getDisplayMatching(bounds);
  const size = windowViewSize(view, workArea);
  if (window.isMaximized()) window.unmaximize();
  window.setMinimumSize(size.minWidth, size.minHeight);
  window.setBounds({
    width: size.width,
    height: size.height,
    x: Math.round(clamp(bounds.x + (bounds.width - size.width) / 2, workArea.x, workArea.x + workArea.width - size.width)),
    y: Math.round(clamp(bounds.y + (bounds.height - size.height) / 2, workArea.y, workArea.y + workArea.height - size.height))
  });
}

module.exports = { WINDOW_VIEWS, normalizeWindowView, windowViewSize, applyWindowView };
