/**
 * Helpers para consumir a API do GitHub Releases.
 * Usado pelos endpoints serverless e pelo cliente.
 */

const GITHUB_API = 'https://api.github.com';
const PLUGINS_REPO = 'rodrigolessadev/toolbox-plugins';
const PLUGINS_CATALOG_RAW_URL =
  'https://raw.githubusercontent.com/rodrigolessadev/toolbox-plugins/main/catalog.json';

const STANDALONE_INSTALLER_PREFIX: Record<string, string> = {
  'logon-aws': 'LogonAWS-Setup',
};

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  content_type: string;
}

export interface Release {
  tag_name: string;
  name: string;
  body: string;
  html_url: string;
  published_at: string;
  prerelease: boolean;
  draft: boolean;
  assets: ReleaseAsset[];
}

export interface LatestReleaseResponse {
  tag: string;
  name: string;
  published_at: string;
  html_url: string;
  body: string;
  installer: ReleaseAsset | null; // default windows exe
  windows_installer: ReleaseAsset | null;
  windows_msi: ReleaseAsset | null;
  linux_deb: ReleaseAsset | null;
  linux_appimage: ReleaseAsset | null;
  has_windows: boolean;
  has_linux: boolean;
  is_parity: boolean;
  size_mb: number;
  all_assets: ReleaseAsset[];
}

function getRepo(): string {
  // Em produção, defina PUBLIC_GITHUB_REPO no painel da Vercel.
  const repo = import.meta.env.PUBLIC_GITHUB_REPO || 'rodrigolessadev/toolbox';
  return repo;
}

export async function fetchLatestRelease(): Promise<LatestReleaseResponse | null> {
  const repo = getRepo();
  const res = await fetch(`${GITHUB_API}/repos/${repo}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`GitHub API error: ${res.status}`);
  }

  const data: Release = await res.json();

  const windows_installer =
    data.assets.find((a) => /setup.*\.exe$/i.test(a.name)) ||
    data.assets.find((a) => /\.exe$/i.test(a.name)) ||
    null;

  const windows_msi =
    data.assets.find((a) => /\.msi$/i.test(a.name)) ||
    null;

  const linux_deb =
    data.assets.find((a) => /\.deb$/i.test(a.name)) ||
    null;

  const linux_appimage =
    data.assets.find((a) => /\.appimage$/i.test(a.name)) ||
    null;

  const has_windows = Boolean(windows_installer || windows_msi);
  const has_linux = Boolean(linux_deb || linux_appimage);
  const is_parity = has_windows && has_linux;

  // Preferir o instalador Windows; cair para o primeiro asset.
  const installer = windows_installer || data.assets[0] || null;

  return {
    tag: data.tag_name,
    name: data.name || data.tag_name,
    published_at: data.published_at,
    html_url: data.html_url,
    body: data.body,
    installer,
    windows_installer,
    windows_msi,
    linux_deb,
    linux_appimage,
    has_windows,
    has_linux,
    is_parity,
    size_mb: installer ? +(installer.size / 1024 / 1024).toFixed(2) : 0,
    all_assets: data.assets,
  };
}

export async function fetchAllReleases(perPage = 20): Promise<Release[]> {
  const repo = getRepo();
  const res = await fetch(
    `${GITHUB_API}/repos/${repo}/releases?per_page=${perPage}`,
    { headers: { Accept: 'application/vnd.github+json' } }
  );

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status}`);
  }

  return (await res.json()) as Release[];
}

