# Baby's Closet

See what fits your baby, and when. An offline web app: https://khanappsdev.github.io/babys-closet/

Everything is saved on the phone. There is no server, account, or database.

## Publishing an update

1. Change the files.
2. In `version.json`, raise `version` and add an entry at the top of `changes` saying what's new. People see this list before they update.
3. Put the same version number in the `version` tag near the top of `index.html`. They must match.
4. If you added a file, list it under `files` in `version.json`.
5. Commit to `main`.

The app never looks for updates by itself. When someone taps "Check for updates", it fetches `version.json`, shows what's new, and asks before updating. Saved closets are kept.

(Browsers may, on their own, re-check the small `sw.js` file that makes the app work offline. That is built into the browser, carries nothing about the closet, and does not change the version on the phone.)

Share codes store clothes types, colors, patterns, and sizes by position. Only add to the end of those lists in `data.js` and `motifs.js`; never reorder or remove.

Third-party credits are in `THIRD-PARTY.txt`.
