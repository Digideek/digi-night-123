/* Digi Night: bug reports (17z33, Isaac). Players press "Report a bug" in the game (js/bug-report.js); the
 * report lands here, one small file each, beside the accounts (DATA_DIR / the Railway Volume, else ./data).
 *
 *   POST /api/bug            a report: what the player wrote, plus what the game was doing (JSON, small)
 *   GET  /bugs?key=...       the reports, newest first, as a page to read (BUG_KEY, a Railway variable)
 *   POST /api/bug/del        { key, id } removes one once it's dealt with
 * Without BUG_KEY set, the reports page only opens on the computer running the server (localhost).
 * At most 5 reports per 10 minutes from one address, and 2000 kept (the oldest go first). */
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var VOLUME = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || "";
var DIR = path.join(VOLUME || path.join(__dirname, "data"), "bugs");
var MAX_BODY = 64 * 1024, KEEP = 2000, RATE = 5, WINDOW = 10 * 60 * 1000, rate = {};

function ensure() { try { fs.mkdirSync(DIR, { recursive: true }); return true; } catch (e) { return false; } }
function send(res, code, body, type) { res.writeHead(code, { "Content-Type": type || "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); res.end(body); }
function ip(req) { return String(req.headers["x-forwarded-for"] || (req.socket && req.socket.remoteAddress) || "?").split(",")[0].trim(); }
function local(req) { var a = (req.socket && req.socket.remoteAddress) || ""; return !req.headers["x-forwarded-for"] && /^(::1|127\.|::ffff:127\.)/.test(a); }
function keyOk(req, key) { var K = process.env.BUG_KEY || ""; if (!K) return local(req); try { return key != null && crypto.timingSafeEqual(Buffer.from(sha(key)), Buffer.from(sha(K))); } catch (e) { return false; } }
function sha(s) { return crypto.createHash("sha256").update(String(s)).digest("hex"); }
function body(req, cb) {
  var n = 0, parts = [], done = false;
  req.on("data", function (c) { n += c.length; if (n > MAX_BODY) { done = true; cb(null); req.destroy(); } else parts.push(c); });
  req.on("end", function () { if (done) return; try { cb(JSON.parse(Buffer.concat(parts).toString("utf8"))); } catch (e) { cb(null); } });
  req.on("error", function () { if (!done) { done = true; cb(null); } });
}
function clip(v, n) { return String(v == null ? "" : v).slice(0, n); }
function list() {
  if (!ensure()) return [];
  return fs.readdirSync(DIR).filter(function (f) { return /^\d+-[a-f0-9]+\.json$/.test(f); }).sort().reverse();
}
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

function page(reports, key) {
  var h = "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Digi Night bug reports</title><style>" +
    "body{font:14px system-ui,sans-serif;background:#0b121c;color:#e8eef8;margin:0;padding:16px}h1{color:#ffd36a;font-size:22px}" +
    ".r{background:#141e33;border:1px solid #2a3a5e;border-radius:10px;padding:12px 14px;margin:0 0 12px}.r h2{margin:0 0 4px;font-size:15px;color:#fff}" +
    ".m{color:#8a9ac0;font-size:12px;margin-bottom:8px}.t{white-space:pre-wrap;background:#0b1424;border-radius:8px;padding:8px 10px;margin:6px 0}" +
    "details{margin-top:6px}summary{cursor:pointer;color:#7cf0c0}pre{white-space:pre-wrap;font-size:11px;color:#c8d2e8;background:#0b1424;padding:8px;border-radius:8px;overflow:auto}" +
    ".e{color:#ff9a8a}button{background:#3a1a1a;color:#ffb0a0;border:1px solid #ff7a5a;border-radius:6px;padding:4px 10px;cursor:pointer;float:right}</style></head><body>" +
    "<h1>Digi Night bug reports (" + reports.length + ")</h1>";
  if (!reports.length) h += "<p>No reports. Nice.</p>";
  reports.forEach(function (r) {
    var c = r.ctx || {};
    h += "<div class='r' id='" + esc(r.id) + "'><button onclick=\"del('" + esc(r.id) + "')\">Done</button><h2>" + esc(r.name || "Someone") + "</h2>" +
      "<div class='m'>" + esc(new Date(r.at).toLocaleString()) + "  ·  " + esc(c.build || "") + "  ·  " + esc(c.where || "") + (c.device ? "  ·  " + esc(c.device) : "") + "</div>" +
      "<div class='t'>" + esc(r.text || "(no words)") + "</div>" +
      ((c.errors && c.errors.length) ? "<div class='e'>" + c.errors.length + " error" + (c.errors.length > 1 ? "s" : "") + ": " + esc(c.errors[c.errors.length - 1].msg) + "</div>" : "") +
      "<details><summary>Everything the game sent</summary><pre>" + esc(JSON.stringify(c, null, 2)) + "</pre></details></div>";
  });
  h += "<script>function del(id){fetch('api/bug/del',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id,key:" + JSON.stringify(key || "") + "})}).then(function(r){if(r.ok){var e=document.getElementById(id);if(e)e.remove();}})}</script></body></html>";
  return h;
}

function handle(req, res, rel, query) {
  if (rel === "api/bug" && req.method === "POST") {
    var who = ip(req), t = Date.now(), r = rate[who] || (rate[who] = []);
    while (r.length && t - r[0] > WINDOW) r.shift();
    if (r.length >= RATE) { send(res, 429, JSON.stringify({ ok: false, reason: "Too many reports for now. Try again in a few minutes." })); return true; }
    body(req, function (b) {
      if (!b || typeof b !== "object") return send(res, 400, JSON.stringify({ ok: false, reason: "That report didn't come through." }));
      if (!ensure()) return send(res, 500, JSON.stringify({ ok: false, reason: "The server can't keep reports right now." }));
      r.push(t);
      var id = t + "-" + crypto.randomBytes(4).toString("hex");
      var rep = { id: id, at: t, name: clip(b.name, 24), text: clip(b.text, 3000), ctx: b.ctx && typeof b.ctx === "object" ? b.ctx : {} };
      var s = JSON.stringify(rep);
      if (s.length > MAX_BODY) { rep.ctx = { trimmed: true, build: clip(rep.ctx.build, 60) }; s = JSON.stringify(rep); }
      try { fs.writeFileSync(path.join(DIR, id + ".json"), s); } catch (e) { return send(res, 500, JSON.stringify({ ok: false, reason: "The server can't keep reports right now." })); }
      var all = list(); for (var i = KEEP; i < all.length; i++) { try { fs.unlinkSync(path.join(DIR, all[i])); } catch (e) {} }
      console.log("[bug] report " + id + " from " + (rep.name || "someone") + ": " + rep.text.slice(0, 80).replace(/\s+/g, " "));
      send(res, 200, JSON.stringify({ ok: true, id: id }));
    });
    return true;
  }
  if (rel === "api/bug/del" && req.method === "POST") {
    body(req, function (b) {
      if (!b || !keyOk(req, b.key)) return send(res, 403, JSON.stringify({ ok: false }));
      var id = String(b.id || ""); if (!/^\d+-[a-f0-9]+$/.test(id)) return send(res, 400, JSON.stringify({ ok: false }));
      try { fs.unlinkSync(path.join(DIR, id + ".json")); } catch (e) {}
      send(res, 200, JSON.stringify({ ok: true }));
    });
    return true;
  }
  if (rel === "bugs" && req.method === "GET") {
    var key = (query.match(/(?:^|&)key=([^&]*)/) || [])[1]; try { key = key ? decodeURIComponent(key) : null; } catch (e) { key = null; }
    if (!keyOk(req, key)) { send(res, 403, "Add ?key=YOUR_BUG_KEY to the address (set BUG_KEY in Railway's Variables).", "text/plain; charset=utf-8"); return true; }
    var reps = list().slice(0, 300).map(function (f) { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch (e) { return null; } }).filter(Boolean);
    send(res, 200, page(reps, key), "text/html; charset=utf-8");
    return true;
  }
  return false;
}
module.exports = { handle: handle, dir: DIR, persistent: !!VOLUME };
