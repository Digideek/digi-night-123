/* The Shop, real money (Dec 1): accessories and skins. Part of host-game.js, only where accounts are on.
 *
 *   POST /api/shop/catalog    { token? }         -> { ok, live, currency, items: [{ id, cents }], owned: [ids] }
 *   POST /api/shop/checkout   { token, item }    -> { ok, url }     the buyer is sent to Stripe's own payment page
 *   POST /api/shop/webhook    (from Stripe)      -> { ok }          Stripe tells us a payment went through
 *
 * How a purchase goes:
 *   1. A signed-in player presses Buy. We ask Stripe for a Checkout page for that ONE item at OUR price
 *      (slime-time/js/store-catalog.js) and send the player there. No card detail ever touches this server.
 *   2. Stripe calls /api/shop/webhook when the payment is complete. We check Stripe's signature on the message,
 *      then write the item into the account's file (`owned`). That, and only that, is what makes it theirs.
 *   3. The player lands back on the game; it asks /catalog and finds it in `owned`.
 *
 * To switch it on (HOSTING.md): set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on the host, and in the Stripe
 * dashboard add a webhook to https://<the game>/api/shop/webhook for "checkout.session.completed" (and
 * "checkout.session.async_payment_succeeded"). Without both keys the shop shows what there is but sells nothing.
 * Refunds are made in the Stripe dashboard; a "charge.refunded" message takes the item back.
 */
"use strict";
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
var https = require("https");
var CATALOG = require("./slime-time/js/store-catalog.js");

var MAX_BODY = 256 * 1024, TOLERANCE = 5 * 60;
var accounts = null;
var cfg = { secret: process.env.STRIPE_SECRET_KEY || "", whsec: process.env.STRIPE_WEBHOOK_SECRET || "", request: stripeRequest, now: function () { return Date.now(); } };

function live() { return !!(cfg.secret && cfg.whsec && accounts); }
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } }
function writeJson(f, o) { var tmp = f + "." + crypto.randomBytes(4).toString("hex") + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(o)); fs.renameSync(tmp, f); }
function accFile(key) { return path.join(accounts.dir, key + ".json"); }
function ownedOf(acc) { return Object.keys((acc && acc.owned) || {}); }

