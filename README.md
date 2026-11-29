# On Duty, Off Topic — multiplayer beta 1.0
Professionally responsible. Occasionally unserious.

Static mobile-first website for a private community, intended for iPhone 11 (414 x 896 CSS viewport). Multiple independent game sessions, 1–10 players per session. No Cloud Functions or paid plan required. Firebase SDK is loaded from Google's CDN; an internet connection is required.

## 1. Firebase setup (Spark)
1. Open https://console.firebase.google.com/ and create a separate project. Keep Spark; Analytics is optional and not used by this app.
2. Project settings > General > Your apps > Web (`</>`). Register an app; Firebase Hosting is not needed. Copy the `firebaseConfig` values into `assets/config.js`. Keep `databaseURL` from step 4. These client identifiers are not secrets.
3. Build > Authentication > Get started > Sign-in method > Email/Password > Enable (not email link). Do not enable anonymous sign-in. In Settings > Authorized domains add your GitHub Pages host (e.g. `xsptr.github.io`) and `localhost` for local testing if necessary.
4. Build > Realtime Database > Create Database. Choose a location near your users, start in locked mode. Copy the full database URL (including `https://`) into `assets/config.js`.
5. In Realtime Database > Rules, replace the entire rules document with `database.rules.json`, then Publish. Do not use public/test rules. This is a separate database for this app; do not overwrite rules in an existing work project.

## 2. Invite codes (one per player)
Each code is 12 random digits, expires, and can be claimed by one UID only. This differs from the shared limited-use code concept; it simplifies atomic membership claims without a backend. Run locally in VS Code terminal:

```
python tools/generate-invites.py --count 10 --days 7 > invites-private.json
```

On Windows use `py` if `python` is unavailable. Never commit the resulting file. In Realtime Database > Data, create a child `inviteCodes`. Import the JSON **inside that node**, not at database root. If it is your first import, you can also create each child manually. The file has code keys and values `{ "active": true, "expiresAt": 1790000000000 }` (example timestamp only; use generator output). To add more codes later, add individual new children instead of importing over the existing node, which could erase used codes. Do not erase `claimedBy` from used codes. Share each code privately. No codes are included in the repository.

## 3. Register / login
Open the site, choose “I have an invitation code”, enter the code, display name, avatar, unique username, and a random 8–16 digit PIN. Username is converted to an internal email at `playground.invalid`. PIN is sent to Firebase Auth, not stored in RTDB. The app claims the code and creates membership and profile in one atomic multi-location write. If a code fails, the app attempts to delete the newly created Auth account. If an orphaned Auth account remains, remove it from Authentication only after verifying no membership exists.

Players sign in with username + PIN afterwards. Firebase Auth persists login. Logout available in Profile. Internal email addresses cannot receive password reset emails; account recovery requires manual intervention (Firebase Console can disable/delete accounts; resetting a password while retaining UID requires a trusted Admin SDK workflow, not included). To revoke access set `members/UID/active` to false via Console and disable the Auth user. Also remove their `profiles/UID` and `presence/UID` if desired. No public user management UI.

## 4. GitHub Pages
Put the contents of this folder (not the outer ZIP folder) under `on-duty/` in your existing Pages repository. Exclude private invite files. In VS Code:

```
git pull --ff-only
# copy the folder after pulling and editing config.js
git add on-duty/
git status
git commit -m "Add On Duty Off Topic multiplayer"
git push
```

If this is a new repository, copy files into root and use Settings > Pages > Deploy from a branch > main / root. Existing Pages repo example URL: https://xsptr.github.io/on-duty/ (not yet deployed). Use a local HTTP server for preview: `python -m http.server 8000` then open `http://localhost:8000/` from the project directory; don't open index.html through file://.

## 5. Play
Games > choose game > select players > Create session. Invited players accept in Home/Games/Inbox. Host opens the pending session and starts it once minimum participants accept. Unaccepted invites are dropped when the host starts. Each player can have many sessions; turns and progress persist. For question games, answers are locked on submit and revealed together after everyone submits. Host advances rounds. Board games are turn-based; Bingo and Side Quest use personal progress. Host finishes sessions. Notes and preset nudges are in People; inbox updates while app is open. Profile controls your status.

## 6. Included / limitations
Nine playable game types: Guess My Answer (8 prompts), This or That (20 prompts, 10 per session), Bingo (25 cells), Tic Tac Toe, Connect Four, Rock Paper Scissors (5 rounds), Most Likely To (8), Quick Trivia (10), Side Quest (12 missions). Solo Side Quest supported. Personal report derives points from accessible sessions, not a global leaderboard; no achievements or historical daily report aggregation yet. No push notifications, media uploads, admin UI, or public registration. Question packs are intentionally starter-sized; edit `assets/content.js` to extend them. Host is trusted to start/advance/end sessions. Rules restrict membership and personal writes, but are not a full anti-cheat implementation (e.g. board legality, roster integrity and score fairness are not exhaustively enforced server-side). Do not use for prizes or sensitive data; no student names, exam materials, or institutional credentials. Static source is public; only Firebase data is protected. Numeric passwords are weaker than long random alphanumeric passwords; use unique random codes.

## 7. Acceptance tests before real use
- Use separate browser profiles or phones. Register two users with different codes; try claiming a used/expired code and confirm denied.
- Create an Auth-only account without invite; verify database access denied. Verify a third member cannot read another session or inbox; verify other answers cannot be read before both submit.
- Register four users, create two Tic Tac Toe sessions, play simultaneously; refresh and check state; check simultaneous moves and host transitions.
- Play question game, skip, reveal, advance, finish; verify points. Test all nine games and notifications. Try logout and account revocation.
- Inspect rules in Firebase Rules Playground / emulator before sharing. JSON syntax is checked locally, but live rules compilation, security testing, and device/browser testing have not been performed in this package.
- iPhone 11 Safari / WhatsApp: test keyboard, safe area, short viewport, scrolling, connectivity and recovery.

## Files
`assets/config.js`: Firebase configuration and profile options; `assets/content.js`: content; `assets/engine.js`: board and bingo logic; `assets/app.js`: UI and Firebase sync; `assets/style.css`: mobile styling; `database.rules.json`: proposed RTDB rules; `tools/generate-invites.py`: local invite generator.


## V1.1 — Private chat
Replace assets/app.js, assets/style.css and database.rules.json. Publish updated Rules in Firebase Console; preserve existing config.js. No manual chats node needed. People → Chat, or Private chat in a two-player session. Chat is per pair, not per game. Text only, 500 characters. Messages expire individually 8 hours after server timestamp. The UI filters expired messages every 30 seconds and on foreground; cleanup queries each peer conversation while signed in and connected. No scheduled server-side deletion: if both participants are offline, expired records remain until a participant returns, and may still be read directly by participants until deleted. Firebase administrators can access stored data; this is not end-to-end encrypted. Existing Nudge/Inbox messages do not inherit chat expiry. Test with two accounts and a third nonparticipant, including offline/reconnect and expiry.
