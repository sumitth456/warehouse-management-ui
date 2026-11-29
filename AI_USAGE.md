# AI Usage Disclosure

AI-assisted development tools were used selectively for debugging, troubleshooting, resolving test issues, and documentation support.

The implementation decisions, development work, and final verification were reviewed and validated by me.

## How outputs were checked

- **Debugging and integration:** API errors, CSRF/session behaviour, and UI form validation were traced in the browser and network panel, then aligned with Django views and React API clients.
- **Test failures:** Playwright timeouts and locator issues (for example warehouse saturation and destination selection) were reproduced locally, fixed in test helpers, and re-run until stable.
- **Manual verification:** `python manage.py check`, `npm run build`, and the full Playwright suite (`npm test`) against local API and UI; hosted smoke checks where applicable.
- **Documentation:** README and setup steps were checked against commands actually run on this machine.

## Limitations

Some edge cases and extended scenarios may require further testing beyond the current verified test coverage.
