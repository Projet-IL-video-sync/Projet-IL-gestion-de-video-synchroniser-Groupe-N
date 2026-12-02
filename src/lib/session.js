const crypto = require("crypto");

const SESSION_COOKIE = "session_token";
const SESSION_MAX_AGE = 60 * 60 * 24;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getSessionSecret() {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET doit être défini en production.");
  }
  return "watch-party-groupe-n-dev-secret";
}

function signPayload(payload) {
  return crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

function createSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ userId, exp: Date.now() + SESSION_MAX_AGE * 1000 })
  ).toString("base64url");

  return `${payload}.${signPayload(payload)}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string") {
    return null;
  }

  const [payload, signature, reste] = token.split(".");
  if (!payload || !signature || reste !== undefined) {
    return null;
  }

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(signPayload(payload));
  if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!UUID_REGEX.test(data?.userId) || typeof data.exp !== "number" || data.exp <= Date.now()) {
      return null;
    }
    return data.userId;
  } catch {
    return null;
  }
}

function lireCookie(enTeteCookie, nom) {
  for (const morceau of String(enTeteCookie || "").split(";")) {
    const [cle, ...valeur] = morceau.trim().split("=");
    if (cle === nom) {
      return decodeURIComponent(valeur.join("="));
    }
  }
  return null;
}

module.exports = {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
  lireCookie,
};
