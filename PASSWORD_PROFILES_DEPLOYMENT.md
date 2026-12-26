# Password-protected student profiles — deployment

The website now supports two profile modes:

- **Simple:** username only; anyone who knows the name can access that profile.
- **Private:** username plus password; sync requests require a short-lived server session.

Passwords are never written to the Google Sheet. The Apps Script stores a salted, iterated SHA-256 password verifier and a server-side pepper in Script Properties. The sheet continues to hold revision progress and remains private. Private-profile sessions expire after six hours.

## Required Apps Script deployment

The website files are committed to GitHub, but Apps Script deployments are separate from GitHub Pages. The backend change is **not live** until the project owner completes these steps:

1. Open the existing Google Apps Script project used by the profile service.
2. Replace the contents of `Code.gs` with this repository's `profile-backend/Code.gs`.
3. Save, select `setup`, and run it once as the owner. On an existing deployment this does not recreate the spreadsheet; it creates the password-hashing pepper in Script Properties if missing.
4. Choose **Deploy → Manage deployments**, edit the existing web-app deployment, select **New version**, and deploy. Keep the existing web-app URL so `profile-config.js` does not need changing.
5. Confirm the web app still executes as the owner and has the access setting required by the existing student website.
6. Open the deployed URL in a browser. It should return JSON identifying service version 2.

Do not publish the spreadsheet or put its ID, password hashes, pepper, or other secrets in client-side files.

## Existing students and rollout

- Existing profiles remain in username-only mode and retain their progress.
- Students can add a password from the profile page while signed into their existing simple profile.
- A simple profile is deliberately not authenticated. Anyone who knows its name can access it or claim it by adding a password. Tell students to upgrade before sharing their username.
- New students can choose either mode at profile creation.
- Password-protected profiles require the password when entering on a new device. The browser stores a short-lived session token to authorise progress sync.
- There is no self-service password reset in this release. Do not promise account recovery; add an owner-controlled recovery process before relying on private profiles for high-value records.

## Test before announcing

Use two test profiles and two browsers/devices:

1. Create a simple profile; save a few flashcards and a study-plan change; enter on another device and confirm the same progress appears.
2. Upgrade that profile; confirm the existing progress is unchanged.
3. Try entering the upgraded profile with a wrong password; it must be rejected.
4. Enter with the correct password on a second device; confirm sync works.
5. Create a new private profile; confirm duplicate usernames are rejected and a username-only login cannot open it.
6. Confirm the Google Sheet is not shared with students and contains no passwords or password hashes.

If any test fails, pause the rollout and inspect Apps Script execution logs before asking students to use private profiles.
