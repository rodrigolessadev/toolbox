/**
 * Script de automação e preparação do Python Embedded para o instalador do Toolbox.
 *
 * Etapas:
 * 1. Baixa a distribuição oficial python-3.12.9-embed-amd64.zip do python.org.
 * 2. Valida o checksum SHA-256 oficial antes da extração.
 * 3. Extrai os binários para src-tauri/resources/runtime/python usando execFileSync (sem interpolação de shell).
 * 4. Habilita import site e site-packages no arquivo python312._pth.
 * 5. Instala as dependências essenciais (versões delimitadas) em Lib/site-packages.
 * 6. Valida a execução autônoma do interpretador.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PYTHON_VERSION = '3.12.9';
const EXPECTED_PYTHON_ABI = PYTHON_VERSION.split('.').slice(0, 2).join('.');
const PYTHON_EMBED_URL = `https://www.python.org/ftp/python/${PYTHON_VERSION}/python-${PYTHON_VERSION}-embed-amd64.zip`;
// SHA-256 oficial extraído de https://www.python.org/ftp/python/3.12.9/python-3.12.9-embed-amd64.zip.spdx.json
const PYTHON_EMBED_SHA256 = '615861fb801e8b04c847598db4e1e46e4b046295017caa37cb5486dde72b5865';
const PACKAGES = ['pywebview>=5.4,<7', 'boto3>=1.35,<2', 'requests>=2.32,<3'];

const RUNTIME_DIR = path.resolve(__dirname, '..', 'src-tauri', 'resources', 'runtime');
const TARGET_DIR = path.join(RUNTIME_DIR, 'python');
const ZIP_PATH = path.join(RUNTIME_DIR, `python-${PYTHON_VERSION}-embed.zip`);
const SITE_PACKAGES_DIR = path.join(TARGET_DIR, 'Lib', 'site-packages');

function log(msg) {
  console.log(`[RUNTIME-BUILD] ${msg}`);
}

function computeSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

async function verifySha256(filePath, expectedHex) {
  const actualHex = await computeSha256(filePath);
  if (actualHex.toLowerCase() !== expectedHex.toLowerCase()) {
    throw new Error(
      `Falha na verificação SHA-256 de ${path.basename(filePath)}: esperado ${expectedHex}, obtido ${actualHex}`
    );
  }
  log(`Checksum SHA-256 verificado com sucesso: ${actualHex}`);
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    log(`Baixando Python Embedded de: ${url}`);
    const file = fs.createWriteStream(dest);

    const request = (targetUrl, redirects = 0) => {
      if (redirects > 5) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error('Número máximo de redirecionamentos excedido.'));
      }
      if (!targetUrl.startsWith('https://')) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error(`Protocolo não permitido no download: ${targetUrl}`));
      }

      https.get(targetUrl, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          log(`Redirecionando para: ${response.headers.location}`);
          return request(response.headers.location, redirects + 1);
        }

        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => {});
          return reject(new Error(`Falha no download. HTTP Status: ${response.statusCode}`));
        }

        response.pipe(file);
        file.on('finish', () => {
          file.close(() => {
            log(`Download concluído: ${(fs.statSync(dest).size / (1024 * 1024)).toFixed(2)} MB`);
            resolve();
          });
        });
      }).on('error', (err) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(err);
      });
    };

    request(url);
  });
}

function extractZip(zipPath, targetDir) {
  log(`Extraindo ${path.basename(zipPath)} para ${targetDir}...`);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  if (process.platform === 'win32') {
    try {
      execFileSync('tar', ['-xf', zipPath, '-C', targetDir], { stdio: 'inherit' });
      log('Extração concluída com sucesso via tar.');
      return;
    } catch (e) {
      log(`Tentando extração via Python zipfile no Windows: ${e.message}`);
      execFileSync('python', ['-m', 'zipfile', '-e', zipPath, targetDir], { stdio: 'inherit' });
      return;
    }
  }

  // Fallback defensivo para Linux / Unix
  try {
    log('Executando extração via unzip no Linux...');
    execFileSync('unzip', ['-q', '-o', zipPath, '-d', targetDir], { stdio: 'inherit' });
  } catch (e) {
    log(`Tentando extração via módulo zipfile do Python 3: ${e.message}`);
    execFileSync('python3', ['-m', 'zipfile', '-e', zipPath, targetDir], { stdio: 'inherit' });
  }
}

function configurePthFile(targetDir) {
  log('Configurando arquivo ._pth para suportar módulos e site-packages...');
  const files = fs.readdirSync(targetDir);
  const pthFile = files.find((f) => f.endsWith('._pth'));

  if (!pthFile) {
    throw new Error('Arquivo ._pth não encontrado no diretório do Python Embedded!');
  }

  const pthPath = path.join(targetDir, pthFile);
  let content = fs.readFileSync(pthPath, 'utf8');

  content = content.replace(/^#\s*import site/m, 'import site');
  if (!content.includes('import site')) {
    content += '\nimport site\n';
  }

  const requiredPaths = ['.', 'Lib', 'Lib/site-packages'];
  for (const p of requiredPaths) {
    const regex = new RegExp(`^${p.replace('/', '[\\\\/]')}$`, 'm');
    if (!regex.test(content)) {
      content += `\n${p}\n`;
    }
  }

  fs.writeFileSync(pthPath, content.trim() + '\n', 'utf8');
  log(`Arquivo ${pthFile} configurado com sucesso.`);
}

function getPythonAbi(bin, prefixArgs = []) {
  try {
    const out = execFileSync(
      bin,
      [...prefixArgs, '-c', 'import sys; print(f"{sys.version_info[0]}.{sys.version_info[1]}")'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
    return out.trim();
  } catch {
    return null;
  }
}

function installPackages(targetSitePackages) {
  log(`Instalando dependências essenciais: ${PACKAGES.join(', ')}...`);
  if (!fs.existsSync(targetSitePackages)) {
    fs.mkdirSync(targetSitePackages, { recursive: true });
  }

  const pythonCandidates = [
    ['py', ['-3.12']],
    ['python', []],
    ['py', ['-3']],
  ];

  let selected = null;
  for (const [bin, prefixArgs] of pythonCandidates) {
    const abi = getPythonAbi(bin, prefixArgs);
    if (abi === EXPECTED_PYTHON_ABI) {
      selected = [bin, prefixArgs];
      log(`Interpretador compatível encontrado: ${bin} ${prefixArgs.join(' ')} (Python ${abi})`.trim());
      break;
    }
    if (abi) {
      log(
        `Ignorando ${bin} ${prefixArgs.join(' ')} (Python ${abi}): incompatível com o runtime embutido ${EXPECTED_PYTHON_ABI}.`.trim()
      );
    }
  }

  if (!selected) {
    throw new Error(
      `Nenhum interpretador Python ${EXPECTED_PYTHON_ABI} encontrado para instalar as dependências do runtime embutido. ` +
        `Instale/ative Python ${EXPECTED_PYTHON_ABI} para evitar binários nativos (.pyd) incompatíveis.`
    );
  }

  const [bin, prefixArgs] = selected;
  const args = [...prefixArgs, '-m', 'pip', 'install', '--target', targetSitePackages, '--no-user', ...PACKAGES];
  log(`Executando: ${bin} ${args.join(' ')}`);
  execFileSync(bin, args, { stdio: 'inherit' });

  log('Bibliotecas essenciais instaladas com sucesso no site-packages embutido.');
}

function validateEmbeddedPython(targetDir) {
  if (process.platform !== 'win32') {
    return;
  }
  log('Validando execução do interpretador Python embutido e importação dos módulos...');
  const pythonExe = path.join(targetDir, 'python.exe');

  if (!fs.existsSync(pythonExe)) {
    throw new Error(`Executável python.exe não encontrado em ${pythonExe}`);
  }

  const testScript =
    "import sys, webview, boto3, requests; print(f'[OK] Embedded Python {sys.version} pronto com pywebview, boto3 e requests!')";
  const out = execFileSync(pythonExe, ['-c', testScript], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PYTHONHOME: targetDir,
      PYTHONPATH: SITE_PACKAGES_DIR,
      PYTHONIOENCODING: 'utf-8',
    },
  });

  log(out.trim());
}

async function main() {
  log(`=== Verificando ambiente de runtime Python (v${PYTHON_VERSION}) ===`);

  if (process.platform !== 'win32') {
    log('Plataforma não-Windows detectada (Linux/macOS).');
    log('O runtime Python embutido (python.exe) é exclusivo para instaladores Windows.');
    log('Garantindo estrutura de diretórios para o empacotamento Tauri...');

    if (!fs.existsSync(TARGET_DIR)) {
      fs.mkdirSync(TARGET_DIR, { recursive: true });
    }
    const placeholder = path.join(TARGET_DIR, '.gitkeep');
    if (!fs.existsSync(placeholder)) {
      fs.writeFileSync(placeholder, '');
    }

    log('✔ Ambiente de runtime Linux validado (usará python3 do sistema / .venv dos plugins).');
    return;
  }

  log(`=== Iniciando montagem do Python Embedded v${PYTHON_VERSION} para Windows ===`);
  const pythonExe = path.join(TARGET_DIR, 'python.exe');
  const pywebviewDir = path.join(SITE_PACKAGES_DIR, 'webview');

  const needsDownload = !fs.existsSync(pythonExe);
  const needsPackages = !fs.existsSync(pywebviewDir);

  if (needsDownload) {
    if (!fs.existsSync(ZIP_PATH)) {
      await downloadFile(PYTHON_EMBED_URL, ZIP_PATH);
    }
    try {
      await verifySha256(ZIP_PATH, PYTHON_EMBED_SHA256);
    } catch (err) {
      if (fs.existsSync(ZIP_PATH)) {
        fs.unlinkSync(ZIP_PATH);
      }
      throw err;
    }
    extractZip(ZIP_PATH, TARGET_DIR);
    if (fs.existsSync(ZIP_PATH)) {
      fs.unlinkSync(ZIP_PATH);
    }
  } else {
    log(`✔ Python Embedded já extraído em: ${TARGET_DIR}`);
  }

  configurePthFile(TARGET_DIR);

  if (needsPackages) {
    installPackages(SITE_PACKAGES_DIR);
  } else {
    log(`✔ Dependências (${PACKAGES.join(', ')}) já instaladas em ${SITE_PACKAGES_DIR}`);
  }

  validateEmbeddedPython(TARGET_DIR);
  log('🎉 Setup do Runtime Embutido finalizado com sucesso!');
}

main().catch((err) => {
  console.error(`❌ [RUNTIME-BUILD ERRO] ${err.message}`);
  process.exit(1);
});
