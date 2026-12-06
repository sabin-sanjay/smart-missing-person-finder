# tools/ — helper code used while building Seen

None of this runs inside the app. These are the extra scripts that were used to
**make, test and design** it, kept here so nothing is lost.

| Folder | What it is |
|---|---|
| `browser-tests/` | Scripts that open the app in Microsoft Edge (Playwright), click through pages and take screenshots: smoke test, offline test, accessibility, safety card, posters, PDF, colours. Also `crystal.js` (the 4K liquid-crystal logo) and `seen-logo.js`. |
| `logo-design/` | Every logo idea that was drawn (colour rounds, black-and-white "hidden image" rounds) and `gallery/` which built the logo options page. |
| `one-time-patches/` | Small Python scripts that each made one big change to the app's code once (new design, translations, pets, tabs…). Already applied — kept as history. |
| `backend-tests/` | End-to-end tests for the backend (alerts, face matching) and the old Hugging Face deploy script. |
| `image-tools/` | Photo shrinking test (fast uploads on slow internet). |
| `old-address-redirect-v1/` | The first forward: old `missing-person-finder` address → the app. (The newer lumen → seen forward is in `docs/old-address-redirect/`.) |
| `slides-preview/` | Screenshot helper for the project presentation slides. |

## How to run a browser test

```
cd tools/browser-tests
npm install
node smoke.js
```

Some scripts still point at the temporary folder they were written in; change the
path at the top of the file if needed.

**No passwords or secret keys are stored in these files.** Scripts that need a
login (like `shoot.js`) ask for the email and password when you run them.
