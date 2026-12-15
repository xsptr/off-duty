# Private note invitation — 15 December 2026

- Copy all matching site files from this ZIP to your current repository. Preserve the existing `assets/config.js`; it is not in the ZIP. Publish `database.rules.json` separately in Firebase Console → Realtime Database → Rules before testing the invitation.
- From People, select **Kirim catatan** next to the intended recipient, paste a WhatsApp **voice call link**, then send. The sender never receives this pop-up.
- The recipient sees the interactive note once after signing in or while already online. The app marks it opened transactionally and removes its record. Closing the pop-up consumes that invitation; sending a new one creates a new pop-up.
- The final button opens the WhatsApp call link. WhatsApp may still require the recipient to tap **Join**. Keep the call link private and refresh it if it expires.
- Test with two accounts: send while the other is offline, sign in on the other account, finish or close the note, refresh, and confirm the note does not return. Repeat with the other account open and with two recipient devices if available.

# Chat photo and send button — 11 December 2026

- This package includes the presence indicator update. Replace all matching repository files, keep your current `assets/config.js`, and publish `database.rules.json` in Firebase Console → Realtime Database → Rules.
- In full chat and the game room panel, use the camera button to choose a photo. Add an optional caption and press the app's Send button. Enter now creates a new line and does not send.
- Photos are reduced in the browser and stored inside their chat message. Clear chat deletes them for both players. Messages older than eight hours disappear from the UI and are deleted from the database when a participant is online; deletion cannot be scheduled at an exact time while both players are offline on Spark without Cloud Functions.
- No Firebase Storage, database reset, or account migration is required. The new entry URLs use `v=20261211-2` to refresh mobile caches.

# Presence indicators — 11 December 2026

- Replace `index.html`, `assets/app.js`, and `assets/style.css` together, then publish `database.rules.json` in Firebase Realtime Database Rules. Other files in this ZIP keep the matching release together. Keep your existing `assets/config.js`.
- The home page and both chat headers show `○` offline, a dark `●` for a connected background tab, and a green `●` when at least one app tab is visible.
- Old `true` connection entries stay valid. No account or database reset is needed. A sudden disconnect may take a moment for Firebase to mark offline.

# Expanded game prompts and anti-repeat — 2026-12-10

- Expanded the six casual two-player games to 62 Sambung Cerita openings, 72 Satu Frekuensi topics, 72 Radar Kebiasaan prompts, 70 Rencana Dadakan situations, 68 Rayu atau Mengelak conversations, and 72 Isi Titik-Titik sentences. Existing prompt indices remain intact for legacy sessions.
- A pair now consumes every unused prompt in a selected game/category before the cycle resets. If only a few prompts remain, that session uses the remainder and is shorter than requested. The next session starts a fresh cycle.
- Sambung Cerita now reserves only one opening per session while preserving the configured number of writing turns. Previously it consumed ten openings while showing only one.
- Kotoba Kissa keeps its 1,126-entry bank. Its smaller source categories also use the improved end-of-cycle rule.
- No Firebase Rules or database reset is required. This complete ZIP preserves your `assets/config.js` by excluding it; copy the ZIP contents over the existing repository files and push. The entry and local module URLs now use `v=20261210-9`.

# Synchronized module fix — 2026-12-10

The error `kotoba.js ... does not provide an export named kotobaCategories` means the deployed `assets/app.js` and `assets/kotoba.js` are from different releases. The previous three-file update advice assumed the latest complete Kotoba Kissa package was already installed. This ZIP contains the complete matching set and uses a new URL version for the entry script, stylesheet, and local JavaScript imports.

1. Copy **all contents of this ZIP** over matching files in the repository. Keep your existing `assets/config.js`; this ZIP does not contain it. Do not delete the Firebase database or remove other repository files.
2. Wait for GitHub Pages to finish publishing. Confirm the site loads `assets/app.js?v=20261210-8` and `assets/kotoba.js?v=20261210-8`. The latter must contain `export const kotobaCategories`.
3. If Kotoba Kissa was never fully installed, publish the included `database.rules.json` in Firebase Realtime Database Rules. If you already published the matching Kotoba Rules, no new Rules change is needed for this fix.
4. Test on desktop and mobile: open Games, select Kotoba Kissa, open its bank and start a two-player session; then open game chat and verify notifications show newest first.

