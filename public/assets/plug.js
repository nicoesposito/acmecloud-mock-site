/**
 * Single point of contact with the DevRev PLuG SDK.
 *
 * TODAY (anonymous): reads app_id from window.__PLUG_CONFIG__ (server-injected)
 * and calls plugSDK.init once per page load. Nothing else on the site touches
 * plugSDK.
 *
 * NEXT SESSION (verified identity): the server will populate
 * window.__PLUG_CONFIG__.sessionToken when the user has an active fake-login
 * session. When present, we pass it into plugSDK.init as `session_token` and
 * PLuG identifies the visitor. No changes needed anywhere else in the app.
 *
 * Docs: https://developer.devrev.ai/public/sdks/web/installation
 *       https://developer.devrev.ai/public/sdks/web/user-identity
 */
(function () {
  var config = window.__PLUG_CONFIG__ || {};

  if (!config.appId) {
    console.warn('[PLuG] DEVREV_PLUG_APP_ID is not set on the server — widget disabled.');
    return;
  }

  function initPlug() {
    if (!window.plugSDK || typeof window.plugSDK.init !== 'function') {
      console.error('[PLuG] plug.js loaded but window.plugSDK is unavailable.');
      return;
    }
    var initOptions = { app_id: config.appId };
    if (config.sessionToken) {
      initOptions.session_token = config.sessionToken; // verified-identity path
    }
    try {
      window.plugSDK.init(initOptions);
    } catch (err) {
      console.error('[PLuG] init failed', err);
    }
  }

  // plug.js is loaded synchronously in the <head>, but be defensive: if it
  // hasn't defined window.plugSDK yet, wait one tick.
  if (window.plugSDK) {
    initPlug();
  } else {
    window.addEventListener('load', initPlug, { once: true });
  }

  // Placeholder wiring for the "Log in" nav button. Today: prompts the user
  // that login is coming soon. Next session: this becomes a real redirect to
  // a fake login page that sets a signed session cookie.
  document.addEventListener('DOMContentLoaded', function () {
    var loginBtn = document.querySelector('[data-role="login"]');
    if (!loginBtn) return;
    loginBtn.addEventListener('click', function () {
      // Ping the session endpoint so the seam is visible in devtools during the demo.
      fetch('/api/session', { credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data.authenticated) {
            alert("Sign-in isn't wired up in this build — but the PLuG widget below is. Try it out.");
          }
        })
        .catch(function () { /* ignore */ });
    });
  });
})();