/* one call to Stripe's API (form-encoded, as it wants) */
function stripeRequest(pathname, form, secret) {
  return new Promise(function (resolve, reject) {
    var body = Object.keys(form).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(form[k]); }).join("&");
    var req = https.request({ host: "api.stripe.com", path: pathname, method: "POST", timeout: 15000,
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) } }, function (res) {
      var chunks = [];
      res.on("data", function (c) { chunks.push(c); });
      res.on("end", function () {
        var j = null; try { j = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch (e) {}
        if (res.statusCode >= 200 && res.statusCode < 300 && j) resolve(j); else reject(new Error((j && j.error && j.error.message) || ("Stripe said " + res.statusCode)));
      });
    });
    req.on("timeout", function () { req.destroy(new Error("Stripe did not answer")); });
    req.on("error", reject);
    req.end(body);
  });
}
/* is this message really from Stripe? Its header is "t=<time>,v1=<HMAC-SHA256 of 't.body' with our webhook secret>" */
function signedOk(raw, header) {
  var t = null, sigs = [], want, i, a, b;
  String(header || "").split(",").forEach(function (p) { var kv = p.split("="); if (kv[0] === "t") t = kv[1]; else if (kv[0] === "v1") sigs.push(kv[1]); });
  if (!t || !sigs.length || !cfg.whsec) return false;
  if (Math.abs(cfg.now() / 1000 - (+t || 0)) > TOLERANCE) return false;
  want = crypto.createHmac("sha256", cfg.whsec).update(t + "." + raw).digest("hex");
  for (i = 0; i < sigs.length; i++) {
    a = Buffer.from(want, "utf8"); b = Buffer.from(String(sigs[i]), "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }
  return false;
}
function baseUrl(req) {
  var h = req.headers || {}, proto = String(h["x-forwarded-proto"] || "").split(",")[0].trim() || ((req.socket && req.socket.encrypted) ? "https" : "http");
  var host = String(h["x-forwarded-host"] || h.host || "").split(",")[0].trim();
  return /^[A-Za-z0-9.:\-\[\]]+$/.test(host) ? proto + "://" + host : "";
}
/* the payment is in: it is theirs. Safe to be told twice. */
function grant(key, itemId, ref) {
  var acc, f;
  if (!/^[a-z0-9+_-]+$/.test(String(key || "")) || !CATALOG.byId[itemId]) return false;
  f = accFile(key); acc = readJson(f);
  if (!acc) return false;
  acc.owned = acc.owned || {}; acc.orders = acc.orders || {};
  if (acc.orders[ref]) return true;
  acc.owned[itemId] = { at: cfg.now(), ref: ref };
  acc.orders[ref] = { item: itemId, at: cfg.now() };
  writeJson(f, acc);
  return true;
}
function revoke(key, ref) {
  var acc, f, o;
  if (!/^[a-z0-9+_-]+$/.test(String(key || ""))) return false;
  f = accFile(key); acc = readJson(f); o = acc && acc.orders && acc.orders[ref];
  if (!o || o.refunded) return false;
  o.refunded = cfg.now();
  if (acc.owned && acc.owned[o.item] && acc.owned[o.item].ref === ref) delete acc.owned[o.item];
  writeJson(f, acc);
  return true;
}

var OPS = {
  catalog: function (b) {
    var acc = b.token ? accounts._byToken(b.token) : null;
    return Promise.resolve([200, { ok: true, live: live(), signedIn: !!acc, currency: CATALOG.currency,
      items: CATALOG.items.map(function (it) { return { id: it.id, cents: it.cents }; }), owned: ownedOf(acc) }]);
  },
  checkout: function (b, req) {
    var acc = accounts._byToken(b.token), it = CATALOG.byId[String(b.item || "")], base = baseUrl(req), form;
    if (!acc) return Promise.resolve([401, { reason: "Sign in to buy." }]);
    if (!it) return Promise.resolve([400, { reason: "That is not for sale." }]);
    if (acc.owned && acc.owned[it.id]) return Promise.resolve([409, { reason: "You already own that one." }]);
    if (!live()) return Promise.resolve([503, { reason: "The shop is not open yet." }]);
    if (!base) return Promise.resolve([400, { reason: "Bad request" }]);
    form = {
      mode: "payment",
      "line_items[0][quantity]": 1,
      "line_items[0][price_data][currency]": CATALOG.currency,
      "line_items[0][price_data][unit_amount]": it.cents,
      "line_items[0][price_data][product_data][name]": "Slime Time: " + it.name,
      client_reference_id: acc.key,
      "metadata[account]": acc.key, "metadata[item]": it.id,
      "payment_intent_data[metadata][account]": acc.key, "payment_intent_data[metadata][item]": it.id,
      success_url: base + "/?shop=thanks", cancel_url: base + "/?shop=back"
    };
    return cfg.request("/v1/checkout/sessions", form, cfg.secret).then(function (s) {
      if (!s || !s.url) return [502, { reason: "The payment page could not be opened." }];
      return [200, { ok: true, url: s.url }];
    }, function () { return [502, { reason: "The payment page could not be opened. Try again in a moment." }]; });
  }
};
function webhook(raw, header) {
  var ev, o, md;
  if (!live()) return [503, { reason: "off" }];
  if (!signedOk(raw, header)) return [400, { reason: "bad signature" }];
  try { ev = JSON.parse(raw); } catch (e) { return [400, { reason: "bad body" }]; }
  o = ev && ev.data && ev.data.object; md = (o && o.metadata) || {};
  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    /* paid in full, for the price we set: only then */
    var it = CATALOG.byId[md.item];
    if (o && o.payment_status === "paid" && it && o.amount_total === it.cents && String(o.currency || "").toLowerCase() === CATALOG.currency && md.account) {
      grant(md.account, md.item, String(o.payment_intent || o.id));
    }
  } else if (ev.type === "charge.refunded") {
    if (o && o.refunded && md.account) revoke(md.account, String(o.payment_intent || ""));
  }
  return [200, { ok: true }];
}

function reply(res, code, obj) {
  var body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}
/* true if it was a shop request (and has been, or will be, answered) */
function handle(req, res, rel) {
  var m = /^api\/shop\/([a-z]+)$/.exec(rel), chunks = [], size = 0, done = false;
  if (!m) return false;
  if (req.method !== "POST" || !(OPS[m[1]] || m[1] === "webhook") || !accounts) { reply(res, 405, { reason: "Not allowed" }); return true; }
  req.on("data", function (c) {
    if (done) return;
    size += c.length;
    if (size > MAX_BODY) { done = true; reply(res, 413, { reason: "Too big" }); req.destroy(); return; }
    chunks.push(c);
  });
  req.on("end", function () {
    var raw, b, out;
    if (done) return;
    done = true;
    raw = Buffer.concat(chunks).toString("utf8");
    if (m[1] === "webhook") { try { out = webhook(raw, req.headers["stripe-signature"]); } catch (e0) { out = [500, { reason: "Server error" }]; } return reply(res, out[0], out[1]); }
    try { b = JSON.parse(raw || "{}"); } catch (e) { return reply(res, 400, { reason: "Bad request" }); }
    if (!b || typeof b !== "object") return reply(res, 400, { reason: "Bad request" });
    Promise.resolve().then(function () { return OPS[m[1]](b, req); }).then(function (o) { reply(res, o[0], o[1]); }, function () { reply(res, 500, { reason: "Server error" }); });
  });
  req.on("error", function () {});
  return true;
}

module.exports = { handle: handle, use: function (a) { accounts = a; }, live: live, _cfg: cfg, _ops: OPS, _webhook: webhook, _grant: grant, _signedOk: signedOk, catalog: CATALOG };
