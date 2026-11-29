# Migration and deployment — V1.1 → V1.2

## 1. Preserve the live state

1. On your computer run `git pull --ff-only` in `xsptr/off-duty`, then compare the current `main` files with this ZIP. If `main` differs from the supplied V1.1 snapshot, reconcile those changes before copying the ZIP. The deployed repository could not be inspected from this workspace.
2. In Firebase Console export a JSON backup of the **entire existing Realtime Database**. Save the current Rules to a separate backup file. Keep these backups private. Do not import the provided rules as data.
3. Copy your currently deployed `assets/config.js` to a safe place. This ZIP has placeholders. Retain the same Firebase project, Auth users, database and inviteCodes. Never import an empty database over production.

## 2. Verify safely

1. Set up a separate Firebase Spark **test project** with Email/Password Auth and Realtime Database. Configure a local copy of `assets/config.js` for the test project and publish `database.rules.json` **only there**. Restore test fixtures with distinct test users/invites; do not upload real users' private notes/chats without permission.
2. Install Firebase CLI in your own environment if you wish to run the Local Emulator Suite. The rules file is supplied for emulator testing; there is no CLI or Rules emulator in this ZIP. Firebase documentation: https://firebase.google.com/docs/rules/emulator-setup and https://firebase.google.com/docs/rules/unit-tests. The automated local checks (`node tools/test-core.mjs`) are logic tests, not Rules tests.
3. Test two new registrations, reused/expired invitation rejection, login with an existing test account, unauthorized Auth-only user denial, and third-party session/answer/chat/inbox/statistics reads. Test both concurrent browser profiles on all nine games, tied results, five RPS rounds, group Trivia/Most Likely To, solo Side Quest and chat expiry.
4. Test notifications (read/unread, quiet mode, reconnect without old toast), duplicate completion across devices, scoreboard only once, 24-hour expiry, 7-day abandonment and recovery of a V1.1 finished session. Confirm test-project Rules show no `PERMISSION_DENIED` for valid writes. Test on physical iPhone 11 Safari, including keyboard, safe area, scrolling, reconnect and game board tap targets.
5. If a rule rejects a valid write or any result increments twice, **stop** and retain the live V1.1 application and rules. Do not deploy the proposed rules partially.

## 3. Publish after the checks pass

1. Copy the ZIP contents to the repository **root** (`index.html`, `assets/`, `tools/`, `database.rules.json`, etc.), not an extra nested folder. Restore the existing `assets/config.js` and compare it to the current live config. Keep `invites-private.json` outside the repository.
2. Stage only the intended files: `git add index.html assets tools README.md MIGRATION-DEPLOYMENT.md CHANGELOG.md database.rules.json .gitignore .nojekyll`; inspect `git diff --cached` and `git status`. Commit and push `main`. Pages is configured to publish `main / root`; expected URL: https://xsptr.github.io/off-duty/ . The ZIP is not deployed automatically.
3. In the **same release window**, publish the validated V1.2 Rules in the existing RTDB. Rule changes do not migrate Auth users or erase existing nodes. Keep the V1.1 rules export and repo commit for rollback.
4. Check existing-account login, a new game and an old finished game on two devices. Watch Console errors and failed database writes. For rollback, restore the prior Git commit and old Rules together; leave the database backup untouched unless you deliberately need a data restore.

## Data and lifecycle

New nodes: `pendingStats`, `playerStats`, `leaderboard`, `questionUsage`, `customQuestions`, `notifications`, `notificationPreferences`, `nudgeCooldown`. Existing `members`, `profiles`, `inviteCodes`, `userSessions`, `sessions`, `answers`, `ready`, `inbox`, `chats`, `presence` remain in place. No data import or conversion is required. Registration retains the root-reference fix (`ref(db)`). Completed sessions and detailed answers expire after 24 hours **once stats are queued**. Legacy completed sessions without complete answers stay in place for manual review. Stats and question history persist. Cleanup depends on an online authorized client; an offline database is not physically pruned on a schedule.
