# Socialmania99 • Aero AI setup

**Visitors open the chat and type.** The owner connects the cloud model once. GitHub Pages serves the website and reviewed knowledge. A Cloudflare Worker runs GPT-OSS 120B and handles optional encrypted backups. The source for both stays in the website repository.

The download is unconnected. No account, keys, example conversations or research documents are bundled. You can preview the built-in guide, training tools and all 14 reactions without deployment.

## 1. Fix sign-in on Windows

If you already extracted the website, keep using that folder. The login repair ZIP contains only this guide and the replacement setup script. It preserves the website, Worker code and endpoint settings.

1. If the old login is waiting in PowerShell, press **Ctrl+C** once. Close the failed localhost tab. Start a fresh authorization each time. Keep your callback URLs and login codes private.
2. Extract **Aero-Windows-Login-Fix.zip**. Copy its **aero-backend** folder into the website folder next to **index.html**. Merge the folders and replace just **setup.mjs** and **SETUP.md**. Keep **check.mjs**, **worker.mjs** and **wrangler.jsonc**. Avoid nesting a second aero-backend folder.
3. Open the website folder in File Explorer. Type **powershell** in its address bar and press Enter. Run only this command.

```powershell
node .\aero-backend\setup.mjs
```

The updated installer checks the backend locally, checks your Wrangler session and opens device login only when required. Compare the code shown by Cloudflare with the one from this terminal. Keep the terminal open until sign-in succeeds. If the browser does not open, use the [Cloudflare device page](https://dash.cloudflare.com/oauth2/device) and the fresh code printed in PowerShell. Start again if the code expires.

The script displays the active Cloudflare account before deployment. Check it carefully. Type **Yes** and press Enter to deploy or update **socialmania99-aero**. The installer accepts **Yes**, **YES** and **yes**. Any other answer cancels deployment. If you have a different Worker with the same name, cancel.

To check sign-in alone, you can run `node .\aero-backend\setup.mjs --login-only`. This skips deployment and AI usage. You can then run the normal setup command when ready.

### Manual recovery using the original installer

Use [Node.js 24 LTS](https://nodejs.org/en/download), npm and your [Cloudflare account](https://dash.cloudflare.com/). Use the original website folder, run each command separately and wait for the prompt to return after each one. Stop if a check fails.

1. Run `node .\aero-backend\check.mjs`.
2. Run `npx --yes wrangler@4 login --device`. Wait for **Successfully logged in**.
3. Run `npx --yes wrangler@4 whoami`. Check that it shows your account.
4. Run `node .\aero-backend\setup.mjs`. In the old installer, type **YES** in uppercase.

[Cloudflare device login](https://developers.cloudflare.com/workers/wrangler/commands/general/#use-wrangler-login-without-a-local-callback-server) bypasses the local callback on port 8976. You can leave the firewall and browser security settings in place. No API token is needed for this login.

The setup copies two Worker files to a temporary directory and runs Wrangler there. It then checks the allowed website origin, writes and deletes a disposable memory record and tests a real AI answer. This uses one AI request. Cloudflare quotas and possible charges apply. The initial limits are 8 AI requests per minute per IP per Cloudflare location, 100 AI requests and 500 backup writes per UTC day across the app. They are request limits, not a financial guarantee. Review [usage and pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/).

**Wait for the Ready message.** The script writes your verified public Worker URL into `aero-config.json`. The script does not change GitHub.

### If the Worker deployed but the connection check failed

Copy your actual production URL from Cloudflare. Replace the example in this command.

```bat
node aero-backend/setup.mjs --connect https://socialmania99-aero.YOUR-SUBDOMAIN.workers.dev
```

This checks the existing Worker without redeploying. If a new Workers subdomain needs time to activate, retry after activation. To recheck a previously configured folder, run `node aero-backend/setup.mjs --check`. Each check uses one live AI request if the service and storage are available.

## 2. Upload to GitHub Pages

1. Open [Upload files to the website repository](https://github.com/Socialmania99/Socialmania99.github.io/upload/main).
2. For first installation, drag the **17 loose files and the entire aero-backend folder** from your configured website into the repository root. The table below identifies the exact files to select from the Full folder. If you already installed the AI update, upload the updated configuration and two repaired backend files only. Check that the folder has its five files. Upload the extracted contents, leaving the ZIP and its outer folder on your computer.
3. Confirm that `aero-config.json` contains only the public Worker address. If you have already published custom lessons, keep your populated `aero-knowledge.json` instead of replacing it with the empty starter provided here.
4. Use the commit message `Connect Aero AI, training and optional private memory` and commit to `main`. If your branch requires review, open and merge a pull request.
5. Check [Pages deployment](https://github.com/Socialmania99/Socialmania99.github.io/actions). Then open [Socialmania99](https://www.socialmania99.com/), press **Ctrl + F5** and open **Ask Aero**.

**Delete nothing.** Preserve `assets/`, `classic/`, `vendor/`, `CNAME`, hidden project files and all other unrelated files. The upload replaces the previous model downloader with an inactive file. Your profile repository is separate.

| Change | Files |
| --- | --- |
| Replace nine top-level files | `README.md`, `index.html`, `site.js`, `studio.css`, `ask.js`, `memory.js`, `inference.js`, `local-preview.js`, `model-worker.js` |
| Add eight top-level files | `aero-config.json`, `aero-knowledge.json`, `aero-vault.js`, `aero-pdf.js`, `aero-pdf-LICENSE.txt`, `knowledge.js`, `training.js`, `read-sources.js` |
| Add five backend files | `aero-backend/worker.mjs`, `wrangler.jsonc`, `setup.mjs`, `check.mjs` and `SETUP.md` inside the same folder |

The complete ZIP is a 144-file website copy. Use it for a clean installation or offline preview. If you use that copy for a new deployment, run setup from its own root. Keep your configured endpoint and reviewed lessons on future updates.

## 3. Check the finished site

| What to try | Expected result |
| --- | --- |
| Open Ask Aero | The header shows **GPT-OSS 120B** when the Worker is connected. No model installer appears. |
| Ask “Explain why the sky looks blue in two sentences.” | A generated answer with a Cloud AI label confirms actual generation. A header alone only confirms service configuration. |
| Send “Remember that Nova launches in April.” Refresh. Ask “When will Nova launch?” | Aero recalls April from local memory. |
| Open **Train Aero → Add research files** and select a text PDF. Choose **Ask about this** and send “Summarize this file”. | Aero shows source passages and page references. An image-only scan needs OCR first. |
| Open the sliders icon → **Use this device only** | Cloud questions and automatic backup writes pause. An existing supported browser model can answer on the device. The guide and source search remain available on other browsers. |

Questions requiring general AI and up to four prior cloud exchanges go to Cloudflare while cloud answering is on. Product navigation, exact lessons, fact recall and document search can work locally. The cloud model receives matching private passages only after the user enables excerpt sharing for this tab and asks for a supported explanation or summary. Text manually pasted into a general cloud question is part of that question.

## 4. Save and restore private memory

Open **Ask Aero → sliders icon → Encrypted cloud backup → Enable backup**. Keep local memory on. Wait for a successful save, select **Show recovery code** and store the code in a password manager. Never send this code in chat. Anyone with access to that code or the browser profile may access the backup.

- The browser encrypts the backup with AES-GCM before upload. A separate derived token addresses the private record. The Worker receives encrypted snapshots. The model still receives ordinary cloud questions in readable form.
- Automatic backup includes chat facts, manually taught Q&As and up to 150 recent uncited turns with corrections. It excludes uploaded files, notes and cited replies. The snapshot limit is 336,000 bytes before encryption. A failed save shows a message and preserves your local data. Keep a separate private source export for files.
- Backups expire 30 days after the most recent successful save. After a change, wait for the save or choose **Save now**. One active browser should write each backup. Conflicting updates are rejected.
- On an empty profile, open the same website, paste your recovery code into **Restore a copy on an empty device**, then select **Restore copy**. This creates a separate local copy. It does not continuously synchronize devices. Turn on a new backup there if you want that device to save future changes.
- **Delete backup** removes the connected cloud record. **Clear all** removes local conversations and sources and attempts to remove the connected backup. Check for any retry message before clearing browser storage. Downloads, restored copies and previously published material remain separate.
- Use the same website address and browser profile. Incognito mode and clearing site data can lose local records and recovery keys. Keep the code somewhere safe.

## 5. Teach Aero for all visitors

By default, a visitor trains only their own Aero. Simple declarative facts can be saved automatically. Use **Teach Aero** below a reply to correct it, or **Train Aero → Teach a reply** to create a reusable question and answer. For public sharing, add a separate approved Q&A. Avoid copying private research into public answers.

**Default publishing without secrets**

1. Choose **Train Aero → Back up or share knowledge → Website export**.
2. Review all selected names and their full extracted text. Keep the previously published sources you want to retain checked. Confirm the review and choose **Export website file**.
3. Upload just the exported `aero-knowledge.json` to the website root and commit. After Pages deploys, reload in a separate browser and test your answer. This file is public, including in Git history.

The Worker refreshes its example index from the public Pages file. It matches up to 1,000 approved question-answer pairs in files up to 800,000 bytes, with a short cache of up to three minutes per Worker instance. The browser also indexes text sources. This adapts answers using examples and retrieval. The model's weights stay fixed. No visitor chats train the shared knowledge automatically.

**Optional direct publishing from the site**

Skip this if you prefer the file upload above. Direct publishing grants the Worker permission to write to your website repository.

1. Create a [fine-grained GitHub token](https://github.com/settings/personal-access-tokens/new) with a short expiration, only the `Socialmania99.github.io` repository selected and **Contents → Read and write**. Store it privately. The integration only targets the public knowledge file on `main`. The GitHub permission itself is broader than one file.
2. Generate a separate random publishing key of at least 32 characters using a password manager. Use letters and digits. Store it privately.
3. In [Cloudflare](https://dash.cloudflare.com/), open the deployed Worker and add two **Secret** values in **Settings → Variables and Secrets**. Use `GITHUB_CONTENTS_TOKEN` for the GitHub token and `AERO_PUBLISH_KEY` for the random publishing key. Deploy the updated settings. Never place either in public files.
4. Reload your own website and review the **Website export** selection. Open **Publish as website owner**. Enter only the separate publishing key and confirm. The backend checks that the public version still matches GitHub and rejects stale updates. Upload manually if branch protection blocks direct writes, the file is over 700,000 bytes, or the website data has changed.
5. Only the approved website file is published. Your chats, backup and recovery code are excluded. Remove the Worker secrets and revoke the GitHub token to disable this option.

## Troubleshooting

- **Built-in guide only** — Verify the configured [public endpoint file](https://www.socialmania99.com/aero-config.json), check for an active internet connection and choose **Use cloud AI** or **Reconnect** in the sliders panel. A double-clicked local HTML file intentionally skips the backend.
- **AI limit reached** — Let the minute limit reset or check your Cloudflare usage. Global request limits reset at midnight UTC. Changing the caps in `wrangler.jsonc` requires a new Worker deployment. Origin checks and rate limits reduce misuse but a public assistant remains accessible. Monitor usage and add an abuse challenge if needed.
- **Updating Worker code** — GitHub Pages publishes static files. After changing backend code, run the setup command again to deploy it. Re-upload the configuration only if the URL changed. Ordinary lessons use the public JSON file without a backend redeploy.
- **Rollback** — Revert the website update commit to restore the previous site. Delete any connected cloud backups first if needed. Disable the separate Worker in Cloudflare to stop online inference. Never commit credentials, chat exports, backup codes, local configuration folders or personal files.

## References

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Workers AI](https://developers.cloudflare.com/workers-ai/models/gpt-oss-120b/) · [Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/) · [Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/) · [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [GitHub repository contents](https://docs.github.com/en/rest/repos/contents)
