# Aero Studio 4M pilot

This updates the existing Socialmania99.github.io project. The ZIP is an overlay. Keep the other site files, including knowledge.js and owner.html. Do not upload any private JSON or credentials to GitHub or the website.

## Windows PowerShell

Use Node.js 22.12+ or 24. Open PowerShell in the extracted folder containing aero-backend. Save the current Cloudflare deployment version and review the existing Worker bindings and variables before changing them. Use the Cloudflare account that owns socialmania99-aero.

1. In Firebase Authentication enable Email/Password, register the web app and authorize www.socialmania99.com, socialmania99.com and socialmania99.github.io. Copy the web project's projectId and apiKey. These two public identifiers are returned to the browser. Never use a service account key.
2. Run these commands once.

```powershell
node .\aero-backend\setup-4m.mjs init
notepad "$HOME\aero-pilot.json"
```

3. Enter FIREBASE_PROJECT_ID and FIREBASE_WEB_KEY. Save the generated AERO_ADMIN_KEY privately. Deployment replaces any existing admin key with this value. Keep it distinct from AERO_PUBLISH_KEY. Optional OpenRouter, OpenAI and fal keys enable additional services. Blank values are omitted and do not remove existing credentials. Do not sync or share the file.
4. For optional Razorpay test mode, supply test credentials, a separate webhook secret and three distinct monthly INR plans for Plus ₹199, Pro ₹499 and Ultra ₹999. Use https://socialmania99-aero.socialmania99.workers.dev/v1/razorpay for subscription events including subscription.charged and state changes. Leave all six fields empty to skip setup. The helper rejects live credentials. Check for previously enabled live billing in Cloudflare before deploying.
5. Validate locally, then authenticate and confirm the correct account.

```powershell
node .\aero-backend\setup-4m.mjs check
npx.cmd wrangler@4 login
npx.cmd wrangler@4 whoami
```

6. The next command updates the existing production Worker. It runs tests first and checks the live status afterward. It does not merge GitHub changes.

```powershell
node .\aero-backend\setup-4m.mjs deploy
```

7. Confirm status reports 4M, Firebase, AI and images. Check that owner publishing still works. If needed restore the prior Worker version and separately restore changed secrets. Merge the 4M branch into main once the Worker is ready. After Pages publishes, run `node .\aero-backend\verify-4m.mjs --live`.
8. At https://www.socialmania99.com/aero/admin.html unlock with the private admin key, then select Connections. Provider checks use read-only requests. A successful model list does not establish speech permissions or available funds. Firebase and fal checks are configuration only.
9. Verify sign-up, inbox verification, sign-in, cloud save and reopen with a test account. Keep pilot mode on, invite that account, choose small daily budgets and enable only intended services. Test each selected model with a short prompt. Provider calls may cost money. Test payment, webhook delivery, plan refresh and cancellation with Razorpay test credentials. Cancel test subscriptions before changing modes. Do not enable live payments until these checks and a billing review are complete.

## Offline checks

Run `node --test aero-backend/pilot.test.mjs` and `node aero-backend/verify-4m.mjs`. The first uses mocked provider responses. The second checks package integrity. Neither contacts live services.
