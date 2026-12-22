import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const API_ASSET_URL_RE = /^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+\/releases\/assets\/(\d+)$/i;

function normalizeAssetsIndex(rawAssets) {
  const list = Array.isArray(rawAssets) ? rawAssets : rawAssets?.assets;
  if (!Array.isArray(list)) {
    throw new Error('Lista de assets inválida: esperado array ou objeto com campo "assets".');
  }

  const byApiUrl = new Map();
  const byId = new Map();

  for (const asset of list) {
    if (!asset || typeof asset !== 'object') continue;
    // Suporta formato `gh release view --json assets` ({ apiUrl, url })
    // e formato REST API ({ url, browser_download_url }).
    const browserUrl =
      typeof asset.browser_download_url === 'string' && asset.browser_download_url
        ? asset.browser_download_url
        : typeof asset.url === 'string' && !API_ASSET_URL_RE.test(asset.url)
          ? asset.url
          : null;

    const apiUrl =
      typeof asset.apiUrl === 'string' && asset.apiUrl
        ? asset.apiUrl
        : typeof asset.url === 'string' && API_ASSET_URL_RE.test(asset.url)
          ? asset.url
          : null;

    if (!browserUrl) continue;

    if (apiUrl) {
      byApiUrl.set(apiUrl.toLowerCase(), browserUrl);
      const match = apiUrl.match(API_ASSET_URL_RE);
      if (match) byId.set(match[1], browserUrl);
    }
    if (asset.id !== undefined && asset.id !== null) {
      byId.set(String(asset.id), browserUrl);
    }
  }

  return { byApiUrl, byId };
}

export function validateLatestJsonUrls(manifest, expectedRepo) {
  if (!manifest || typeof manifest !== 'object') {
    throw new Error('Manifesto latest.json inválido: esperado objeto JSON.');
  }
  const platforms = manifest.platforms;
  if (!platforms || typeof platforms !== 'object' || Object.keys(platforms).length === 0) {
    throw new Error('platforms vazio em latest.json.');
  }

  const expectedPrefix = `https://github.com/${expectedRepo}/releases/download/`;
  const invalid = [];

  for (const [platform, entry] of Object.entries(platforms)) {
    const url = typeof entry?.url === 'string' ? entry.url : '';
    if (!url) {
      invalid.push(`${platform}: URL ausente`);
    } else if (/api\.github\.com/i.test(url)) {
      invalid.push(`${platform}: URL aponta para api.github.com (${url})`);
    } else if (!url.startsWith(expectedPrefix)) {
      invalid.push(`${platform}: URL fora do prefixo ${expectedPrefix} (${url})`);
    }
  }

  if (invalid.length > 0) {
    throw new Error(`URLs inválidas em latest.json:\n- ${invalid.join('\n- ')}`);
  }

  return Object.keys(platforms);
}

export function normalizeLatestJson(manifest, rawAssets, expectedRepo) {
  if (!manifest || typeof manifest !== 'object') {
    throw new Error('Manifesto latest.json inválido: esperado objeto JSON.');
  }
  const platforms = manifest.platforms;
  if (!platforms || typeof platforms !== 'object' || Object.keys(platforms).length === 0) {
    throw new Error('platforms vazio em latest.json.');
  }

  const { byApiUrl, byId } = normalizeAssetsIndex(rawAssets);
  const nextPlatforms = {};
  const replacements = [];

  for (const [platform, entry] of Object.entries(platforms)) {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Entrada inválida em platforms["${platform}"].`);
    }
    const currentUrl = typeof entry.url === 'string' ? entry.url : '';
    const match = currentUrl.match(API_ASSET_URL_RE);

    if (match) {
      const assetId = match[1];
      const browserUrl = byApiUrl.get(currentUrl.toLowerCase()) || byId.get(assetId);
      if (!browserUrl) {
        throw new Error(
          `Asset não encontrado para ${platform} (id=${assetId}, url=${currentUrl}).`
        );
      }
      nextPlatforms[platform] = { ...entry, url: browserUrl };
      replacements.push({ platform, from: currentUrl, to: browserUrl });
    } else {
      nextPlatforms[platform] = { ...entry };
    }
  }

  const updatedManifest = { ...manifest, platforms: nextPlatforms };
  validateLatestJsonUrls(updatedManifest, expectedRepo);

  return {
    manifest: updatedManifest,
    changed: replacements.length > 0,
    replacements,
  };
}

function parseArgs(argv) {
  const args = {
    manifest: '',
    assets: '',
    repo: process.env.GITHUB_REPOSITORY || 'rodrigolessadev/toolbox',
    write: false,
    checkOnly: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--manifest') args.manifest = argv[++i] || '';
    else if (token === '--assets') args.assets = argv[++i] || '';
    else if (token === '--repo') args.repo = argv[++i] || '';
    else if (token === '--write') args.write = true;
    else if (token === '--check-only') args.checkOnly = true;
    else throw new Error(`Argumento desconhecido: ${token}`);
  }

  if (!args.manifest) throw new Error('Informe --manifest <caminho>.');
  if (!args.repo) throw new Error('Informe --repo <owner/repo>.');
  if (!args.checkOnly && !args.assets) {
    throw new Error('Informe --assets <caminho> ou use --check-only.');
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const manifestPath = path.resolve(args.manifest);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  if (args.checkOnly) {
    const platforms = validateLatestJsonUrls(manifest, args.repo);
    console.log(JSON.stringify({ ok: true, platforms }));
    return;
  }

  const rawAssets = JSON.parse(fs.readFileSync(path.resolve(args.assets), 'utf8'));
  const result = normalizeLatestJson(manifest, rawAssets, args.repo);

  if (args.write && result.changed) {
    fs.writeFileSync(manifestPath, `${JSON.stringify(result.manifest, null, 2)}\n`, 'utf8');
  }

  console.log(
    JSON.stringify({
      ok: true,
      changed: result.changed,
      replacements: result.replacements,
    })
  );
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isCli) {
  try {
    main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
