# Slime Time for Windows (the desktop app)

The app is a window onto your online game, so it always runs the newest build, and accounts, friends and online play work as in a browser. What it adds:

- **It uses the graphics card by itself.** On its first start it sets its own entry in Windows' graphics settings (Settings > System > Display > Graphics) to *High performance*, the same thing a player would click there, and restarts once. It also starts the browser engine with "use the high-performance GPU".
- Full screen with **F11**, reload with **F5**; links that leave the game open in the normal browser; a Retry page if the internet or the server is down.

## Build it (on your Windows PC)

1. Install **Node.js** (LTS) from https://nodejs.org if you don't have it.
2. Double-click **build-desktop.bat** (next to start-online.bat).
3. The first time, paste your game's address (your `.up.railway.app` address). It's saved in `desktop-app/config.json`.
4. It installs the build tools and makes `desktop-app/dist/Slime-Time-Setup.exe` (about 80-100 MB). A copy goes in `downloads/`.

If you ever change the game's address, edit `desktop-app/config.json` and build again. You only need to rebuild the app when the address changes or the app itself changes: game updates reach it automatically.

## Offer it on the main screen

The **Download app** button on the main screen appears once the server has an installer to give out. Two ways:

- **Recommended: a GitHub release.** In your digi-night repo on github.com, open **Releases**, **Draft a new release**, give it a tag (e.g. `app-1.0`), drag in `Slime-Time-Setup.exe`, **Publish**. Copy the file's link (right-click the file in the release, Copy link). In Railway, open your service, **Variables**, add `DOWNLOAD_URL` with that link. Redeploy. The button now downloads from GitHub. (GitHub doesn't take files over 100 MB in the code itself, and the installer is close to that, which is why it goes in a release.)
- **Local play:** `start-online.bat` serves the copy in `downloads/` on its own.

## What players see

Windows SmartScreen may warn about an app from an unknown publisher, because the installer isn't code-signed (that costs money each year). They click **More info**, then **Run anyway**. The download window in the game tells them this.
