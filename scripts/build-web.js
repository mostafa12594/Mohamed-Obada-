const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

async function main() {
  const root = path.resolve(__dirname, '..');
  await esbuild.build({
    entryPoints: [path.join(root, 'www/media-session-entry.js')],
    outfile: path.join(root, 'www/media-session-plugin.js'),
    bundle: true,
    platform: 'browser',
    format: 'iife',
    globalName: 'ObadaMediaSession',
    target: ['es2018'],
    minify: true,
    legalComments: 'none'
  });
  for (const file of ['www/index.html', 'www/manifest.json', 'www/sw.js', 'www/media-session.js', 'www/media-session-plugin.js']) {
    if (!fs.existsSync(path.join(root, file))) throw new Error('Missing ' + file);
  }
  console.log('Web files and Android media-session bundle OK');
}
main().catch(error => { console.error(error); process.exit(1); });
