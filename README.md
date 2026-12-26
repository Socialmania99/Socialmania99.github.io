<div align="center">
  <a href="https://www.socialmania99.com/"><img src="assets/social-mania.webp" width="96" alt="Social Mania"></a>
  <h1>Social Mania · Portfolio</h1>
  <p><a href="https://www.socialmania99.com/"><strong>Visit Aero</strong></a> · <a href="https://www.socialmania99.com/classic/">Classic portfolio</a> · <a href="https://github.com/Socialmania99">GitHub profile</a></p>
</div>

This repository serves the interactive journey and both editions of my portfolio on GitHub Pages. Aero introduces my weekend projects and can help visitors choose between [Copyit](https://github.com/Socialmania99/copyit), [Archiv AI](https://github.com/Socialmania99/archiv-ai) and [Click Automator Pro](https://github.com/Socialmania99/click-automator-pro).

| Edition | Entry file | Visitor URL |
| --- | --- | --- |
| Journey | `index.html` | [www.socialmania99.com](https://www.socialmania99.com/) |
| Aero | `portfolio.html` | [Full portfolio](https://www.socialmania99.com/portfolio.html) |
| Classic | `classic/index.html` | [www.socialmania99.com/classic/](https://www.socialmania99.com/classic/) |

Choose sound or muted on entry. Scroll through the scenes, select a chapter in Index or use the left and right arrows. The side tab cycles through five lighting colors. Open **Visit full portfolio** for the complete product information, interactive Aero and customization.

On the Aero portfolio, use **Index** to jump between the six chapters or open Classic and Aero Studio. Use **Aero** in the Classic header to return. The edge markers on desktop follow the active chapter. Open a product preview and use the arrow controls or keyboard to move between the two dashboards.

## Explore the site

- **Play with Aero.** Click the robot to switch reactions, or open the grid for Goofy, Angry, Hungry, Coding, Music, Arcade, Love, Research, Dance, Dizzy, Nap, Blast off, Hello and Thinking. Surprise picks a different reaction. Each routine loops. Press Escape, use the square stop button or drag to spin.
- **Hear the reactions.** Each of the 14 reactions has its own short Web Audio sound. Click or tap the main robot or choose an action to hear it once. Automatic playback stays silent. The speaker below Aero mutes these effects. Set **Robot volume** in **Customize → Guide**. Ambient sound is separate and starts off.
- **Take the tour.** One small Aero moves along the page edge as you scroll down or up through About, Copyit, Archiv AI, Automation, Skills, Support and Contact. Tips tuck away while you scroll and close after a few seconds. Tap Aero to reopen the current tip, then tap again for another. The chat button keeps the project in context.
- **Move the guide.** Drag the small robot to pin it in the viewport. With the robot focused, arrow keys move it and Home returns it to the left. In **Customize → Guide**, select **Left** or **Right** to follow the page again, or **Cursor** to follow a mouse. On touch screens Cursor uses the left edge. Pin and position are saved in this browser when storage is available.
- **Mix a theme.** Open **Customize → Color** in the header. On smaller screens use the color ring or the mobile menu. Pick Prism, Arctic, Cherry, Chrome, Lagoon, Petal, Cobalt or Candy. Switch themes every 20s is on by default. Turn it off to hold your selection. Edit the three swatches beside Custom to make a gradient. Animate gradients controls the color movement within a theme.
- **Move the texture.** Click or tap the background to displace its grain. It gradually returns to its original position over five seconds. Under **Customize → Effects**, set the spread, return time (2–8 seconds), density and brightness. Preview grain movement shows how the current settings look.
- **Control movement.** In **Motion**, adjust Aero’s speed and hover distance, pointer and scroll parallax, and the orbiting symbols. The first automatic reaction starts after about seven seconds and changes every eight seconds. Picking a reaction manually keeps it looping. Use Cycle through reactions to start the automatic sequence again. The OS reduced-motion setting pauses continuous movement by default. Turn on Animate Aero or explicitly play a reaction to resume it.
- **Adjust the guide.** In **Guide**, change the robot size, flight motion, automatic tips, sound or floating chat button. **Start the tour** goes to About. **Reset all** restores settings and the guide position while keeping your chat history.
- **Send feedback.** The contact form prepares a GitHub issue for review. Posting is a separate action on GitHub. Leave private details out of public issues.

The live Three.js model moves individual joints. Browsers without WebGL 2 load a matching 36-frame sequence for idle and each reaction from `assets/motion/`. Keep that folder intact when uploading. Each animation downloads as needed. If you see an older layout, reload the page with `Ctrl + Shift + R`.

## Ask Aero

Use the floating chat button at the bottom right, the bubble below the robot or the chat icon at a tour stop. Try “What is Copyit?” followed by “What’s the shortcut?” Then try “Call me Alex” and “What do you remember about me?”

The guide can answer portfolio questions right away. **Helpful** increases the weight of a reply. **Skip this answer** discourages that reply. **Teach Aero** saves a corrected answer for matching questions. Matching uses words in common and the current project, so check the result when the phrasing changes.

### AI and memory

Aero opens without downloading any model weights. The product guide and Train Aero source index work locally. An already available browser model can generate answers when the cloud service is off. For general AI on phones and desktops, deploy the [Aero Worker](aero-backend/SETUP.md) and set the public endpoint in `aero-config.json`. The cloud service runs GPT-OSS 120B through Cloudflare Workers AI.

- In cloud mode, general questions and up to four recent cloud exchanges are processed by Cloudflare. Choose **Memory and AI → Use this device only** to stop cloud answers. The service receives excerpts of private documents only if you turn on passage sharing for this tab and request an explanation or summary.
- **Train Aero** accepts text PDFs, DOCX, PPTX, XLSX, TXT, Markdown, CSV, TSV and JSON. It retrieves relevant passages with citations, stores facts and learns from examples and corrections without changing the underlying model weights.
- **Memory off** hides saved history and private sources, and keeps new turns only in this tab. Browser storage can be cleared. Anyone sharing this browser profile can access local information. Avoid entering secrets.
- **Encrypted cloud backup** is opt-in. It includes up to 150 recent uncited conversation turns, chat facts and taught question-answer entries. It excludes file contents, pasted notes and cited answers. Backups expire 30 days after the last successful write. Save your recovery code privately. **Clear all** also requests deletion of any connected backup. A separate restored copy or an export stays until deleted separately.
- **Website export** prepares reviewed public text for `aero-knowledge.json`. Direct publishing is optional and restricted to the owner with a server-configured key. Every published lesson is public, including in Git history. No automatic publishing occurs.

## Local preview


For a quick preview, extract the complete ZIP and open the top-level `index.html` in a desktop browser. The local preview bundle runs Aero from a file and both switches use explicit HTML paths. Opening the HTML inside a ZIP viewer can prevent assets from loading. Classic uses external fonts and Three.js when available, with an animated fallback for the robot.

For normal browser storage and public knowledge loading, serve the site over localhost or HTTPS. From the directory containing the main `index.html`, start a static server with Python 3.

```sh
python -m http.server 8000
```

Open [Aero](http://localhost:8000/) and [Classic](http://localhost:8000/classic/) in a browser. On Windows, `py -m http.server 8000` also works. Serving over HTTP lets the browser load the JavaScript modules. No build step is required.

## Update GitHub Pages

1. Download a backup of the [website repository](https://github.com/Socialmania99/Socialmania99.github.io) from **Code → Download ZIP**.
2. Extract the new website ZIP. On [Upload files for the website](https://github.com/Socialmania99/Socialmania99.github.io/upload/main), drag the **contents** of the extracted folder into the root of `main`. Include all loose files and the `assets/`, `vendor/` and `classic/` folders. The root `index.html` is Aero.
3. Keep the existing `CNAME` containing `www.socialmania99.com` and all unrelated files. Merge folders. Review the changes, including both homepage files, then commit.
4. Check the [Pages deployment](https://github.com/Socialmania99/Socialmania99.github.io/actions). Keep the existing Pages source at `main` and `/(root)`. After deployment, visit both links at the top of this document. Test a reaction, the chat and the Classic link.
5. Update the [profile repository](https://github.com/Socialmania99/Socialmania99) separately with its profile README. The profile image uses an asset from this website.

To restore the previous homepage at the root, revert the website upload commit. Keep the domain file in place. The integrated Classic page uses relative paths to the shared logo and Aero, so keep it in its own folder.

## Source map

| Part | Files |
| --- | --- |
| Page, layout and responsive styles | `index.html`, `style.css`, `studio.css` |
| Scene, robot and expressions | `site.js`, `aero.js`, `gestures.js`, `expressions.js`, `anchors.js` |
| Light, color and grain | `customize.js`, `atmosphere.js`, `atmosphere.css`, `grain.js` |
| Tour, chat and inference | `tour.js`, `ask.js`, `memory.js`, `inference.js`, `aero-vault.js` |
| Graphics, fonts and renderer | `assets/`, `vendor/` |

The hosted site uses `site.js` and its modules directly. After JavaScript edits, regenerate the optional file preview bundle from the root using Node.js and esbuild.

```sh
npx esbuild@0.25.10 site.js --bundle --format=iife --target=es2022 --minify --legal-comments=inline --define:import.meta.url=document.baseURI --outfile=local-preview.js
```

Three.js ships with its [license](vendor/LICENSE.txt). The font licenses are included for [Inter](assets/inter-OFL.txt) and [Manrope](assets/manrope-OFL.txt). The optional AI models retain their own licenses.
