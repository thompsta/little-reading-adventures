# Little Reading Adventures

<img src="icons/icon-192.png" alt="Little Reading Adventures app icon" width="96" height="96">

A joyful, first-grade-oriented Progressive Web App for parent-guided sentence reading and word flashcards. Designed as the reading companion to Pink & Purple Math Blocks.

**[Open the app](https://thompsta.github.io/little-reading-adventures/)** · [iPhone installation walkthrough](docs/INSTALL.md) · [Companion app: Pink & Purple Math Blocks](https://github.com/thompsta/pink-purple-math-blocks)

## How it works

![Illustrated gameplay: read a sentence and select its meaning, or read a flashcard word with a context sentence and rate it.](docs/images/gameplay-guide.png)

*Illustrated examples of the gameplay, not device screenshots. The app generates fresh activities each session.*

## Install on your iPhone

No App Store download is needed. Use the published web app and add it to your Home Screen.

![Four steps: open in Safari, tap Share, select Add to Home Screen, turn on Open as Web App if available, then Add.](docs/images/iphone-install-guide.png)

1. **Open in Safari:** [https://thompsta.github.io/little-reading-adventures/](https://thompsta.github.io/little-reading-adventures/)
2. Tap **Share** (in the toolbar or page menu).
3. Scroll down and select **Add to Home Screen**.
4. Turn on **Open as Web App** if the option appears, then tap **Add**.
5. Launch the new app icon while online once; wait until the game loads before trying it offline.

[Full installation walkthrough, including troubleshooting and GitHub Pages setup.](docs/INSTALL.md)

## Restart or reset on this device (v0.1.2)

Open **Parent settings → Reset progress**.

- **Restart current game:** Begin a fresh round, preserving the other saved mode, review words, history and preferences.
- **Reset learning progress:** Clear saved progress, including completion history and review words, while keeping all preferences.
- **Reset to defaults:** Clear all progress and restore original learning and display preferences.

Confirm the action and tap **Back to game** to play the fresh session. Resets only affect this app's local progress record; browser history, other apps and the offline cache stay intact. Resets cannot be undone.

## Updating the app

Already installed? No need to reinstall. Open **Parent settings → App information** to see your current version and build details. Tap **Check for updates** while online, then **Update now** when a new version is ready. A ready-update notice also appears at the end of a round. Updates never automatically reload an active activity; your saved progress and preferences stay on this device.

For this first update-management release, installed older versions do not yet have the update controls. Open the app online, close the Home Screen app and any related open tabs, then reopen it. It may take another online launch before **App information** appears.

## Features (v0.1.2)

- **Reading Adventures:** read a sentence or short passage aloud; reveal a three-choice comprehension question; refer back to the text, retry without penalty, and celebrate eight completed readings.
- **Word Flashcards:** read a word aloud; optionally reveal its context sentence or hear it; a parent or child marks "Got it!" or "Practice again." There is no speech-recognition or automatic scoring of oral reading.
- **Five parent-controlled levels:** simple sentences, describing things, longer sentences, short stories, and reading detectives (sequence/reasons). These are informal activity levels, not a standardized assessment of grade, reading age or mastery.
- **205 original curated activities:** 80 passages with comprehension questions (16 per level) and 125 distinct words with context sentences (25 per level).
- **Eight activities per regular session:** randomized unique items; shorter readings and words generally come first, with no timers or penalties. Each mode resumes independently. Review-only rounds may be shorter, never more than eight.
- **Word practice loop:** words rated "Practice again" enter a persistent review list; "Got it!" removes them from that list. New flashcard rounds prioritize up to two matching-level review words. New reading rounds deliberately include up to two matching-level passages containing review words when available. Each flashcard word appears in at least one passage at its matching level. Changing levels preserves review words/history.
- **Parent settings:** choose level, two alternating word-highlight colors, optional word separation, and audio assistance. Progress and review history are saved locally, with up to 100 completed sessions retained.
- **Audio help:** explicitly requested speech using an available local English voice via the browser's Speech Synthesis API. No recording, server calls, remote-voice fallback, or automated assessment. Voice availability depends on device/browser; the app gives a parent-read-aloud fallback when no local voice is reported.
- **PWA:** installable manifest, PNG icons and app-shell service worker. The game content is precached for offline use after the first successful online load; the local voice must separately be available offline.

## Run locally

Requires Node.js 20+; no package installation or build step.

```sh
npm test
npm run dev
```

Open http://localhost:4173. The complete app is a static site, with no server API, accounts, tracking, ads, or external runtime dependency.

## Publish on GitHub Pages

If the link above is not live yet, go to [Settings → Pages](https://github.com/thompsta/little-reading-adventures/settings/pages), choose **Deploy from a branch**, select **main / (root)**, and save. Wait for GitHub's deployment to finish. See the [walkthrough](docs/INSTALL.md#repository-owner-publish-or-update-the-app) for details.

## Project structure

- `src/curriculum.js` — hand-authored passage and flashcard banks.
- `src/engine.js` — selection, review-word matching, option shuffling, rating, session progression and history.
- `src/app.js` — interactive UI, rendering and parent settings.
- `src/storage.js` — validated device-local state.
- `src/audio.js` — explicit, local-only voice assistance.
- `sw.js`, `manifest.webmanifest`, `icons/` — installation and offline support.
- `tests/` — curriculum, state, simulated UI and cache tests.

See [roadmap and release checks](docs/ROADMAP.md).

## Privacy and limits

The public repo and hosted site contain only original learning content. No child's name or details are embedded, and no personal data is requested. Settings, completion history and review word IDs live in local storage. Data may be lost if browser data is cleared. No data or progress is synchronized. The application is an informal reading practice tool, not a diagnostic assessment, automated reading tutor or substitute for parent/teacher guidance.
