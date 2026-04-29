// netlify/functions/whoop-callback.js
// Handles the OAuth redirect from WHOOP, exchanges code for tokens,
// then sends them back to the parent window via postMessage.

exports.handler = async (event) => {
  const { code, error } = event.queryStringParameters || {};

  const closeWithError = (msg) => ({
    statusCode: 200,
    headers: { "Content-Type": "text/html" },
    body: `<!DOCTYPE html><html><body><script>
      window.opener && window.opener.postMessage({ type: "whoop_error", error: "${msg}" }, "*");
      window.close();
    </script></body></html>`,
  });

  if (error || !code) return closeWithError(error || "missing_code");

  try {
    const redirectUri = process.env.WHOOP_REDIRECT_URI;
    const res = await fetch("https://api.prod.whoop.com/oauth/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.WHOOP_CLIENT_ID,
        client_secret: process.env.WHOOP_CLIENT_SECRET,
        redirect_uri: redirectUri,
      }).toString(),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("WHOOP token error:", text);
      return closeWithError("token_exchange_failed");
    }

    const tokens = await res.json();

    return {
      statusCode: 200,
      headers: { "Content-Type": "text/html" },
      body: `<!DOCTYPE html><html><body><script>
        window.opener && window.opener.postMessage({
          type: "whoop_auth",
          access_token: ${JSON.stringify(tokens.access_token)},
          refresh_token: ${JSON.stringify(tokens.refresh_token)},
          expires_in: ${JSON.stringify(tokens.expires_in || 3600)}
        }, "*");
        window.close();
      </script></body></html>`,
    };
  } catch (err) {
    console.error("whoop-callback error:", err);
    return closeWithError("server_error");
  }
};
