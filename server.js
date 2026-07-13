// Load .env when running locally. Render provides env vars directly, so the
// file won't exist there — swallow that error and keep going.
try { require('node:process').loadEnvFile(); } catch (_) { /* no .env */ }

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

const demoUsers = require('./data/demoUsers');
const { mintSessionToken } = require('./lib/plugToken');

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_COOKIE = 'ac_session';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser(process.env.SESSION_SECRET || 'dev-only-not-a-real-secret'));
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

// Resolve the fake login cookie (if any) to the demo user record. The cookie
// is signed by cookie-parser using SESSION_SECRET, so a browser can't forge
// one — this is what makes it safe to trust in the token-mint call below.
app.use((req, res, next) => {
  const ref = req.signedCookies[SESSION_COOKIE];
  req.currentUser = ref ? demoUsers.find((u) => u.ref === ref) || null : null;
  next();
});

// PLuG config is injected into every rendered page as window.__PLUG_CONFIG__.
// If a user is logged in AND the AAT is configured, we mint a session token
// server-side and hand it to the browser alongside the App ID. Any failure to
// mint falls back to the anonymous config so the widget still loads.
app.use(async (req, res, next) => {
  res.locals.plugConfig = { appId: process.env.DEVREV_PLUG_APP_ID || '' };
  res.locals.currentPath = req.path;
  res.locals.currentUser = req.currentUser;

  if (req.currentUser && process.env.DEVREV_PLUG_AAT) {
    try {
      res.locals.plugConfig.sessionToken = await mintSessionToken(req.currentUser);
    } catch (err) {
      console.error('[PLuG] failed to mint session token:', err.message);
    }
  }
  next();
});

// ---------- Pages ----------
app.get('/', (req, res) => {
  res.render('pages/home', { title: 'AcmeCloud — the cloud platform for modern B2B teams' });
});

app.get('/product', (req, res) => {
  res.render('pages/product', { title: 'Product — AcmeCloud' });
});

app.get('/pricing', (req, res) => {
  res.render('pages/pricing', { title: 'Pricing — AcmeCloud' });
});

app.get('/help', (req, res) => {
  res.render('pages/help', { title: 'Help Center — AcmeCloud', articles: require('./data/articles') });
});

app.get('/help/:areaSlug', (req, res, next) => {
  const articles = require('./data/articles');
  const area = articles.find((a) => a.slug === req.params.areaSlug);
  if (!area) return next();
  res.render('pages/help-area', { title: `${area.title} — AcmeCloud Help`, area });
});

app.get('/help/:areaSlug/:articleSlug', (req, res, next) => {
  const articles = require('./data/articles');
  const area = articles.find((a) => a.slug === req.params.areaSlug);
  if (!area) return next();
  const article = area.articles.find((x) => x.slug === req.params.articleSlug);
  if (!article) return next();
  res.render('pages/help-article', {
    title: `${article.title} — AcmeCloud Help`,
    area,
    article,
  });
});

// ---------- Fake auth ----------

// The fake login page. No password check — the whole point of the demo is the
// identity handoff to DevRev, not authentication itself. The form shows the
// available demo users and drops a signed cookie identifying the one picked.
app.get('/login', (req, res) => {
  if (req.currentUser) return res.redirect('/');
  res.render('pages/login', { title: 'Log in — AcmeCloud', demoUsers, error: null });
});

app.post('/login', (req, res) => {
  const user = demoUsers.find((u) => u.ref === req.body.user_ref);
  if (!user) {
    return res.status(400).render('pages/login', {
      title: 'Log in — AcmeCloud',
      demoUsers,
      error: 'Pick a demo user to continue.',
    });
  }
  res.cookie(SESSION_COOKIE, user.ref, {
    httpOnly: true,
    signed: true,
    sameSite: 'lax',
    secure: req.secure || req.get('x-forwarded-proto') === 'https',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.redirect('/');
});

app.post('/logout', (req, res) => {
  res.clearCookie(SESSION_COOKIE);
  res.redirect('/');
});

// ---------- API ----------

// Returns the currently logged-in user (or authenticated: false). Used by the
// header nav to swap "Log in" for the user's name after login.
app.get('/api/session', (req, res) => {
  if (!req.currentUser) return res.json({ authenticated: false });
  res.json({
    authenticated: true,
    user: { email: req.currentUser.email, displayName: req.currentUser.displayName },
  });
});

// Mints a PLuG session token for the logged-in user. Not consumed by the
// current page-render path (the plugConfig middleware handles that), but kept
// as a callable endpoint so a client-side flow could refresh the token
// without a full page reload.
app.get('/api/plug-token', async (req, res) => {
  if (!req.currentUser) return res.status(401).json({ error: 'not_authenticated' });
  if (!process.env.DEVREV_PLUG_AAT) {
    return res.status(500).json({ error: 'aat_not_configured' });
  }
  try {
    const sessionToken = await mintSessionToken(req.currentUser);
    res.json({ sessionToken });
  } catch (err) {
    console.error('[PLuG] /api/plug-token failed:', err.message);
    res.status(502).json({ error: 'token_mint_failed' });
  }
});

// ---------- Health & 404 ----------
app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));

app.use((req, res) => {
  res.status(404).render('pages/not-found', { title: 'Not found — AcmeCloud' });
});

app.listen(PORT, () => {
  const appId = process.env.DEVREV_PLUG_APP_ID ? 'set' : 'MISSING';
  const aat = process.env.DEVREV_PLUG_AAT ? 'set' : 'MISSING';
  console.log(`AcmeCloud mock site running on http://localhost:${PORT}`);
  console.log(`DEVREV_PLUG_APP_ID: ${appId}   DEVREV_PLUG_AAT: ${aat}`);
});
