# Changelog

## 1.1.0

- Added a Gecko Manifest V3 edition with a stable extension ID and a no-data-collection declaration.
- Preserved the Chromium edition and existing visibility, focus, event, and frame behavior. Reinjection reuses the listener. Successful injection is silent.
- Added versioned builds, reproducible ZIPs, SHA-256 checksums, and unlisted Mozilla signing.
- Added local fixtures, browser smoke tests, CI, and draft release workflows.

## 1.0.0

- Initial Chromium Manifest V3 release with a main-world content script for selected visibility and focus properties and lifecycle events in matching frames.
