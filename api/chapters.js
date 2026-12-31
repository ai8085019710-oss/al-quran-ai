
/* =====================================
   AL-QURAN AI
   SECURE QURAN FOUNDATION CHAPTER API
   ===================================== */

let cachedToken = null;
let tokenExpiresAt = 0;

const APP_ORIGIN = "https://ai8085019710-oss.github.io";

async function getAccessToken() {

  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const clientId = process.env.QF_CLIENT_ID;
  const clientSecret = process.env.QF_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Server credentials are not configured.");
  }

  const basicAuth = Buffer.from(
    clientId + ":" + clientSecret
  ).toString("base64");

  const response = await fetch(
    "https://oauth2.quran.foundation/oauth2/token",
    {
      method: "POST",
      headers: {
        "Authorization": "Basic " + basicAuth,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        scope: "content.quran.read"
      })
    }
  );

  if (!response.ok) {
    throw new Error("Quran authentication failed.");
  }

  const data = await response.json();

  cachedToken = data.access_token;

  tokenExpiresAt = Date.now() +
    ((data.expires_in || 3600) - 120) * 1000;

  return cachedToken;
}


export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", APP_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {

    const token = await getAccessToken();

    const response = await fetch(
      "https://apis.quran.foundation/content/api/v4/chapters",
      {
        method: "GET",
        headers: {
          "x-auth-token": token,
          "x-client-id": process.env.QF_CLIENT_ID
        }
      }
    );

    if (!response.ok) {
      throw new Error("Unable to retrieve Quran chapters.");
    }

    const data = await response.json();

    return res.status(200).json(data);

  } catch (error) {

    console.error("Quran API error:", error.message);

    return res.status(500).json({
      error: "Unable to load Quran chapters. Please try again."
    });

  }

}
