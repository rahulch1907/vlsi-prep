# Google sign-in and automatic sync

Use this guide for the **firebase** deployment mode. The site uses Firebase Authentication with Google and **Realtime Database**. New voice recordings are downloaded by students. These features require no Cloud Storage bucket.

## Connect the existing VLSI Prep site

1. Open the [Firebase console](https://console.firebase.google.com/) with the account that owns your current project. Select the project used by your existing VLSI Prep site. Reuse its web app and database to keep the same cloud workspaces.
2. In **Authentication → Sign-in method**, verify Google is enabled. In **Authentication → Settings → Authorized domains**, add the hostname of your Pages site, such as `yourusername.github.io`. Omit the protocol and repository path. Keep the current site's hostname too. Add your custom domain if you use one.
3. In **Project settings → General → Your apps**, select the web app. In the SDK setup area, choose **Config**. Copy the values for the five fields below. Get the exact `databaseURL` from **Realtime Database** if it is missing. Preserve regional hostnames.
4. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables → New repository variable**. Name it `FIREBASE_WEB_CONFIG`. Paste a JSON object with exactly these fields, replacing every example value. Use double quotes and no trailing comma.

```json
{
  "apiKey": "YOUR_FIREBASE_WEB_API_KEY",
  "authDomain": "your-project.firebaseapp.com",
  "projectId": "your-project",
  "databaseURL": "https://your-database.firebaseio.com",
  "appId": "YOUR_WEB_APP_ID"
}
```

5. If the existing web key uses website restrictions, allow the Pages origin there as well. Do not remove existing restrictions to resolve a sign-in issue.
6. Open **Actions → Deploy Pages → Run workflow** on the default branch. Choose **firebase**. The build validates the five fields and only changes the generated `.pages/config101.js`. The browser must receive these web values. Anyone using the published site can inspect them.
7. Test the new address with the same account. Verify one note in both directions before moving everyone over. Keep backup copies until the new site is verified.

**Keep the existing production rules** if your working V100 database is already configured. This package uses the same data paths. Neither GitHub workflow publishes rules. The checked-in rules contain an example owner for emulator tests. Publishing them directly would replace your real owner setting.

### What moves between hosts

- Sign in with the same Google account and Firebase project to retrieve previously synced work. Automatic sync is enabled for a newly connected account unless you turn it off on the device.
- Guest data, pending edits, old offline installations and downloaded audio remain on their original device or site. Export from **Settings → Backup & restore** before switching. Review the target workspace and make another backup before restoring over it.
- Earlier ChatGPT-only transfers depended on the old host. Use the portable backup for those local copies. This release has no ChatGPT sign-in dependency.
- Switching between guest-only and Firebase deployments can select a different local storage area. Export before switching. A changed hostname, project or repository path may also require an offline reinstall.

## Starting with a new project

Only do this if you want a separate, empty service. Register a Firebase web app, enable Google sign-in, choose a support email and create a locked Realtime Database. Set the owner to a verified Google account you control. Keep a private copy of the current rules before making changes.

For a dedicated new database, use the command for your operating system from the repository root. Replace the example email. Keep the generated file outside the repository.

**PowerShell**

```powershell
$env:VLSI_ADMIN_EMAIL = "your-verified-email@example.com"
node firebase88/rules100.cjs | Set-Content -Encoding utf8 ../vlsi.rules.private.json
Remove-Item Env:VLSI_ADMIN_EMAIL
```

**macOS or Linux**

```sh
VLSI_ADMIN_EMAIL='your-verified-email@example.com' node firebase88/rules100.cjs > ../vlsi.rules.private.json
```

Review the JSON and owner email. For this new, dedicated database only, paste the JSON into **Realtime Database → Rules**, review the changes and publish. The rules use the verified sign-in provider and account ID for private workspaces. The owner can inspect usage and issue reports. Do not replace shared database rules wholesale. Run the live checks in [VERIFICATION.md](VERIFICATION.md).

## Local Firebase preview

Copy [firebase.example.json](../firebase88/firebase.example.json) to `firebase88/firebase.local.json`. Fill in the five web fields for a dedicated test project. Run `npm run build:pages` followed by `npm run start:pages`. Authorize the preview hostname on that test project if needed. This preview uses the configured service. Use `npm run test:firebase` for isolated synthetic testing.

The generated folder and the local settings file are ignored by Git. A nonempty `FIREBASE_WEB_CONFIG` environment variable takes precedence. Delete the local settings and unset that variable before rebuilding a guest-only preview. `npm start` always serves the checked-in guest build.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Only Guest options appear | Select **firebase** when deploying. Confirm the variable name and the most recent successful deployment. |
| Sign-in popup closes or fails | Allow popups for the site, check the authorized hostname and confirm the Google provider is enabled. |
| Signed in, changes missing | Confirm both devices show the same Google account, project and database. Check **My account** for paused sync, an offline device or a conflict. Back up before resolving. |
| Owner controls are missing | Check the verified email in your deployed rules privately. Keep the placeholder file in Git. |
| Old app opens | Close installed copies and reopen online from the new Pages URL. Check the V101 badge before testing. |

[Google sign-in](https://firebase.google.com/docs/auth/web/google-signin) · [Firebase web API keys](https://firebase.google.com/docs/projects/api-keys) · [Database rules](https://firebase.google.com/docs/database/security) · [Local database emulator](https://firebase.google.com/docs/emulator-suite/connect_rtdb)
