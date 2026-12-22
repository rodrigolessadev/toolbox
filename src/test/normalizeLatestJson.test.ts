import { describe, expect, it } from 'vitest';
import {
  normalizeLatestJson,
  validateLatestJsonUrls,
  type LatestJsonManifest,
} from '../../scripts/normalize-latest-json.js';

const REPO = 'rodrigolessadev/toolbox';

const V137_ASSETS = {
  assets: [
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921208223`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_amd64.AppImage.tar.gz`,
      name: 'Toolbox_1.37.0_amd64.AppImage.tar.gz',
    },
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921207894`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_amd64.AppImage`,
      name: 'Toolbox_1.37.0_amd64.AppImage',
    },
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921207759`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_amd64.deb`,
      name: 'Toolbox_1.37.0_amd64.deb',
    },
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921220549`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_x64_en-US.msi.zip`,
      name: 'Toolbox_1.37.0_x64_en-US.msi.zip',
    },
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921220386`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_x64_en-US.msi`,
      name: 'Toolbox_1.37.0_x64_en-US.msi',
    },
    {
      apiUrl: `https://api.github.com/repos/${REPO}/releases/assets/921220692`,
      url: `https://github.com/${REPO}/releases/download/v1.37.0/Toolbox_1.37.0_x64-setup.exe`,
      name: 'Toolbox_1.37.0_x64-setup.exe',
    },
  ],
};

function makeV137Manifest(): LatestJsonManifest {
  return {
    version: '1.37.0',
    notes: 'Notas da release',
    pub_date: '2026-12-22T11:23:53.932Z',
    platforms: {
      'linux-x86_64': {
        signature: 'sig-linux-tar',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921208223`,
      },
      'linux-x86_64-appimage': {
        signature: 'sig-linux-appimage',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921207894`,
      },
      'linux-x86_64-deb': {
        signature: 'sig-linux-deb',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921207759`,
      },
      'windows-x86_64': {
        signature: 'sig-win-msi-zip',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921220549`,
      },
      'windows-x86_64-msi': {
        signature: 'sig-win-msi',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921220386`,
      },
      'windows-x86_64-nsis': {
        signature: 'sig-win-nsis',
        url: `https://api.github.com/repos/${REPO}/releases/assets/921220692`,
      },
    },
  };
}

describe('normalize-latest-json', () => {
  it('converte todas as URLs api.github.com para browser_download_url preservando metadados e assinaturas', () => {
    const manifest = makeV137Manifest();
    const res = normalizeLatestJson(manifest, V137_ASSETS, REPO);

    expect(res.changed).toBe(true);
    expect(res.replacements).toHaveLength(6);
    expect(res.manifest.version).toBe(manifest.version);
    expect(res.manifest.notes).toBe(manifest.notes);
    expect(res.manifest.pub_date).toBe(manifest.pub_date);

    for (const [platform, entry] of Object.entries(res.manifest.platforms)) {
      expect(entry.signature).toBe(manifest.platforms[platform].signature);
      expect(entry.url.startsWith(`https://github.com/${REPO}/releases/download/v1.37.0/`)).toBe(true);
      expect(entry.url).not.toContain('api.github.com');
    }

    // Idempotência: rodar novamente não altera nada
    const second = normalizeLatestJson(res.manifest, V137_ASSETS, REPO);
    expect(second.changed).toBe(false);
    expect(second.replacements).toHaveLength(0);
  });

  it('suporta formato da REST API (url api + browser_download_url)', () => {
    const manifest: LatestJsonManifest = {
      version: '1.38.0',
      platforms: {
        'windows-x86_64': {
          signature: 'sig',
          url: `https://api.github.com/repos/${REPO}/releases/assets/42`,
        },
      },
    };
    const res = normalizeLatestJson(
      manifest,
      [
        {
          id: 42,
          url: `https://api.github.com/repos/${REPO}/releases/assets/42`,
          browser_download_url: `https://github.com/${REPO}/releases/download/v1.38.0/Toolbox_1.38.0_x64_en-US.msi.zip`,
        },
      ],
      REPO
    );
    expect(res.changed).toBe(true);
    expect(res.manifest.platforms['windows-x86_64'].url).toBe(
      `https://github.com/${REPO}/releases/download/v1.38.0/Toolbox_1.38.0_x64_en-US.msi.zip`
    );
  });

  it('falha explicitamente quando asset referenciado não existe', () => {
    const manifest: LatestJsonManifest = {
      version: '1.37.0',
      platforms: {
        'windows-x86_64': {
          signature: 'sig',
          url: `https://api.github.com/repos/${REPO}/releases/assets/999999`,
        },
      },
    };
    expect(() => normalizeLatestJson(manifest, V137_ASSETS, REPO)).toThrow(/999999/);
  });

  it('validateLatestJsonUrls rejeita api.github.com, platforms vazio e prefixo inválido', () => {
    expect(() =>
      validateLatestJsonUrls({ version: '1.0.0', platforms: {} }, REPO)
    ).toThrow(/platforms vazio/);

    expect(() => validateLatestJsonUrls(makeV137Manifest(), REPO)).toThrow(/api\.github\.com/);

    expect(() =>
      validateLatestJsonUrls(
        {
          version: '1.0.0',
          platforms: {
            'windows-x86_64': { url: 'https://evil.example.com/file.msi.zip' },
          },
        },
        REPO
      )
    ).toThrow(/fora do prefixo/);

    const valid = normalizeLatestJson(makeV137Manifest(), V137_ASSETS, REPO).manifest;
    expect(validateLatestJsonUrls(valid, REPO)).toHaveLength(6);
  });
});
