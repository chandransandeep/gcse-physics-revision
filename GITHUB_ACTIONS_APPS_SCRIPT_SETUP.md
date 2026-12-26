# GitHub Actions deployment for the Google Apps Script profile backend

The repository contains a workflow at `.github/workflows/deploy-profile-backend.yml`. It pushes `profile-backend/` to the existing Apps Script project and updates the existing web-app deployment whenever files in that folder change on `main`. It can also be run manually from GitHub Actions.

## One-time setup

The workflow deliberately does not contain Google credentials, script IDs or deployment IDs. Add these three **GitHub repository Actions secrets** under **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
|---|---|
| `CLASP_CREDENTIALS` | The complete authenticated `.clasprc.json` contents for the Google account that owns the Apps Script project. Keep this private. |
| `GAS_SCRIPT_ID` | The Apps Script project Script ID (Project Settings → IDs). |
| `GAS_DEPLOYMENT_ID` | The existing web-app deployment ID (Deploy → Manage deployments; use the deployment ID, not the /exec URL). |

Also ensure the **Google Apps Script API** is enabled for the Google account in Apps Script user settings and enabled in the associated Google Cloud project if prompted. The OAuth account used by clasp must have edit/deploy access to the script.

## Important: initialise the existing project once

The Apps Script `setup()` function must have been run once by the owner so the existing private spreadsheet's `DB_ID` is present in Script Properties. If the current backend has already been set up, do not run setup again to create a second spreadsheet; the updated setup function only ensures the server-side password pepper exists when a database is already configured. Run `setup()` once manually before enabling the automated deployment if the pepper has not yet been created.

## Verify

1. Add the three secrets.
2. Open **Actions → Deploy Google Apps Script profile backend → Run workflow**.
3. Confirm the job completes successfully.
4. Open the existing web-app `/exec` URL; it should report service version 2.
5. Test simple signup, private signup, wrong-password rejection, correct login on a second device, profile upgrade and progress sync before announcing the feature.

The workflow updates the selected existing deployment; it does not create a new spreadsheet or make the spreadsheet public. Never commit `.clasprc.json`, OAuth tokens, password hashes or the pepper to Git.
