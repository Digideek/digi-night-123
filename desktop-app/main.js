/* Slime Time desktop app (17z33, Isaac: "make it downloadable ... so it uses the graphics card on other people's
 * computers instead of the poor one").
 *
 * The app is a window onto the live game (config.json "url": your Railway address), so it's always the newest
 * build and accounts, friends and online play work exactly as in a browser. What it adds is the graphics card:
 *   1. Windows keeps a per-program graphics setting (Settings > System > Display > Graphics). On its first run
 *      the app sets its own entry to "High performance", the same thing a player would click there, then
 *      restarts itself once so Windows applies it.
 *   2. It starts Chromium with --force_high_performance_gpu (use the discrete card when there are two) and lets
 *      it use the card even for drivers on the browser's block list.
 * Also: full-screen with F11, links that leave the game open in the normal browser, and a friendly page with a
 * Retry button when the internet or the server is down. */
const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("path");
const fs = require("fs");
const { execFile } = require("child_process");

let CONFIG = { url: "" };
try { CONFIG = Object.assign(CONFIG, JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"))); } catch (e) {}
const GAME_URL = String(CONFIG.url || "").replace(/\/+$/, "") + "/";

/* the graphics card, part 2: these must be set before the app is ready */
app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("disable-background-timer-throttling");   /* online play keeps ticking when the window is behind another */
app.commandLine.appendSwitch("disable-renderer-backgrounding");

if (!app.requestSingleInstanceLock()) { app.quit(); }

/* the graphics card, part 1: Windows' own per-program preference, set once (HKCU, no admin needed) */
function preferGpu(done) {
  if (process.platform !== "win32" || !app.isPackaged) return done(false);
  const exe = process.execPath, key = "HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences";
  execFile("reg", ["query", key, "/v", exe], { windowsHide: true }, (err, out) => {
    if (!err && /GpuPreference=2;/.test(String(out))) return done(false);          /* already set */
    execFile("reg", ["add", key, "/v", exe, "/t", "REG_SZ", "/d", "GpuPreference=2;", "/f"], { windowsHide: true }, (err2) => done(!err2));
  });
}

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 820, minWidth: 900, minHeight: 560, backgroundColor: "#05060e", show: false,
    title: "Slime Time", icon: path.join(__dirname, "build", "icon.png"), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false }
  });
  Menu.setApplicationMenu(null);
  win.webContents.setUserAgent(win.webContents.getUserAgent() + " SlimeTimeDesktop/" + app.getVersion());
  win.once("ready-to-show", () => win.show());
  /* links that leave the game (GitHub, settings pages, anything else) open outside */
  const own = (u) => { try { return GAME_URL && new URL(u).origin === new URL(GAME_URL).origin; } catch (e) { return false; } };
  win.webContents.setWindowOpenHandler(({ url }) => { if (!own(url)) shell.openExternal(url); return { action: own(url) ? "allow" : "deny" }; });
  win.webContents.on("will-navigate", (ev, url) => { if (!own(url) && !/^file:/.test(url)) { ev.preventDefault(); shell.openExternal(url); } });
  /* no internet, or the server is asleep: a page with Retry */
  win.webContents.on("did-fail-load", (ev, code, desc, url, main) => {
    if (!main || code === -3) return;                                                /* -3: a load that was replaced, not a failure */
    win.loadFile(path.join(__dirname, "offline.html"), { query: { url: GAME_URL, why: desc || String(code) } });
  });
  win.webContents.on("before-input-event", (ev, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11") { win.setFullScreen(!win.isFullScreen()); ev.preventDefault(); }
    else if (input.key === "F5" || (input.control && input.key.toLowerCase() === "r")) { win.webContents.reload(); ev.preventDefault(); }
  });
  if (!CONFIG.url) win.loadFile(path.join(__dirname, "offline.html"), { query: { url: "", why: "This copy of the app wasn't given the game's address (config.json)." } });
  else win.loadURL(GAME_URL);
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  preferGpu((changed) => {
    /* Windows applies a program's graphics setting when it starts: restart once so it takes */
    if (changed) { app.relaunch(); return app.exit(0); }   /* next start finds it set, so this happens once */
    createWindow();
  });
});
app.on("window-all-closed", () => app.quit());