# In-room chat and notification order — 2026-12-10

- On an accepted two-player game screen, tap the floating Chat button above the mobile navigation to open the existing private conversation as a bottom panel. It has the same live messages, reply-to-message action, 8-hour expiry and two-player clear behavior as full Chat. "Buka chat penuh" opens the full conversation and its Clear Chat control.
- Closing the panel returns to the current game room. It subscribes only while open. The panel is outside the game render tree, so a live round update does not erase an unsent message.
- Unread chat count appears on the floating button. Viewing the panel marks that peer's chat notifications read, as viewing full Chat already does.
- Notifications now sort by server timestamp, newest first; matching timestamps use ID descending. The card shows date and time.
- `database.rules.json` is unchanged from the Kotoba Kissa package. The floating panel reuses the `chats` and `notifications` nodes, with no extra Firebase plan or Cloud Functions.
- Replace **all files in this ZIP** in the repository, including `assets/kotoba.js` and `assets/kotoba-data.js`. Do not delete other repository files. Retain your existing `assets/config.js`. The refreshed `index.html` and module URLs use `v=20261210-8` so mobile browsers request the matching modules.
- Test with two accounts on phones: open the same active game, send and reply in the panel, receive a message while the panel is closed, check the badge, then open and close during a live round. Check the keyboard, scroll, and latest-first notifications. The full Chat clear action must remove messages from the panel too.

# Kotoba Kissa — update for On Duty, Off Topic

This package continues the December 10 game and greeting updates. Copy its files over the existing `off-duty` repository while keeping your existing `assets/config.js` intact. This package intentionally does not contain that file.

## New game

- Kotoba Kissa supports exactly two authenticated players, with 5, 10, 15, or 20 rounds. It appears in the game lobby and random game wheel.
- The built-in bank contains 1,126 unique entries drawn from the four supplied PDFs: 41 adjectives, 94 verbs, 29 greetings, 56 vocabulary words appearing in the hiragana/katakana worksheet, and 906 additional Irodori list entries. Repeated terms across PDFs are stored once. Japanese prompts use hiragana or katakana without kanji. The worksheet number exercises are excluded as requested.
- At session setup choose a source category and either Japanese-to-Indonesian meanings or Indonesian-to-Japanese words. Each player selects one of four answers. Answers appear together after both submit. A correct answer gives 10 points; regular final results, head-to-head and permanent statistics apply.
- For Japanese-to-Indonesian questions, romaji can be revealed before answering. A short context note is shown after both submit for words such as `さむい` and `つめたい`.
- Both players see the same question order and choices. The session snapshots its questions when the host starts, so later edits to the word bank do not change an active game.
- Kotoba Bank allows any active member to add words in hiragana or katakana, romaji, Indonesian meaning, and an optional note. Only the author can delete their additions. New words enter subsequent sessions and the per-pair anti-repeat selection. The personal additions category requires four distinct meanings to create four answer options. Existing question data and account records are unchanged.

## Publish

1. Back up the current repository and export Firebase Realtime Database data and rules.
2. Copy these files into the current GitHub repository, retaining your existing `assets/config.js`.
3. Publish `database.rules.json` in Firebase Console → Realtime Database → Rules. Copying the file to GitHub alone does not change the active rules.
4. Commit and push the site files. The new `index.html` cache version loads the updated app and styles on mobile.
5. With two accounts, play one session in each answer direction, check the shared reveal and score, and try the material filters. Add four sample words with different meanings to test the additions category. Delete one and confirm an already active session remains playable.

No existing Firebase data needs to be deleted. Firebase Spark and the current Firebase Auth setup remain in use; Cloud Functions are not required.

