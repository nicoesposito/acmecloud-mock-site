const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

// PLuG config is injected into every rendered page as window.__PLUG_CONFIG__.
// Today: { appId }. Next session: { appId, sessionToken } — no other code changes.
app.use((req, res, next) => {
  res.locals.plugConfig = {
    appId: process.env.DEVREV_PLUG_APP_ID || '',
    // sessionToken: <populated in the identity session>
  };
  res.locals.currentPath = req.path;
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

// ---------- API (shell for the next session) ----------

// Returns whether a fake login session exists. Today: always false — the "Log in"
// button in the nav uses this to decide what to show. Next session flips this
// to a real signed-cookie check.
app.get('/api/session', (req, res) => {
  res.json({ authenticated: false });
});

// Placeholder for the identity session. Next session this endpoint will:
//   1. Verify the fake login cookie.
//   2. POST to https://api.devrev.ai/auth-tokens.create with the PLuG AAT
//      and a rev_info payload built from the logged-in user.
//   3. Return { sessionToken } which the client passes into plugSDK.init.
// Kept as a 501 so the seam is obvious in the code and in curl output.
app.get('/api/plug-token', (req, res) => {
  res.status(501).json({ error: 'not_implemented', note: 'Reserved for verified-identity build.' });
});

// ---------- Health & 404 ----------
app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));

app.use((req, res) => {
  res.status(404).render('pages/not-found', { title: 'Not found — AcmeCloud' });
});

app.listen(PORT, () => {
  const configured = process.env.DEVREV_PLUG_APP_ID ? 'set' : 'MISSING';
  console.log(`AcmeCloud mock site running on http://localhost:${PORT}`);
  console.log(`DEVREV_PLUG_APP_ID: ${configured}`);
});
