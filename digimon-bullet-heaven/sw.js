/* Digi Night: a do-nothing service worker (17z33). It's only here so phones offer "Install app" / "Add to
 * Home screen". It caches nothing, so the game is always the latest version from the server. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
