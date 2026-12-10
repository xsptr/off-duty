# In-room chat and notification order — 2026-12-10

- On an accepted two-player game screen, tap the floating Chat button above the mobile navigation to open the existing private conversation as a bottom panel. It has the same live messages, reply-to-message action, 8-hour expiry and two-player clear behavior as full Chat. "Buka chat penuh" opens the full conversation and its Clear Chat control.
- Closing the panel returns to the current game room. It subscribes only while open. The panel is outside the game render tree, so a live round update does not erase an unsent message.
- Unread chat count appears on the floating button. Viewing the panel marks that peer's chat notifications read, as viewing full Chat already does.
- Notifications now sort by server timestamp, newest first; matching timestamps use ID descending. The card shows date and time.
- `database.rules.json` is unchanged from the Kotoba Kissa package. The floating panel reuses the `chats` and `notifications` nodes, with no extra Firebase plan or Cloud Functions.
- To update an existing installation of the previous Kotoba Kissa package, copy `index.html`, `assets/app.js`, and `assets/style.css`. Retain your existing `assets/config.js`. Other included files are identical to the previous package.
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
