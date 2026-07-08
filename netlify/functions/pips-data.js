// Netlify Function: legge e scrive i dati del calendario pips su Netlify Blobs.
// Store unico "pips-calendar" con chiavi tipo "pips-month:2026-07" e "settings".
const { getStore } = require("@netlify/blobs");

function getPipsStore() {
  // Configurazione esplicita: più affidabile del rilevamento automatico,
  // soprattutto per siti collegati dopo un deploy manuale (Netlify Drop).
  const siteID = process.env.BLOBS_SITE_ID;
  const token = process.env.BLOBS_TOKEN;

  if (siteID && token) {
    return getStore({ name: "pips-calendar", siteID, token });
  }
  // Fallback al rilevamento automatico (funziona su alcuni setup standard)
  return getStore("pips-calendar");
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  let store;
  try {
    store = getPipsStore();
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Store init failed: " + String(err) }) };
  }

  try {
    if (event.httpMethod === "GET") {
      const key = event.queryStringParameters && event.queryStringParameters.key;
      if (!key) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing key" }) };
      }
      const value = await store.get(key);
      return { statusCode: 200, headers, body: JSON.stringify({ value: value === null ? null : value }) };
    }

    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      const { key, value } = body;
      if (!key) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing key" }) };
      }
      await store.set(key, value);
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: String(err) }) };
  }
};
