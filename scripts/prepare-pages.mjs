import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../design/', import.meta.url));
const output = fileURLToPath(new URL('../docs/', import.meta.url));
const originInput = process.env.SITE_URL ?? process.argv[2] ?? 'https://chennaomi.github.io/mini-program-seo-web/';

const base = new URL(originInput);
if (base.protocol !== 'https:' || base.search || base.hash || base.username || base.password) {
  throw new Error('SITE_URL must be a public HTTPS URL without credentials, a query, or a fragment.');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';

function escapeMarkup(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

const files = await readdir(source);
const pages = files.filter(name => /^[a-z0-9-]+\.html$/.test(name));
if (!pages.includes('index.html')) throw new Error('Missing the homepage.');

const exported = [];
for (const page of pages) {
  const html = await readFile(join(source, page), 'utf8');
  const share = html.match(/<!-- pages-seo: ([a-z0-9.-]+) -->/);
  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/);
  const previewRobots = /^[\t ]*<meta name="robots" content="noindex">[\t ]*\r?\n/m;
  if (!share || !jsonLd || !previewRobots.test(html)) {
    throw new Error(`Missing required SEO metadata in ${page}.`);
  }
  const image = `assets/${share[1]}`;
  if (!(await stat(join(source, image))).isFile()) throw new Error(`Invalid share image in ${page}.`);

  const canonical = new URL(page === 'index.html' ? './' : page, base).href;
  const shareUrl = new URL(image, base).href;
  const structured = { ...JSON.parse(jsonLd[1]), url: canonical };
  const rendered = html
    .replace(previewRobots, '')
    .replace(share[0], [
      `<link rel="canonical" href="${escapeMarkup(canonical)}">`,
      `<meta property="og:url" content="${escapeMarkup(canonical)}">`,
      `<meta property="og:image" content="${escapeMarkup(shareUrl)}">`
    ].join('\n  '))
    .replace(jsonLd[0], () => {
      const safeJson = JSON.stringify(structured, null, 2).replaceAll('<', '\\u003c');
      return `<script type="application/ld+json">\n${safeJson}\n  </script>`;
    });
  exported.push({ page, canonical, rendered });
}

await mkdir(output, { recursive: true });
await cp(join(source, 'assets'), join(output, 'assets'), { recursive: true });
await cp(join(source, 'site.css'), join(output, 'site.css'));
await cp(join(source, 'motion.js'), join(output, 'motion.js'));
await writeFile(join(output, '.nojekyll'), '');
for (const { page, rendered } of exported) await writeFile(join(output, page), rendered);

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...exported.map(({ canonical }) => `  <url><loc>${escapeMarkup(canonical)}</loc></url>`),
  '</urlset>',
  ''
].join('\n');
await writeFile(join(output, 'sitemap.xml'), sitemap);

// Crawlers read robots.txt only from the host root. A Pages project usually lives in a subdirectory.
const robotsPath = join(output, 'robots.txt');
if (base.pathname === '/') {
  await writeFile(robotsPath, `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', base).href}\n`);
} else {
  await rm(robotsPath, { force: true });
}
console.log(`Prepared ${exported.length} pages for ${base.href}`);
