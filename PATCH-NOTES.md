# Clear chat update for On Duty, Off Topic V1.2

This package contains only `assets/app.js` and `database.rules.json` from the V1.2 release candidate, plus these instructions. It leaves `assets/content.js` and `assets/config.js` untouched. If you have changed `assets/app.js` or `database.rules.json` locally since the release candidate, merge this patch rather than blindly overwriting your changes.

## Behavior

- In Chat, **Clear chat for both players** requires confirmation.
- It deletes the entire `chats/<smaller UID>/<larger UID>` node from Firebase Realtime Database, immediately removing all messages for both participants. This cannot be undone from the app. New messages can be sent afterward.
- Only an authenticated active member who participates in that pair can delete it. The new `.write` rule on the pair allows **deletion only**, not arbitrary replacement. Existing per-message writes and the 8-hour expiry continue working.
- Other nodes, including notifications containing message metadata but no message body, remain subject to their own retention and cleanup policy. Private notes under `inbox` are distinct from chat and are not deleted.
- Clearing requires an active connection; failure is shown in the conversation.

## Deployment

1. Back up your current Firebase Rules and export the database JSON. Back up current `assets/app.js` before copying this package.
2. Test the supplied rules in a separate Spark project or Firebase Emulator. Test A↔B chat; have B clear; check both screens and the `chats/A/B` node; test new messages after clearing. Test a third member's attempt to read or delete that pair and ensure it is denied. Also test normal send and automatic expiry cleanup.
3. Copy `assets/app.js` into the repository, retaining any custom edits you previously made to this file. Copy `database.rules.json` into the repository. Your current `content.js` and Firebase configuration stay as they are.
4. Publish the tested new database Rules in Firebase Console. The Rules file in GitHub alone does not update live permissions. Then commit/push the app update. Test both logged-in accounts again on the published website.
