/**
 * Single point of contact with the DevRev PLuG SDK.
 *
 * Reads window.__PLUG_CONFIG__ (server-injected in views/partials/footer.ejs)
 * and calls plugSDK.init once per page load. Nothing else on the site touches
 * plugSDK.
 *
 * When the user is logged in, the server includes a `sessionToken` in the
 * config — we pass it as `session_token` and the visitor is identified to
 * DevRev. When absent, the widget runs anonymously.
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

  // The vendor script is loaded synchronously in the <head>; be defensive in
  // case it hasn't defined window.plugSDK yet.
  if (window.plugSDK) {
    initPlug();
  } else {
    window.addEventListener('load', initPlug, { once: true });
  }
})();
