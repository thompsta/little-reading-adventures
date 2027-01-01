# Reading adventure roadmap

## V1 scope

Two game modes, eight activities per regular session, five parent-selected levels, contextual word help and a word review list. Keep it playful, low-pressure, independent of any service, and usable with a grown-up.

A reading comprehension answer assesses understanding of the displayed text, not whether it was read aloud correctly. Flashcards are rated by the learner/parent; they never imply validated mastery. Content ordering uses the selected activity level and a simple length heuristic, not a formal readability score.

## Potential future increments

- More original passage and word banks, including student-interest topics and targeted phonics patterns.
- A parent-assisted way to flag tricky words from within a passage.
- Optional grapheme hints and carefully curated phonics audio (separate from whole-word speech).
- More ways to vary the difficulty: longer paragraphs, vocabulary meaning, comprehension of multiple events.
- Optional shorter rounds and a mixed sentence/flashcard adventure while keeping the eight-activity maximum.
- More detailed parent progress summaries, without storing personal information or requiring accounts.

Only introduce a new mode when it improves the short, enjoyable practice experience. Keep audio optional, no automated speech evaluation unless separately designed and approved.

## Release checks

1. All tests pass and every original passage/word is manually reviewed for meaning, accuracy and age suitability.
2. Verify both modes at each level, retries, session switching, review list additions/removals, review-only cap, and color settings.
3. Check screen widths 320, 375 and 430 px; text and controls remain readable without horizontal scrolling, including longer stories and all flashcard words.
4. Verify mobile Safari and the standalone iPhone home-screen app. Check rotation, device safe areas, keyboard navigation, and VoiceOver labels.
5. Verify speech uses an available local English voice only, never records speech, and the no-voice fallback is clear. Test an available installed voice with Airplane Mode; do not promise offline audio on every device.
6. Verify install and offline reload after a successful online load, including the curriculum, and check persistence and updates.
7. Ensure the cache revision and precache list cover all application assets on each release.

Automated tests cover curriculum invariants, 1,500 randomized sessions, review linkage for all 125 words, state transitions, local voice selection, simulated DOM handlers, and simulated service worker caching. Actual browser rendering, standalone iOS install, and device speech availability require device verification.


## 0.1.1 — In-app release management

- Parent settings show the installed page version, build date and release title.
- Check on launch and foreground return (throttled to one minute), plus an explicit manual check. New files are precached using a fresh versioned cache.
- Show a ready-update notice only in parent settings or at round completion; activation requires **Update now**. Persist current state before activation and reload, and defer reload if a round resumes or another tab activates the update. Failed or offline checks leave the current app usable. Do not clear localStorage.
- To release a new version, keep the version in `package.json`, `src/release.js` and the unique cache name in `sw.js` in sync; add new runtime assets to the precache list. Update release title/build date and run `npm test`.

### Device release checks

Install the previous release online, start a round and change a setting, then deploy a new version. For the first release with update controls, close/reopen online to activate it. For subsequent releases, verify that a downloaded update does not interrupt the game; confirm **Update now** appears in settings and at completion, applies the new version only after a tap, and preserves saved progress. Verify offline checks fail gracefully, updates in another tab do not reload an active round, and the new app relaunches offline.

Tests simulate registration, download, waiting/activation, failure, timeout, cross-tab controller changes, app event handlers and the cache lifecycle; real iPhone Safari and Home Screen behavior is still a manual release check.

## Parent reset controls (v0.1.2)

Confirmed app-specific restart, progress-only reset and defaults reset. Persist replacement state before changing live state. Validate on a physical iPhone including cancellation, offline use, reopening after reset, and preferences preservation.