export interface PluginStandaloneRelease {
  plugin_id: string;
  version: string;
  tag_name: string;
  html_url: string;
  published_at: string;
  installer_asset: ReleaseAsset | null;
  zip_asset: ReleaseAsset | null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePluginReleaseVersion(tagName: string, pluginId: string): string | null {
  const normalized = tagName.trim().replace(/^v/i, '');
  const pattern = new RegExp(`^${escapeRegExp(pluginId)}-(\\d+\\.\\d+\\.\\d+)$`);
  const match = normalized.match(pattern);
  return match ? match[1] : null;
}

function pickInstallerAsset(assets: ReleaseAsset[]): ReleaseAsset | null {
  return (
    assets.find((a) => /setup.*\.exe$/i.test(a.name)) ||
    assets.find((a) => /\.exe$/i.test(a.name)) ||
    null
  );
}

function pickZipAsset(assets: ReleaseAsset[], pluginId: string): ReleaseAsset | null {
  const exactName = `${pluginId}.zip`.toLowerCase();
  return (
    assets.find((a) => a.name.toLowerCase() === exactName) ||
    assets.find((a) => /\.zip$/i.test(a.name)) ||
    null
  );
}

async function fetchPluginFromCatalogFallback(pluginId: string): Promise<PluginStandaloneRelease | null> {
  const res = await fetch(PLUGINS_CATALOG_RAW_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'toolbox-site' },
  });
  if (!res.ok) return null;

  const payload = await res.json();
  const entries = Array.isArray(payload) ? payload : Array.isArray(payload?.plugins) ? payload.plugins : [];
  const item = entries.find((entry: { id?: string }) => entry?.id === pluginId);
  const rawVersion = typeof item?.version === 'string' ? item.version.trim().replace(/^v/i, '') : '';
  if (!/^\d+\.\d+\.\d+$/.test(rawVersion)) return null;

  const tagName = `${pluginId}-${rawVersion}`;
  const prefix = STANDALONE_INSTALLER_PREFIX[pluginId];
  const installerAsset: ReleaseAsset | null = prefix
    ? {
        name: `${prefix}-${rawVersion}.exe`,
        browser_download_url: `https://github.com/${PLUGINS_REPO}/releases/download/${tagName}/${prefix}-${rawVersion}.exe`,
        size: 0,
        content_type: 'application/vnd.microsoft.portable-executable',
      }
    : null;

  return {
    plugin_id: pluginId,
    version: rawVersion,
    tag_name: tagName,
    html_url: `https://github.com/${PLUGINS_REPO}/releases/tag/${tagName}`,
    published_at: '',
    installer_asset: installerAsset,
    zip_asset: {
      name: `${pluginId}.zip`,
      browser_download_url: `https://github.com/${PLUGINS_REPO}/releases/download/${tagName}/${pluginId}.zip`,
      size: 0,
      content_type: 'application/zip',
    },
  };
}

export async function fetchLatestPluginStandaloneRelease(
  pluginId: string
): Promise<PluginStandaloneRelease | null> {
  try {
    const res = await fetch(`${GITHUB_API}/repos/${PLUGINS_REPO}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'toolbox-site' },
    });

    if (!res.ok) {
      return await fetchPluginFromCatalogFallback(pluginId);
    }

    const releases = (await res.json()) as Release[];
    const matching = releases
      .filter((rel) => !rel.draft && !rel.prerelease)
      .map((rel) => ({ rel, version: parsePluginReleaseVersion(rel.tag_name, pluginId) }))
      .filter((entry): entry is { rel: Release; version: string } => Boolean(entry.version));

    if (matching.length === 0) {
      return await fetchPluginFromCatalogFallback(pluginId);
    }

    const withExe = matching.find(({ rel }) => Boolean(pickInstallerAsset(rel.assets)));
    const chosen = withExe || matching[0];

    return {
      plugin_id: pluginId,
      version: chosen.version,
      tag_name: chosen.rel.tag_name,
      html_url: chosen.rel.html_url,
      published_at: chosen.rel.published_at,
      installer_asset: pickInstallerAsset(chosen.rel.assets),
      zip_asset: pickZipAsset(chosen.rel.assets, pluginId),
    };
  } catch {
    try {
      return await fetchPluginFromCatalogFallback(pluginId);
    } catch {
      return null;
    }
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
