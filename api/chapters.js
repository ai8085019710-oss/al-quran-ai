/* ==========================================
   AL-QURAN AI
   SECURE QURAN FOUNDATION CHAPTER API
   ========================================== */

let cachedToken = null;
let tokenExpiresAt = 0;

const APP_ORIGIN = "https://ai8085019710-oss.github.io";

const TOKEN_URL =
  "https://oauth2.quran.foundation/oauth2/token";

const CHAPTERS_URL =
  "https://apis.quran.foundation/content/api/v4/chapters";


/* ==========================================
   GET QURAN FOUNDATION ACCESS TOKEN
   ========================================== */

async function getAccessToken() {

  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const clientId = process.env.QF_CLIENT_ID;
  const clientSecret = process.env.QF_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing server credentials.");
  }

  const basicAuth = Buffer.from(
    `${clientId}:${clientSecret}`
  ).toString("base64");

  const response = await fetch(TOKEN_URL, {
    method: "POST",

    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },

    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "content.quran.read"
    })
  });

  if (!response.ok) {

    const errorDetails = await response.text();

    console.error(
      "QF TOKEN ERROR:",
      response.status,
      errorDetails.slice(0, 1000)
    );

    throw new Error("Quran authentication failed.");
  }

  const data = await response.json();

  if (!data.access_token) {
    throw new Error("Access token missing from response.");
  }

  cachedToken = data.access_token;

  const expiresIn = Number(data.expires_in) || 3600;

  tokenExpiresAt =
    Date.now() + Math.max(expiresIn - 120, 60) * 1000;

  return cachedToken;
}


/* ==========================================
   API HANDLER
   ========================================== */

export default async function handler(req, res) {

  // CORS SETTINGS
  res.setHeader(
    "Access-Control-Allow-Origin",
    APP_ORIGIN
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  // PREFLIGHT REQUEST
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // ALLOW GET ONLY
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {

    // GET ACCESS TOKEN
    const token = await getAccessToken();

    // REQUEST QURAN CHAPTERS
    const response = await fetch(CHAPTERS_URL, {

      method: "GET",

      headers: {
        "x-auth-token": token,
        "x-client-id": process.env.QF_CLIENT_ID,
        "Accept": "application/json"
      }

    });

    // HANDLE QURAN API ERRORS
    if (!response.ok) {

      const errorDetails = await response.text();

      console.error(
        "QF CHAPTERS ERROR:",
        response.status,
        errorDetails.slice(0, 1000)
      );

      throw new Error(
        `Quran chapters request failed: HTTP ${response.status}`
      );
    }

    // READ RESPONSE
    const data = await response.json();

    // RETURN CHAPTERS
    return res.status(200).json(data);

  } catch (error) {

    // LOG SAFE DIAGNOSTIC INFORMATION
    console.error(
      "AL-QURAN AI API ERROR:",
      error.message
    );

    return res.status(500).json({
      error: "Unable to load Quran chapters. Please try again."
    });

  }

}
