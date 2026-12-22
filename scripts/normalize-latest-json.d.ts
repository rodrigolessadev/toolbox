export interface LatestJsonPlatformEntry {
  signature?: string;
  url: string;
  [key: string]: unknown;
}

export interface LatestJsonManifest {
  version: string;
  notes?: string;
  pub_date?: string;
  platforms: Record<string, LatestJsonPlatformEntry>;
  [key: string]: unknown;
}

export interface ReleaseAssetLike {
  id?: number | string;
  apiUrl?: string;
  url?: string;
  browser_download_url?: string;
  name?: string;
}

export interface NormalizeResult {
  manifest: LatestJsonManifest;
  changed: boolean;
  replacements: Array<{ platform: string; from: string; to: string }>;
}

export function normalizeLatestJson(
  manifest: LatestJsonManifest,
  rawAssets: ReleaseAssetLike[] | { assets: ReleaseAssetLike[] },
  expectedRepo: string
): NormalizeResult;

export function validateLatestJsonUrls(
  manifest: LatestJsonManifest,
  expectedRepo: string
): string[];
