# Put VLSI Prep V101 on GitHub

The extracted **vlsi-prep** directory is the repository root. It contains `README.md`, `package.json`, `dist/` and the hidden `.github/` folder. Keep all of them together.

## 1. Preserve your current work

Your existing site stays online. Before moving, use **Settings → Backup & restore** there and keep the backup private. Save any recordings you want to keep separately. Never put a backup, recording, student record, employer file or service-account key in GitHub.

## 2. Push the source

Create [an empty repository](https://github.com/new) named **vlsi-prep** in your GitHub account. Leave the initial README, license and .gitignore options empty. Choose who may see your source. A public repository exposes your code and interview content.

Open a terminal **inside the extracted vlsi-prep directory**. Replace `YOUR_USERNAME` below with your GitHub username. Use Git or GitHub Desktop so the hidden workflow files are included. Uploading the ZIP as a single file will leave the workflows inactive.

```sh
git init -b main
git add .
git status --short
git commit -m "Release VLSI Prep V101"
git remote add origin https://github.com/YOUR_USERNAME/vlsi-prep.git
git push -u origin main
```

If you already have a repository with work in it, copy the extracted contents into a clean checkout on a new branch. Review changes before merging. Avoid force-pushing over your history.

Check the repository home. You should see the dashboard screenshot, the `dist` folder and `.github/workflows` at the top level. The **Verify VLSI Prep** workflow runs after the push.

## 3. Choose how students will use the site

| Mode | What to do |
| --- | --- |
| **firebase** | To keep Google sign-in and automatic sync, use the existing Firebase web app and database. Follow [the five-field setup](docs/FIREBASE.md) before deploying. |
| **guest** | No cloud setup is needed. Practice stays in that browser profile. Students can move work with Backup & restore. |

## 4. Publish the website when ready

1. Open the repository's **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source. Check the site's intended visibility before publishing.
2. Go to **Actions → Deploy Pages → Run workflow**. Select the default branch and choose **firebase** or **guest**. The menu defaults to guest each time.
3. Run the workflow. It verifies the app, builds a static site and uploads only the generated website. Open the URL in the completed deployment. A typical project URL is `https://YOUR_USERNAME.github.io/vlsi-prep/`.
4. Look for **V101** beside the logo. Open an interview, save a note and reload. Complete the [phone and laptop checks](docs/VERIFICATION.md) before inviting students.

A push runs checks. Publishing always requires the separate manual workflow. It does not deploy Firebase rules or change your existing hosted site. No personal access token needs to be added to the project.

## Keeping the site current

Edit the public app in `dist/`. When changing the Firebase client, first follow [the client rebuild steps](docs/VERIFICATION.md). Run `npm run build`, `npm run check` and `npm test`, commit your changes and push. Deploy again using the same mode. To roll back, revert the relevant commit, verify and redeploy.

If the browser still shows an older installation, close the site's open tabs and reopen it online. Export your data before clearing site storage.

[GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
