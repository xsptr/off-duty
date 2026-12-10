# Kotoba Kissa — update for On Duty, Off Topic

This package continues the December 10 game and greeting updates. Copy its files over the existing `off-duty` repository while keeping your existing `assets/config.js` intact. This package intentionally does not contain that file.

## New game

- Kotoba Kissa supports exactly two authenticated players, with 5, 10, 15, or 20 rounds. It appears in the game lobby and random game wheel.
- The initial bank contains 41 adjective entries from the attached Irodori A1 study material, presented in hiragana and romaji without kanji.
- Each player selects one of four Indonesian meanings. Answers appear together after both submit. A correct answer gives 10 points; regular final results, head-to-head and permanent statistics apply.
- Romaji can be revealed before answering. A short context note is shown after both submit for words such as `さむい` and `つめたい`.
- Both players see the same question order and choices. The session snapshots its questions when the host starts, so later edits to the word bank do not change an active game.
- Kotoba Bank allows any active member to add words in hiragana or katakana, romaji, Indonesian meaning, and an optional note. Only the author can delete their additions. New words enter subsequent sessions and the per-pair anti-repeat selection. Existing question data and account records are unchanged.

## Publish

1. Back up the current repository and export Firebase Realtime Database data and rules.
2. Copy these files into the current GitHub repository, retaining your existing `assets/config.js`.
3. Publish `database.rules.json` in Firebase Console → Realtime Database → Rules. Copying the file to GitHub alone does not change the active rules.
4. Commit and push the site files. The new `index.html` cache version loads the updated app and styles on mobile.
5. With two accounts, add a sample word, start Kotoba Kissa, answer differently, verify both players see the same correct answer and final score; delete the sample word and confirm an already active session remains playable.

No existing Firebase data needs to be deleted. Firebase Spark and the current Firebase Auth setup remain in use; Cloud Functions are not required.
