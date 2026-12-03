const test = require("node:test");
const assert = require("node:assert");
const { createSessionToken, verifySessionToken, lireCookie } = require("../src/lib/session");

const USER_ID = "3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f";

test("un jeton valide renvoie l'identifiant", () => {
  assert.strictEqual(verifySessionToken(createSessionToken(USER_ID)), USER_ID);
});

test("un jeton modifié est refusé", () => {
  const [payload, signature] = createSessionToken(USER_ID).split(".");
  const fauxPayload = Buffer.from(
    JSON.stringify({ userId: "00000000-0000-0000-0000-000000000000", exp: Date.now() + 60000 })
  ).toString("base64url");

  assert.strictEqual(verifySessionToken(`${fauxPayload}.${signature}`), null);
  assert.strictEqual(verifySessionToken(`${payload}.${signature}x`), null);
  assert.strictEqual(verifySessionToken(`${payload}.${signature}.x`), null);
});

test("les valeurs invalides sont refusées", () => {
  assert.strictEqual(verifySessionToken(undefined), null);
  assert.strictEqual(verifySessionToken(""), null);
  assert.strictEqual(verifySessionToken(USER_ID), null);
  assert.strictEqual(verifySessionToken(createSessionToken("pas-un-uuid")), null);
});

test("un jeton expiré est refusé", (t) => {
  const jeton = createSessionToken(USER_ID);
  t.mock.method(Date, "now", () => Number.MAX_SAFE_INTEGER);
  assert.strictEqual(verifySessionToken(jeton), null);
});

test("lecture d'un cookie dans l'en-tête", () => {
  assert.strictEqual(lireCookie("a=1; session_token=abc.def; b=2", "session_token"), "abc.def");
  assert.strictEqual(lireCookie("a=1", "session_token"), null);
  assert.strictEqual(lireCookie(undefined, "session_token"), null);
});
