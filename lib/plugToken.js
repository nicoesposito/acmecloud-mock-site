// The one place that talks to DevRev's auth-tokens.create endpoint.
//
// We POST the fake-logged-in user's identity along with the PLuG AAT, and
// DevRev returns a short-lived session token that the browser passes into
// plugSDK.init as `session_token`. That's what turns an anonymous PLuG
// conversation into an identified one.
//
// The AAT is a shared secret; it must NEVER leave the server. See .env.
//
// Docs: https://developer.devrev.ai/public/sdks/web/user-identity
const DEVREV_AUTH_TOKENS_CREATE_URL = 'https://api.devrev.ai/auth-tokens.create';

// In-memory cache so we don't hit DevRev on every page render for the same
// user. Session tokens have a finite lifetime; we refresh a minute before
// they expire to avoid handing the browser a token that dies mid-conversation.
const REFRESH_BUFFER_MS = 60 * 1000;
const tokenCache = new Map(); // key: user.ref → { token, expiresAt }

async function mintSessionToken(user) {
  const aat = process.env.DEVREV_PLUG_AAT;
  if (!aat) {
    throw new Error('DEVREV_PLUG_AAT is not set — cannot mint a PLuG session token.');
  }

  const cached = tokenCache.get(user.ref);
  if (cached && cached.expiresAt - REFRESH_BUFFER_MS > Date.now()) {
    return cached.token;
  }

  // rev_info.user_ref is the identifier DevRev uses to look up the Rev User
  // via their external_ref. If the user doesn't exist yet, DevRev will create
  // one — but for this demo Maya already exists in the tenant, so this call
  // just returns a token bound to her.
  const body = {
    rev_info: {
      user_ref: user.ref,
      user_traits: {
        email: user.email,
        display_name: user.displayName,
      },
    },
  };

  const res = await fetch(DEVREV_AUTH_TOKENS_CREATE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${aat}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`auth-tokens.create failed (${res.status}): ${detail || res.statusText}`);
  }

  const data = await res.json();
  const token = data.access_token || data.token;
  if (!token) {
    throw new Error('auth-tokens.create returned no token in the response.');
  }

  // DevRev returns expires_in in seconds; fall back to 15 minutes if absent.
  const expiresInMs = (Number(data.expires_in) || 15 * 60) * 1000;
  tokenCache.set(user.ref, { token, expiresAt: Date.now() + expiresInMs });
  return token;
}

module.exports = { mintSessionToken };
