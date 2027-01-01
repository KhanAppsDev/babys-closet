# Baby's Closet

See what fits your baby, and when. An offline web app: https://khanappsdev.github.io/babys-closet/

Everything is saved on the phone. There is no server, account, or database.

## Publishing an update

1. Change the files.
2. Raise the version number in **both** `version.json` and the `version` tag near the top of `index.html`. They must match.
3. If you added a file, list it in `version.json`.
4. Commit to `main`.

Phones check `version.json` each time the app comes on screen and download the new version in the background. A bar then offers a Refresh button; otherwise the app switches the next time it starts. Saved closets are kept.

Share codes store clothes types, colors, patterns, and sizes by position. Only add to the end of those lists in `data.js` and `motifs.js`; never reorder or remove.

Third-party credits are in `THIRD-PARTY.txt`.
