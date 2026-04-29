// netlify/functions/whoop-data.js
// Accepts a refresh_token, gets a fresh access token, fetches
// recovery + sleep + cycle data, returns everything to the client.

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let body;
  try { body = JSON.parse(event.body || "{}"); }
  catch { return { statusCode: 400, body: JSON.stringify({ error: "invalid_json" }) }; }

  const { refresh_token } = body;
  if (!refresh_token) {
    return { statusCode: 401, body: JSON.stringify({ error: "no_refresh_token" }) };
  }

  // ── Refresh access token ─────────────────────────────────────────────────
  let access_token, new_refresh_token;
  try {
    const tokenRes = await fetch("https://api.prod.whoop.com/oauth/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token,
        client_id: process.env.WHOOP_CLIENT_ID,
        client_secret: process.env.WHOOP_CLIENT_SECRET,
      }).toString(),
    });

    if (!tokenRes.ok) {
      const text = await tokenRes.text();
      console.error("Token refresh failed:", text);
      return { statusCode: 401, body: JSON.stringify({ error: "token_refresh_failed" }) };
    }

    const tokenData = await tokenRes.json();
    access_token = tokenData.access_token;
    new_refresh_token = tokenData.refresh_token || refresh_token;
  } catch (err) {
    console.error("Token refresh error:", err);
    return { statusCode: 500, body: JSON.stringify({ error: "token_refresh_error" }) };
  }

  // ── Fetch WHOOP data in parallel ─────────────────────────────────────────
  const headers = { Authorization: `Bearer ${access_token}` };

  try {
    const [recoveryRes, cycleRes, sleepRes, profileRes] = await Promise.all([
      fetch("https://api.prod.whoop.com/developer/v1/recovery?limit=1", { headers }),
      fetch("https://api.prod.whoop.com/developer/v1/cycle?limit=1", { headers }),
      fetch("https://api.prod.whoop.com/developer/v1/sleep?limit=1", { headers }),
      fetch("https://api.prod.whoop.com/developer/v1/user/profile/basic", { headers }),
    ]);

    const [recovery, cycle, sleep, profile] = await Promise.all([
      recoveryRes.ok ? recoveryRes.json() : null,
      cycleRes.ok ? cycleRes.json() : null,
      sleepRes.ok ? sleepRes.json() : null,
      profileRes.ok ? profileRes.json() : null,
    ]);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recovery,
        cycle,
        sleep,
        profile,
        new_refresh_token,
        fetched_at: new Date().toISOString(),
      }),
    };
  } catch (err) {
    console.error("WHOOP data fetch error:", err);
    return { statusCode: 500, body: JSON.stringify({ error: "data_fetch_error" }) };
  }
};
