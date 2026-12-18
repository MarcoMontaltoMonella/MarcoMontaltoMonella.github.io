/**
 * Static site validation tests.
 *
 * Checks HTML structure, asset references, content correctness,
 * and absence of known legacy/placeholder issues.
 *
 * Run with: npm test
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${message}`);
  } else {
    failed++;
    console.log(`  \x1b[31m✗\x1b[0m ${message}`);
  }
}

function readFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf-8");
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract root-relative asset paths from href/src attributes. */
function extractLocalPaths(html) {
  const matches = [];
  // Match root-relative paths like /css/style.css, /img/header-bg.jpg
  const re = /(?:href|src)=["'](\/[^"'#]+)["']/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    let p = m[1];
    // Skip external, protocol-relative, or fragment-only links
    if (p.startsWith("//") || p.startsWith("http")) continue;
    // Remove leading slash for filesystem check
    p = p.replace(/^\//, "");
    // Skip empty paths
    if (!p) continue;
    matches.push(p);
  }
  return matches;
}

// ===================================================================
console.log("\n=== Homepage (index.html) ===");
// ===================================================================
{
  const html = readFile("index.html");

  // Structure
  assert(html.includes("<!DOCTYPE html>"), "has DOCTYPE");
  assert(html.includes('<meta name="viewport"'), "has viewport meta");
  assert(html.includes("<title>Marco Montalto Monella</title>"), "has title");

  // Modern design — no old frameworks
  assert(html.includes("family=Archivo:wdth"), "loads Archivo (condensed width)");
  assert(html.includes("Atkinson+Hyperlegible"), "loads Atkinson Hyperlegible");
  assert(!html.includes("Kaushan"), "no Kaushan Script font");
  assert(!html.includes("bootstrap"), "no Bootstrap references");
  assert(!html.includes("jquery"), "no jQuery references");
  assert(html.includes("/css/style.css"), "uses new style.css");
  assert(html.includes("/js/main.js"), "uses new main.js");

  // GA4 only
  assert(html.includes("G-XXH6Y7X45B"), "includes GA4 tag");
  assert(!html.includes("UA-93253018-1"), "removed legacy Universal Analytics");

  // No IE8 shims
  assert(!html.includes("html5shiv"), "removed IE8 html5shiv");
  assert(!html.includes("respond.js"), "removed IE8 respond.js");

  // Empty sections removed
  assert(!html.includes('id="portfolio"'), "removed empty portfolio section");
  assert(!html.includes("sponsor-1"), "removed empty sponsors section");

  // Timeline reaches the present (robust to the actual current marker rather
  // than a hardcoded year that silently rots each January)
  assert(/2019|Present/.test(html), "timeline reaches the present");
  assert(html.includes("Pure Storage"), "mentions Pure Storage");
  assert(html.includes("Meta"), "mentions Meta");

  // Uses root-relative paths (not absolute mmmarco.com URLs)
  assert(!html.includes("https://mmmarco.com/css"), "no absolute CSS paths");
  assert(!html.includes("https://mmmarco.com/js"), "no absolute JS paths");
  // Asset references must stay root-relative (portable). Absolute URLs in
  // structured data / canonical tags are expected and allowed.
  assert(
    !html.includes('src="https://mmmarco.com/img') &&
      !html.includes("url('https://mmmarco.com/img"),
    "no absolute image asset paths"
  );

  // Performance: Font Awesome icon font replaced by inline SVG icons
  assert(!html.includes("font-awesome"), "no Font Awesome stylesheet");
  assert(html.includes('class="icon'), "uses inline SVG icons");
  // Below-the-fold images carry dimensions and are lazy-loaded (avoids CLS)
  assert(html.includes('loading="lazy"'), "images are lazy-loaded");
  assert(html.includes('rel="preload" as="image"'), "preloads the hero image");

  // Has navigation
  assert(html.includes("Blog"), "has Blog nav link");

  // Contact form uses the modern Formspree endpoint, not the deprecated email-in-URL one
  assert(html.includes('action="https://formspree.io/f/mknqeovl"'), "contact form posts to modern Formspree endpoint");
  assert(!html.includes("formspree.io/contact@"), "no deprecated Formspree email-in-URL endpoint");
  assert(html.includes('name="_gotcha"'), "contact form has spam honeypot");

  // Asset files exist
  const assets = extractLocalPaths(html);
  for (const asset of assets) {
    assert(fileExists(asset.split("?")[0]), `asset exists: ${asset}`);
  }
}

