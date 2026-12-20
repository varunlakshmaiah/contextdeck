# Changelog

All notable changes to ContextDeck. Versions follow the plugin manifest (`0.5.1` = `0.5.1.0`).

## [Unreleased]

## [0.7.0] - 2026-12-21

### Changed
- **Calm switching.** The deck no longer changes under your hand: a new context must stay in front for 0.4 s (`settleMs`), switches wait until 1.5 s after your last press, turn or touch and while a key is held (`freezeMs`), and presses in the first 0.3 s after an automatic switch are ignored (`inputGuardMs`).
- **A fixed frame.** Key 1 is the context badge: it names where you are, tap = Home, hold = context menu. Each layer owns its keys (inside on the top row, app keys from key 5, AI key on key 8, volume on dial 4), so app keys no longer move when a site or CLI comes and goes.
- **Colour means layer:** key stripes are orange (inside), blue (app), grey (system), amber (takeover); the layout's colour moves to the badge.
- **Compact pages:** Smart, More, System (`settings.pages: "full"` for the old page per level).
- **Set up is offered on the badge** instead of taking over key 7; auto setup applies a new layout only when the deck is idle, and announces it.
- The deck menu moved to holding the badge, closes when you let go, and has Close where Home is.

### Added
- **Back** to the previous app, **Discard** for AI-made layouts, and Pin shown on the badge.
- **Moments:** keys with `attention` get an amber frame while a state holds (the Terminal's Approve while an agent waits), and the badge names them from any page.
- Marks on keys: a corner notch for hold actions, a hollow dot for AI-made keys known only from the model's memory.
- `docs/usability-test.md`: a scripted task set to measure wrong presses before and after.
- **Where you are, on the touch strip.** Dial 1's corner names the context (`Chrome › YouTube`), and every automatic switch shows the new context across the whole strip for 1.5 s (`announce: false` turns it off).

## [0.6.0] - 2026-12-20

### Added
- **Command-line tools get their own layouts.** The tool running in the front terminal tab (Claude Code, Codex, vim…) is detected on macOS and Linux and becomes the terminal's sub-context; ✨ Set up generates `sub.cli.<command>` for it, with slash-command keys (`/compact`). Only single `/word` commands can be generated, so typed text can't become a shell command.

## [0.5.2] - 2026-12-20

### Security
- Secrets need your approval per host: the first send of a secret to a host asks **Allow / Deny** on the deck, and an Allow is remembered in `~/.contextdeck/secret-hosts.json`.
- ✨ Set up drops layouts that would send an LLM provider key to anything but that provider's API, and only accepts web URLs or plain app names for `open`.
- `open` can no longer run shell commands through its target on Windows and Linux.
- An API key in an environment variable now wins over the credential store.
- The local API closes the connection when a request body passes 2 MB.

### Added
- Standard repository files: MIT license, contributing guide, security policy, code of conduct, issue and pull request templates, CI and Dependabot.

### Changed
- Built profiles and the browser extension copies inside the plugin folder are no longer tracked in git: `npm run build` creates them.
- Dependency updates: `@elgato/streamdeck` 3.0.6, rollup 5, and current dev tooling; CI uses `actions/checkout` and `actions/setup-node` v7.
- The MCP bridge reports the plugin's real version.

## [0.5.1] - 2026-10-24

First public release.

### Added
- **Profiles that install with the plugin.** The Stream Deck +, MK.2, Mini and XL each get a ready-made ContextDeck profile with every key and dial filled in. Stream Deck switches to it when the plugin is installed, so nothing has to be dragged in by hand.
- **Swipe to change pages.** The bundled profile has five identical Stream Deck pages. Swiping the touch strip turns ContextDeck's page and then returns to the middle page, so you can keep swiping either way. `settings.swipeRecenter: false` turns off the return.

## [0.5.0] - 2026-10-24

### Added
- **macOS, Windows and Linux.** The core talks to one adapter per OS:
  - macOS: AppleScript and Accessibility.
  - Windows: a PowerShell helper using Win32, UI Automation, Credential Manager and Core Audio.
  - Linux: X11, Hyprland, Sway, KDE or GNOME for the app in front; xdotool or wtype for keys; libsecret for secrets.
  - Linux runs under [OpenDeck](https://github.com/nekename/OpenDeck), which reads the extra `manifest.linux.json`.
- **Every Stream Deck.** Mini, MK.2, XL, Neo, Pedal, +, Studio, + XL and Mobile, several at once, each with its own page. Layouts written for the + re-flow onto other decks. Bigger decks also show each layout's extra pages on page 1. Decks without dials get a page key. `settings.deviceZones` overrides the split per deck.
- **Cross-platform layouts.**
  - `match.bundleId` takes macOS bundle ids, Windows exe names and Linux WM_CLASS names together.
  - `cmd` becomes Ctrl on Windows and Linux (`settings.cmdKey`), and `mod` always means Cmd or Ctrl.
  - Any action can carry `"on": { "win": …, "linux": … }` replacements; info keys take `"on"` too.
  - `match.os` limits a layout to one system.
  - A new `script` action runs AppleScript, JXA, PowerShell or sh.
- **The ContextDeck app.** A local web page at `127.0.0.1:47811/ui` with these sections:
  - Live deck view: click a key to press it.
  - Layout editor.
  - Keys and secrets.
  - AI providers.
  - Stream Deck plugins.
  - Browser.
  - Settings.
  - Logs.

  Open it by holding the AI key and choosing **App**, or with `deck ui`.
- **Browser extension** for Chromium browsers and Firefox. It reports the exact URL and title of the tab in front, and Linux needs it for site layouts. You pair it with the deck by pressing **Allow** on a key. Private and incognito tabs aren't shared unless you turn that on.
- **Official plugins' actions.** A key can trigger actions from your other Stream Deck plugins through Elgato's MCP server, with `{ "type": "elgato", "tool": "…" }`. This needs Stream Deck 7.4 or later and isn't available on Linux.
- **CLI on every OS.** The `deck` CLI is now a Node script that runs on the plugin's own Node (`deck.cmd` on Windows). New commands: `devices`, `ui`, `elgato`.
- **Secrets on every OS:**
  - Stored in the Keychain, Credential Manager or libsecret.
  - New API routes: `POST /secrets` and `DELETE /secrets/:name`.
- **MCP tools:** `deck_devices`, `deck_elgato_tools`, `deck_elgato_run`.
- **API routes:**
  - `/pair`, `/context/browser`, `/render`, `/devices`, `/logs`, `/browser`.
  - `GET|PUT /settings`, `GET /layouts`, `GET /layouts/:id`, `/ui`, `/elgato/*`.

### Changed
- The deck menu's **Reload** key is now **App**. Reload moved into the app.
- `deck secret set` stores secrets through the running plugin instead of calling `security` directly.
- Layouts may have up to 64 keys and 6 dials.

### Security
- The local API only answers requests addressed to `127.0.0.1` or `localhost`, which blocks DNS-rebinding attacks.
- Requests from web pages are refused. Only the extension and the app's own page are allowed.
- The app's token travels in the URL fragment, which isn't sent over the network, and is removed from the address bar on load.

## [0.4.0] - 2026-10-23

Before this public repository existed.

- Three context levels (system, app, sub) and pages.
- ✨ Set up with web research.
- Read-only info keys.
- Per-app secrets as `{{secret.NAME}}`, sent only to the hosts each one declares.
- Any LLM provider.
- Local API, CLI and MCP bridge.

[Unreleased]: https://github.com/varunlakshmaiah/contextdeck/compare/v0.7.0...HEAD
[0.7.0]: https://github.com/varunlakshmaiah/contextdeck/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/varunlakshmaiah/contextdeck/compare/v0.5.2...v0.6.0
[0.5.2]: https://github.com/varunlakshmaiah/contextdeck/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/varunlakshmaiah/contextdeck/releases/tag/v0.5.1
[0.5.0]: https://github.com/varunlakshmaiah/contextdeck/commit/1b63624
[0.4.0]: https://github.com/varunlakshmaiah/contextdeck/commit/b58cda9
