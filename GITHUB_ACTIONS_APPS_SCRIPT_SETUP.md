# GitHub Actions deployment for the Google Apps Script profile backend

The repository contains a workflow at `.github/workflows/deploy-profile-backend.yml`. It pushes `profile-backend/` to the existing Apps Script project and updates the public Web App deployment specified by `profile-config.js` whenever files in that folder change on `main`. It can also be run manually from GitHub Actions.

## One-time setup

The workflow keeps Google credentials and the Script ID in secrets. It derives the deployment ID from the single active public `/exec` URL in `profile-config.js`, so a stale Library deployment secret cannot silently redirect updates. The manifest explicitly preserves anonymous Web App access and execution as the deployer. Add these two **GitHub repository Actions secrets** under **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
|---|---|
| `CLASP_CREDENTIALS` | The complete authenticated `.clasprc.json` contents for the Google account that owns the Apps Script project. Keep this private. |
| `GAS_SCRIPT_ID` | The Apps Script project Script ID (Project Settings → IDs). |

Also ensure the **Google Apps Script API** is enabled for the Google account in Apps Script user settings and enabled in the associated Google Cloud project if prompted. The OAuth account used by clasp must have edit/deploy access to the script.

## Important: initialise the existing project once

The Apps Script `setup()` function must have been run once by the owner so the existing private spreadsheet's `DB_ID` is present in Script Properties. If the current backend has already been set up, do not run setup again to create a second spreadsheet; the updated setup function only ensures the server-side password pepper exists when a database is already configured. Run `setup()` once manually before enabling automated deployment if the pepper has not yet been created. If recovering an existing project, verify the existing DB_ID first; never run setup just to resolve a missing web deployment.

## Verify

1. Add the two secrets.
2. Open **Actions → Deploy Google Apps Script profile backend → Run workflow**.
3. Confirm the job completes successfully.
4. Open the existing web-app `/exec` URL; it must report service version 2 with `ok: true` and `databaseReady: true`. The workflow now fails if this anonymous health check fails.
5. Test simple signup, private signup, wrong-password rejection, correct login on a second device, profile upgrade and progress sync before announcing the feature.

The workflow updates the selected existing deployment; it does not create a new spreadsheet or make the spreadsheet public. Never commit `.clasprc.json`, OAuth tokens, password hashes or the pepper to Git.
