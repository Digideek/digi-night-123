/* node scripts/shop-test.js : the Shop's server (shop-server.js). Real money, so: the price is ours and never
 * the browser's, an item is granted only by a message Stripe signed, once, for a payment in full; and nothing is
 * sold until the keys are set. Stripe itself is stood in for here: no network. */
const path = require("path"), fs = require("fs"), os = require("os"), crypto = require("crypto");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-")); process.env.DATA_DIR = dir;
delete process.env.STRIPE_SECRET_KEY; delete process.env.STRIPE_WEBHOOK_SECRET;
const root = path.join(__dirname, "..", "..");
const accounts = require(path.join(root, "accounts-server.js")), shop = require(path.join(root, "shop-server.js"));
shop.use(accounts);
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
fs.mkdirSync(accounts.dir, { recursive: true });
const su = accounts._handlers.signup({ name: "Isaac", pass: "secret12" }, "1.1.1.1"), token = su[1].token;
const su2 = accounts._handlers.signup({ name: "Other", pass: "secret12" }, "1.1.1.2");
const req = { headers: { host: "play.example.com", "x-forwarded-proto": "https" } };
const C = shop.catalog;
const shipped = C.items.length;
/* the shop ships EMPTY (Isaac decides what goes on sale): these three are the test's own */
C.add({ id: "acc_test_hat", kind: "accessory", slot: "head", art: "tophat", name: "Test Hat", cents: 199 });
C.add({ id: "acc_test_specs", kind: "accessory", slot: "face", art: "specs", name: "Test Specs", cents: 149 });
C.add({ id: "skin_test_metal", kind: "skin", art: "metal", name: "Test Metal", cents: 499 });
const item = C.items[0];
const acc = () => JSON.parse(fs.readFileSync(path.join(accounts.dir, "isaac.json"), "utf8"));
function sign(body, secret, t) { t = t || Math.floor(Date.now() / 1000); return "t=" + t + ",v1=" + crypto.createHmac("sha256", secret).update(t + "." + body).digest("hex"); }
function paid(over) { return JSON.stringify({ type: "checkout.session.completed", data: { object: Object.assign({ id: "cs_1", payment_intent: "pi_1", payment_status: "paid", amount_total: item.cents, currency: "usd", metadata: { account: "isaac", item: item.id } }, over || {}) } }); }
(async function () {
  ok(shipped === 12, "Dec 3: the twelve accessories Isaac picked are on sale (the shipped list has " + shipped + " items)");
  ok(C.kinds.map(k => k.id).join() === "accessory,skin" && C.slots.head && C.slots.face, "two kinds: accessories (worn in a slot: head, face) and skins");
  ok(C.items.every(i => i.cents >= 50 && i.art && (i.kind === "skin" || C.slots[i.slot])), "the test's own list: " + C.items.map(i => i.name + " $" + (i.cents / 100).toFixed(2)).join(", "));
  /* closed: shows the hats, sells nothing */
  let r = await shop._ops.catalog({ token });
  ok(r[0] === 200 && r[1].live === false && r[1].signedIn && r[1].owned.length === 0 && r[1].items.length === C.items.length, "no keys: the shop lists the hats but is not open");
  r = await shop._ops.checkout({ token, item: item.id }, req);
  ok(r[0] === 503 && !r[1].url, "no keys: Buy goes nowhere (" + r[1].reason + ")");
  ok(shop._webhook(paid(), sign(paid(), "whsec_x"))[0] === 503 && !acc().owned, "no keys: nothing can be granted either");
  /* open */
  let asked = null;
  shop._cfg.secret = "sk_test_x"; shop._cfg.whsec = "whsec_x";
  shop._cfg.request = (p, form, secret) => { asked = { p, form, secret }; return Promise.resolve({ id: "cs_1", url: "https://checkout.stripe.com/c/pay/cs_1" }); };
  r = await shop._ops.checkout({ item: item.id }, req);
  ok(r[0] === 401, "not signed in: no checkout");
  r = await shop._ops.checkout({ token, item: "acc_nope" }, req);
  ok(r[0] === 400, "an item that isn't on the list: no checkout");
  r = await shop._ops.checkout({ token, item: item.id, cents: 1, price: 1 }, req);
  ok(r[0] === 200 && /^https:\/\/checkout\.stripe\.com\//.test(r[1].url), "signed in, a real item: sent to Stripe's page");
  ok(asked.form["line_items[0][price_data][unit_amount]"] === item.cents && asked.form["line_items[0][quantity]"] === 1, "at OUR price, whatever the browser sent (" + asked.form["line_items[0][price_data][unit_amount]"] + " cents)");
  ok(asked.form["metadata[account]"] === "isaac" && asked.form["metadata[item]"] === item.id && asked.form.success_url === "https://play.example.com/?shop=thanks", "the order names the account and the item, and comes back to the game");
  ok(!acc().owned, "starting a checkout grants nothing");
  /* only a signed message from Stripe grants */
  ok(shop._webhook(paid(), "")[0] === 400 && shop._webhook(paid(), sign(paid(), "wrong"))[0] === 400 && !acc().owned, "an unsigned or wrongly signed message is refused");
  ok(shop._webhook(paid(), sign(paid(), "whsec_x", Math.floor(Date.now() / 1000) - 3600))[0] === 400 && !acc().owned, "so is an old one replayed");
  const tampered = paid().replace(item.id, C.items[2].id);
  ok(shop._webhook(tampered, sign(paid(), "whsec_x"))[0] === 400, "and one changed after signing");
  let b = paid({ payment_status: "unpaid" }); shop._webhook(b, sign(b, "whsec_x"));
  ok(!acc().owned, "signed but not paid: nothing");
  b = paid({ amount_total: 1 }); shop._webhook(b, sign(b, "whsec_x"));
  ok(!acc().owned, "signed but for the wrong amount: nothing");
  b = paid(); r = shop._webhook(b, sign(b, "whsec_x"));
  ok(r[0] === 200 && acc().owned && acc().owned[item.id] && acc().owned[item.id].ref === "pi_1", "signed and paid in full: the hat is theirs");
  r = await shop._ops.catalog({ token });
  ok(r[1].live === true && r[1].owned.length === 1 && r[1].owned[0] === item.id, "the game is told so");
  r = await shop._ops.catalog({ token: su2[1].token });
  ok(r[1].owned.length === 0, "and nobody else's account has it");
  const at = acc().owned[item.id].at; shop._webhook(b, sign(b, "whsec_x"));
  ok(acc().owned[item.id].at === at && Object.keys(acc().orders).length === 1, "told twice: once is all it counts");
  r = await shop._ops.checkout({ token, item: item.id }, req);
  ok(r[0] === 409, "you can't buy what you own");
  /* saving the game doesn't lose it */
  accounts._handlers.save({ token, rev: acc().rev || 0, save: { dbh_era: "2", dbh_x: "1" } });
  ok(acc().owned[item.id], "saving your game keeps what you own");
  /* a refund takes it back */
  b = JSON.stringify({ type: "charge.refunded", data: { object: { id: "ch_1", payment_intent: "pi_1", refunded: true, metadata: { account: "isaac", item: item.id } } } });
  shop._webhook(b, sign(b, "whsec_x"));
  ok(!acc().owned[item.id] && acc().orders.pi_1.refunded, "refunded in Stripe: the hat is taken back");
  /* Stripe down */
  shop._cfg.request = () => Promise.reject(new Error("down"));
  r = await shop._ops.checkout({ token, item: item.id }, req);
  ok(r[0] === 502 && !/down|sk_/.test(JSON.stringify(r[1])), "Stripe not answering: a plain message, nothing leaked");
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  console.log(failed ? failed + " FAILED" : "shop-test: all passed");
  process.exit(failed ? 1 : 0);
})();