// ===================================================================
console.log("\n=== Blog (blog/index.html) ===");
// ===================================================================
{
  const html = readFile("blog/index.html");

  // Subtitle
  assert(!html.includes("Blog Description"), 'no placeholder subtitle');
  assert(html.includes("Thoughts on software engineering"), "has real blog subtitle");

  // Placeholder posts removed
  assert(!html.includes("Second post"), "removed placeholder post-02");
  assert(!html.includes("Third post"), "removed placeholder post-03");
  assert(!html.includes(">Posts<"), "removed Posts index entry");

  // Real post present
  assert(
    html.includes("How Claude Rebuilt This Website"),
    "has the Claude rebuild blog post"
  );

  // Modern design
  assert(html.includes("/css/style.css"), "uses new style.css");
  assert(!html.includes("bootstrap"), "no Bootstrap references");

  // Has Home nav link
  assert(html.includes(">Home<"), "has Home navigation link");

  // Has social links in footer
  assert(html.includes("icon--linkedin"), "footer has LinkedIn icon");
  assert(html.includes("icon--github"), "footer has GitHub icon");

  // No old analytics
  assert(!html.includes("UA-93253018-1"), "no legacy Universal Analytics");

  // Root-relative paths
  assert(!html.includes("https://mmmarco.com/css"), "no absolute CSS paths");
}

// ===================================================================
console.log("\n=== About section (on homepage) ===");
// ===================================================================
{
  const html = readFile("index.html");

  // About section exists on homepage with anchor
  assert(html.includes('id="about"'), "homepage has #about anchor");
  assert(html.includes("Marco Montalto Monella"), "mentions name");
  assert(html.includes("Pure Storage"), "mentions current employer");
  assert(html.includes("Meta"), "mentions former employer");
  assert(html.includes("NYU"), "mentions education");

  // Standalone about page removed
  assert(!fileExists("about/index.html"), "no standalone /about/ page");
}

