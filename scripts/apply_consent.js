import fs from 'node:fs';
import path from 'node:path';

// Quiremark owns the measurement ID, dialog, consent defaults and tag loader.
// Use its actual published markup for the HTML files copied after publication.
export function applyConsent(outDir) {
  const home = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  const meta = home.match(/<meta name="google-analytics-id" content="G-[A-Z0-9]+">/)?.[0];
  const dialog = home.match(/<div class="consent-backdrop"[\s\S]*?<\/section>/)?.[0];
  if (!meta || !dialog) throw new Error('Missing Quiremark analytics configuration or dialog');

  const files = fs.readdirSync(outDir, { recursive: true }).filter(name => /\.html?$/i.test(name));
  let added = 0;
  for (const name of files) {
    const file = path.join(outDir, name);
    const source = fs.readFileSync(file, 'utf8');
    let html = source;
    if (!html.includes('data-consent-modal')) {
      // Relative paths also work on the GitHub Pages project subpath.
      const prefix = path.relative(path.dirname(file), outDir).split(path.sep).join('/') || '.';
      const link = '<link rel="stylesheet" href="' + prefix + '/consent.css">';
      const script = '<script src="' + prefix + '/consent.js" defer></script>';
      const button = html.includes('data-open-consent') ? '' :
        '<button class="consent-preferences-button swl-privacy" type="button" data-open-consent hidden aria-label="Privacy preferences" title="Privacy preferences">Privacy</button>';
      html = html.replace(/<\/head>/i, () => [meta, link, '</head>'].join('\n'))
        .replace(/<\/body>\s*<\/html>\s*$/i, () => [button, dialog, script, '</body></html>', ''].join('\n'));
      added++;
    }

    // Fail on partial integration or duplicate tracking, including in hand-authored pages.
    for (const pattern of [
      /<meta name="google-analytics-id"/g, /href="[^"]*\/consent\.css"/g,
      /src="[^"]*\/consent\.js"/g, /data-consent-modal\b/g, /data-open-consent\b/g,
      /data-consent-action="accept"/g, /data-consent-action="decline"/g
    ]) {
      if ((html.match(pattern) || []).length !== 1) {
        throw new Error(name + ' needs exactly one ' + pattern);
      }
    }
    if (!html.includes(meta) || html.includes('googletagmanager.com/gtag/js')) {
      throw new Error('Use only the shared Google tag and measurement ID in ' + name);
    }
    if (html !== source) fs.writeFileSync(file, html);
  }

  // Keep the copy step safe to run again without a fresh Quiremark build.
  for (const ext of ['css', 'js']) {
    const file = path.join(outDir, 'consent.' + ext);
    const marker = '\n/* Small Web Lab consent extensions */\n';
    const original = fs.readFileSync(file, 'utf8').split(marker)[0];
    const extras = fs.readFileSync(new URL('./consent-extras.' + ext, import.meta.url), 'utf8');
    fs.writeFileSync(file, original + marker + extras);
  }
  console.log('Checked analytics and consent on ' + files.length + ' HTML pages, added to ' + added);
}
