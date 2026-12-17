const fs = require('node:fs/promises');
const path = require('node:path');
const zlib = require('node:zlib');
const { pipeline } = require('node:stream/promises');
const { createReadStream, createWriteStream } = require('node:fs');

async function packageBuild() {
  const [exportPath, outputPath] = process.argv.slice(2);
  if (!exportPath || !outputPath) {
    throw new Error('Usage: node WebHosting/package.cjs <Unity WebGL export> <static output directory>');
  }
  const source = path.resolve(exportPath);
  const destination = path.resolve(outputPath);
  if (source === destination || destination.startsWith(source + path.sep) ||
      source.startsWith(destination + path.sep)) {
    throw new Error('Use separate directories for the Unity export and static output.');
  }

  const build = path.join(source, 'Build');
  const outputBuild = path.join(destination, 'Build');
  await fs.mkdir(outputBuild, { recursive: true });
  const sourceNames = await fs.readdir(build);
  const loader = sourceNames.find(name => name.endsWith('.loader.js'));
  if (!loader) throw new Error('The export has no Unity WebGL loader.');
  const buildName = loader.slice(0, -'.loader.js'.length);
  for (const extension of ['loader.js', 'data', 'framework.js', 'wasm']) {
    const name = buildName + '.' + extension;
    const found = [name, name + '.br', name + '.gz'].find(file => sourceNames.includes(file));
    if (!found) throw new Error('Missing Unity build asset: ' + name);
    const input = path.join(build, found);
    const output = path.join(outputBuild, name);
    const decoder = found.endsWith('.br') ? zlib.createBrotliDecompress() :
      found.endsWith('.gz') ? zlib.createGunzip() : null;
    if (decoder) await pipeline(createReadStream(input), decoder, createWriteStream(output));
    else await fs.copyFile(input, output);
  }

  const templateData = path.join(destination, 'TemplateData');
  for (const file of ['game.css', 'game.js', 'honu.svg']) {
    await fs.copyFile(path.join(__dirname, file), path.join(destination, file));
  }
  await fs.cp(path.join(source, 'TemplateData'), templateData, { recursive: true });
  await fs.copyFile(path.join(__dirname, 'mobile-intro.css'), path.join(templateData, 'mobile-intro.css'));
  const art = path.join(__dirname, '..', 'Assets', 'GameAssets', 'Other');
  await fs.copyFile(path.join(art, '..', 'Backgrounds', 'bkg.png'), path.join(templateData, 'reef.png'));
  await fs.copyFile(path.join(art, 'hawaiian-green-sea-turtle.png'), path.join(templateData, 'honu.png'));
  for (const icon of ['github.png', 'twitta.png', 'logo-devpost.webp']) {
    await fs.copyFile(path.join(art, icon), path.join(templateData, icon));
  }
  let html = await fs.readFile(path.join(__dirname, 'index.html'), 'utf8');
  const clientId = process.env.THIRDWEB_CLIENT_ID?.trim();
  if (clientId) {
    // Happy Honu's original thirdweb project uses a longer public Client ID.
    if (!/^(?:[a-f0-9]{32}|[a-f0-9]{128})$/i.test(clientId)) {
      throw new Error('Check the public Client ID in the thirdweb project dashboard.');
    }
    const { build } = require('esbuild');
    const sync = path.basename(destination) === 'static' &&
      path.basename(path.dirname(destination)) === 'output' &&
      path.basename(path.dirname(path.dirname(destination))) === '.vercel';
    if (sync) {
      const dir = path.join(destination, '..', 'functions', 'api', 'scores.func');
      await build({
        entryPoints: [path.join(__dirname, 'scores.cjs')],
        outfile: path.join(dir, 'index.js'), platform: 'node', bundle: true, minify: true
      });
      await fs.writeFile(path.join(dir, '.vc-config.json'), JSON.stringify({
        runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs'
      }));
    }
    await build({
      entryPoints: [path.join(__dirname, 'account.jsx')],
      outdir: path.join(destination, 'account'),
      bundle: true,
      splitting: true,
      format: 'esm',
      minify: true,
      define: { THIRDWEB_CLIENT_ID: JSON.stringify(clientId), SCORE_SYNC: JSON.stringify(sync) },
    });
    html = html.replace('<!-- Optional thirdweb sign-in -->',
      '<script type="module" src="account/account.js"></script>');
  }
  await fs.writeFile(path.join(destination, 'index.html'), html.replaceAll('honu-menu-build.', () => buildName + '.'));
  console.log('Static site written to ' + destination);
}

packageBuild().catch(error => { console.error(error.message); process.exitCode = 1; });