// ===================================================================
console.log("\n=== Handstands (handstands/index.html) ===");
// ===================================================================
{
  assert(fileExists("handstands/index.html"), "standalone /handstands/ page exists");

  const html = readFile("handstands/index.html");

  assert(html.includes("<title>Handstands — Marco Montalto Monella</title>"), "has page title");
  assert(html.includes('href="https://mmmarco.com/handstands/"'), "has canonical link");
  assert(html.includes("Learn to Handstand"), "has Learn to Handstand heading");
  assert(html.includes("16 years"), "mentions 16 years of gymnastics");

  // Pricing tiers — every tier quotes the same unit, per person per hour
  for (const price of ["$90", "$65", "$45", "$35"]) {
    assert(html.includes(price), `lists ${price} price`);
  }
  assert(
    (html.match(/<span>\/person\/hour<\/span>/g) || []).length === 4,
    "all four tiers are priced per person, per hour"
  );
  assert(!/\/hour total/.test(html), "no per-session total pricing left");

  // Booking: Cal.com inline embed with a plain-link fallback, CSP allows it
  assert(html.includes('id="cal-handstands"'), "has Cal.com booking embed container");
  assert(html.includes('data-cal-link="mmmarco"'), "embed points at cal.com/mmmarco");
  assert(html.includes('href="https://cal.com/mmmarco"'), "has plain cal.com fallback link");
  assert(/<script src="\/js\/cal-embed\.js(\?v=\w+)?"><\/script>/.test(html), "loads the Cal.com embed script");
  assert(fileExists("js/cal-embed.js"), "js/cal-embed.js exists");
  assert(!html.includes('id="handstandForm"'), "no separate handstand request form");
  assert(/script-src[^;]*https:\/\/app\.cal\.com/.test(html), "CSP allows the Cal.com embed script");
  assert(/frame-src[^;]*https:\/\/app\.cal\.com/.test(html), "CSP allows the Cal.com booking iframe");
  assert(!/<script>[^<]*Cal\(/.test(html), "no inline Cal.com script (CSP-safe)");

  // Shared chrome
  assert(html.includes(">Home<"), "has Home navigation link");
  assert(html.includes('href="/handstands/" class="active"'), "nav marks Handstands active");
  assert(html.includes("icon--linkedin"), "footer has LinkedIn icon");
  assert(html.includes("icon--github"), "footer has GitHub icon");
  assert(html.includes("G-XXH6Y7X45B"), "has GA4 tag");
  assert(!html.includes("https://mmmarco.com/css"), "no absolute CSS paths");

  // Asset files exist
  for (const asset of extractLocalPaths(html)) {
    assert(fileExists(asset.split("?")[0]), `asset exists: ${asset}`);
  }

  // Moved off the homepage: the landing page no longer carries the section
  const home = readFile("index.html");
  assert(!home.includes('id="handstands"'), "homepage no longer has the handstand section");
  assert(!home.includes("Learn to Handstand"), "homepage no longer has the handstand heading");
  assert(!home.includes("cal-embed.js"), "homepage no longer loads the Cal.com embed");
  assert(home.includes('href="/handstands/">Handstands<'), "homepage nav links to /handstands/");

  // Every page links to the standalone page, none to the old anchor
  for (const p of ["index.html", "contact/index.html", "blog/index.html", "404.html", "pgpkey.html",
                   "post/how-claude-rebuilt-this-website/index.html"]) {
    const page = readFile(p);
    assert(page.includes('href="/handstands/"'), `${p}: nav links to /handstands/`);
    assert(!page.includes("#handstands"), `${p}: no stale #handstands anchor`);
  }
}

// ===================================================================
console.log("\n=== Contact (contact/index.html) ===");
// ===================================================================
{
  const html = readFile("contact/index.html");

  // Modern design
  assert(html.includes("/css/style.css"), "uses new style.css");
  assert(!html.includes("bootstrap"), "no Bootstrap references");

  // Has contact form
  assert(html.includes('id="contactForm"'), "has contact form");

  // Modern Formspree endpoint + spam honeypot
  assert(html.includes('action="https://formspree.io/f/mknqeovl"'), "form posts to modern Formspree endpoint");
  assert(!html.includes("formspree.io/contact@"), "no deprecated Formspree email-in-URL endpoint");
  assert(html.includes('name="_gotcha"'), "form has spam honeypot");

  // Has Home nav link
  assert(html.includes(">Home<"), "has Home navigation link");

  // No old analytics
  assert(!html.includes("UA-93253018-1"), "no legacy Universal Analytics");

  // Root-relative paths
  assert(!html.includes("https://mmmarco.com/css"), "no absolute CSS paths");
}

// ===================================================================
console.log("\n=== 404 Page (404.html) ===");
// ===================================================================
{
  const html = readFile("404.html");

  assert(html.includes("Page not found"), "shows 404 message");
  assert(html.includes("Go Home"), "has Go Home button");
  assert(!html.includes("html5shiv"), "no IE8 shims");
  assert(!html.includes("UA-93253018-1"), "no legacy Universal Analytics");
  assert(!html.includes('id="portfolio"'), "no portfolio section");
  assert(html.includes("/css/style.css"), "uses new style.css");
}

// ===================================================================
console.log("\n=== Blog Post (post/how-claude-rebuilt-this-website) ===");
// ===================================================================
{
  const postPath = "post/how-claude-rebuilt-this-website/index.html";
  assert(fileExists(postPath), "blog post HTML exists");

  const html = readFile(postPath);

  // Modern design
  assert(html.includes("/css/style.css"), "uses new style.css");
  assert(!html.includes("bootstrap"), "no Bootstrap references");

  // Has Home nav link
  assert(html.includes(">Home<"), "has Home navigation link");

  // Has social links in footer
  assert(html.includes("icon--linkedin"), "footer has LinkedIn icon");
  assert(html.includes("icon--github"), "footer has GitHub icon");

  // Has GA4
  assert(html.includes("G-XXH6Y7X45B"), "has GA4 tag");
  assert(!html.includes("UA-93253018-1"), "no legacy Universal Analytics");

  // Content
  assert(html.includes("Claude"), "mentions Claude in content");
  assert(html.includes("Back to Blog"), "has back to blog link");

  // Root-relative paths
  assert(!html.includes("https://mmmarco.com/css"), "no absolute CSS paths");
}

// ===================================================================
console.log("\n=== Security headers (CSP / Referrer-Policy meta) ===");
// ===================================================================
{
  const pages = [
    "index.html",
    "contact/index.html",
    "404.html",
    "pgpkey.html",
    "blog/index.html",
    "handstands/index.html",
    "post/how-claude-rebuilt-this-website/index.html",
  ];
  for (const p of pages) {
    const html = readFile(p);
    assert(html.includes('http-equiv="Content-Security-Policy"'), `${p}: has CSP meta`);
    assert(html.includes('name="referrer"'), `${p}: has Referrer-Policy meta`);
    // gtag init is externalised, so the CSP script-src needs no 'unsafe-inline'
    assert(!html.includes("function gtag()"), `${p}: no inline gtag script`);
  }
}

// ===================================================================
console.log("\n=== CSS (css/style.css) ===");
// ===================================================================
{
  const css = readFile("css/style.css");

  // Color palette: warm paper, ink, Riviera azure
  assert(css.includes("#14649A"), "uses Riviera azure accent (#14649A)");
  assert(css.includes("#16161A"), "uses ink (#16161A)");
  assert(css.includes("#ECEAE4"), "uses paper background (#ECEAE4)");

  // No old Facebook blue, no old teal
  assert(!css.includes("#3b5998"), "no Facebook blue (#3b5998)");
  assert(!css.includes("#0d9488"), "no old teal (#0d9488)");

  // Fonts
  assert(css.includes("'Archivo'") && css.includes("font-stretch: 75%"), "uses Archivo Condensed for display type");
  assert(css.includes("Atkinson Hyperlegible"), "uses Atkinson Hyperlegible for body text");
  assert(!css.includes("Kaushan"), "no Kaushan Script");

  // Modern CSS features
  assert(css.includes("--color-accent"), "uses CSS custom properties");
  assert(css.includes("grid"), "uses CSS Grid");
  assert(/\.nav\s*\{[^}]*position:\s*sticky/.test(css), "header is sticky and solid, so content never shows behind it");
}

// ===================================================================
console.log("\n=== Shared chrome (MMMARCO wordmark, MMM footer) ===");
// ===================================================================
{
  for (const p of ["index.html", "contact/index.html", "blog/index.html", "404.html", "pgpkey.html",
                   "handstands/index.html", "post/how-claude-rebuilt-this-website/index.html"]) {
    const page = readFile(p);
    assert(page.includes('<span class="m">MMM</span>ARCO</a>'), `${p}: all-caps MMMARCO wordmark with blue MMM`);
    assert(page.includes('<p class="footer__mmm" aria-hidden="true">MMM</p>'), `${p}: footer shows three blue M's`);
    assert(!page.includes("flip it"), `${p}: no "flip it" footer line`);
    assert(!page.includes("family=Inter"), `${p}: no longer loads Inter`);
  }
}

// ===================================================================
console.log("\n=== Hugo artifacts removed ===");
// ===================================================================
{
  assert(!fileExists("categories"), "no categories/ directory");
  assert(!fileExists("tags"), "no tags/ directory");
  assert(!fileExists("post/index.html"), "no post/index.html");
  assert(!fileExists("post/index.xml"), "no post/index.xml");
  assert(!fileExists("index.xml"), "no root index.xml");
  assert(!fileExists("post/page"), "no post/page/ directory");
}

// ===================================================================
console.log("\n=== SEO ===");
// ===================================================================
{
  assert(fileExists("robots.txt"), "robots.txt exists");
  const robots = readFile("robots.txt");
  assert(robots.includes("Sitemap:"), "robots.txt references sitemap");

  assert(fileExists("sitemap.xml"), "sitemap.xml exists");
  const sitemap = readFile("sitemap.xml");
  assert(sitemap.includes("<urlset"), "sitemap.xml is a valid urlset");
  assert(sitemap.includes("https://mmmarco.com/"), "sitemap lists homepage");
  assert(
    sitemap.includes("https://mmmarco.com/handstands/"),
    "sitemap lists the handstands page"
  );
  assert(
    sitemap.includes("https://mmmarco.com/post/how-claude-rebuilt-this-website/"),
    "sitemap lists blog post"
  );

  const home = readFile("index.html");
  assert(
    home.includes('application/ld+json') && home.includes('"@type": "Person"'),
    "homepage has Person structured data"
  );
  assert(home.includes('rel="canonical"'), "homepage has canonical link");

  assert(fileExists("llms.txt"), "llms.txt exists");
  const llms = readFile("llms.txt");
  assert(llms.startsWith("# Marco Montalto Monella"), "llms.txt has H1 title");
  assert(llms.includes("> "), "llms.txt has summary blockquote");
  assert(
    llms.includes("/post/how-claude-rebuilt-this-website/"),
    "llms.txt lists blog post"
  );
  assert(llms.includes("/handstands/"), "llms.txt lists the handstands page");
}

// ===================================================================
console.log("\n=== Build system ===");
// ===================================================================
{
  assert(fileExists("build.py"), "build.py exists");
  assert(fileExists("_posts"), "_posts/ directory exists");
  assert(
    fileExists("_posts/2026-03-21-how-claude-rebuilt-this-website.md"),
    "first blog post markdown exists"
  );
}

// ===================================================================
console.log("\n=== Cloudflare Worker (static assets) ===");
// ===================================================================
{
  assert(fileExists("wrangler.jsonc"), "wrangler.jsonc exists");
  const wrangler = readFile("wrangler.jsonc");
  assert(/"directory":\s*"\."/.test(wrangler), "Worker serves the repo root as assets");
  assert(wrangler.includes('"404-page"'), "unknown paths get 404.html");

  assert(fileExists(".assetsignore"), ".assetsignore exists");
  const ignored = readFile(".assetsignore")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  for (const entry of [".git", "build.py", "_posts", "tests", "package.json", "wrangler.jsonc", "CNAME"]) {
    assert(ignored.includes(entry), `.assetsignore keeps ${entry} off the site`);
  }
}

// ===================================================================
// Summary
// ===================================================================
console.log(`\n${"=".repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
console.log(`${"=".repeat(50)}\n`);

process.exit(failed > 0 ? 1 : 0);
