<div align="center">
  <a href="https://www.socialmania99.com/"><img src="assets/social-mania.webp" width="96" alt="Social Mania"></a>
  <h1>Social Mania · Portfolio</h1>
  <p><a href="https://www.socialmania99.com/"><strong>Visit Aero</strong></a> · <a href="https://www.socialmania99.com/classic/">Classic portfolio</a> · <a href="https://github.com/Socialmania99">GitHub profile</a></p>
</div>

This repository serves both editions of my portfolio on GitHub Pages. Aero introduces my weekend projects and can help visitors choose between [Copyit](https://github.com/Socialmania99/copyit), [Archiv AI](https://github.com/Socialmania99/archiv-ai) and [Click Automator Pro](https://github.com/Socialmania99/click-automator-pro).

| Edition | Entry file | Visitor URL |
| --- | --- | --- |
| Aero | `index.html` | [www.socialmania99.com](https://www.socialmania99.com/) |
| Classic | `classic/index.html` | [www.socialmania99.com/classic/](https://www.socialmania99.com/classic/) |

Use the two-arrow switch beside **Contact** in either header. Choose **Classic** to see the original design and **Aero** to come back. Small screens have an icon in the header and a labeled link in the menu. Both editions share the blue ribbon logo and remember the light or dark setting on the same website.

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

### Memory and privacy

Chat memory is on by default. The conversation, ratings and corrections are stored in IndexedDB for this site in the current browser profile. Anyone who shares the browser profile can see saved conversations. Avoid entering secrets.

- **Memory & AI** shows saved facts and corrections. **Load earlier messages** reveals older turns in groups of 28. The full local history stays available while browser storage permits.
- **Memory off** hides earlier saved conversations and keeps new turns in the current tab only. Switching back restores the saved conversation and discards the temporary one.
- **Export** downloads the current conversation and facts as JSON. **Clear all → Erase everything** removes chat history, facts and corrections for this site. Asking Aero to forget a fact leaves the original messages in the transcript.
- Clearing site data or using private browsing can remove history. Memory is separate on localhost, the private preview and the public domain. There is no account sync or shared training data.

Aero learns from local examples and selected conversation details. Its underlying model weights stay fixed. The guide uses a limited set of recent and relevant turns for each request. Repetition and factual mistakes are possible.

### Optional on-device generation

Open **Memory & AI** to check device support. A browser model that is already installed can start automatically. New downloads require a click. Depending on the browser, the available option may be a native language model, Qwen 2.5 1.5B with WebGPU and WebLLM, or Qwen 2.5 0.5B with WebAssembly and Transformers.js.

The CPU option needs roughly 550 MB of downloads. The WebGPU option can need 1–2 GB and the browser’s native model may need several GB. The browser can request model files again if caching is unavailable. External libraries and model files come from public hosts including jsDelivr and Hugging Face. Inference runs on the visitor’s device. The application sends no conversation to a hosted inference service and requires no API key.

A slow device, a restricted network or limited memory may prevent generation. The built-in portfolio guide remains usable. Use the stop button to cancel a long reply and check important details against the linked repositories.

## Run locally

For a quick preview, extract the complete ZIP and open the top-level `index.html` in a desktop browser. The local preview bundle runs Aero from a file and both switches use explicit HTML paths. Opening the HTML inside a ZIP viewer can prevent assets from loading. Classic uses external fonts and Three.js when available, with an animated fallback for the robot.

For normal browser storage and optional AI downloads, serve the site over localhost or HTTPS. From the directory containing the main `index.html`, start a static server with Python 3.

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
| Tour, chat and inference | `tour.js`, `ask.js`, `memory.js`, `inference.js`, `model-worker.js` |
| Graphics, fonts and renderer | `assets/`, `vendor/` |

The hosted site uses `site.js` and its modules directly. After JavaScript edits, regenerate the optional file preview bundle from the root using Node.js and esbuild.

```sh
npx esbuild@0.25.10 site.js --bundle --format=iife --target=es2022 --minify --legal-comments=inline --define:import.meta.url=document.baseURI --outfile=local-preview.js
```

Three.js ships with its [license](vendor/LICENSE.txt). The font licenses are included for [Inter](assets/inter-OFL.txt) and [Manrope](assets/manrope-OFL.txt). The optional AI models retain their own licenses.
