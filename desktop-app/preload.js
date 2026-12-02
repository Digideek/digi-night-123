/* The game can tell it's inside the app (it also sees "SlimeTimeDesktop" in the user agent). */
const { contextBridge } = require("electron");
contextBridge.exposeInMainWorld("dnDesktop", { app: true, platform: process.platform });
