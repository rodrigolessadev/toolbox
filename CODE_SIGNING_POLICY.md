# Code Signing Policy — Toolbox

Esta política descreve como os artefatos oficiais do **Toolbox** são construídos, revisados, verificados e (futuramente) assinados.

## Status Atual

- Os instaladores Windows (`.exe` NSIS e `.msi`) **ainda não possuem assinatura Authenticode** (a candidatura ao programa **SignPath Foundation** foi avaliada em `2026-12-30` e adiada até o projeto atingir maior visibilidade pública; detalhes em [`docs/signpath-onboarding.md`](./docs/signpath-onboarding.md)).
- A integridade e autenticidade das releases oficiais são garantidas atualmente por:
  - **Assinatura criptográfica minisign** do manifesto de atualização (`latest.json` do Tauri Updater).
  - **Checksums `SHA256SUMS.txt`** publicados em cada release.
  - **SBOM CycloneDX (`sbom.cdx.json`)** anexado a cada release.
  - **Builds reproduzíveis via GitHub Actions** com todas as actions pinadas por commit SHA completo.

> **Nota sobre atribuição SignPath:** a menção oficial *"Free code signing provided by SignPath.io, certificate by SignPath Foundation"* será adicionada a este arquivo somente após eventual aprovação e ativação da assinatura Authenticode.

## Artefatos Oficiais

- Instaladores Windows (`.exe` NSIS e `.msi`) e manifestos (`latest.json`, `SHA256SUMS.txt`, `sbom.cdx.json`) produzidos exclusivamente pelo workflow [`.github/workflows/release.yml`](./.github/workflows/release.yml) a partir de tags `v*` no repositório público `rodrigolessadev/toolbox`.

## Equipe & Responsabilidades

- **Committers e revisores:** Rodrigo Lessa (`@rodrigolessadev`).
- **Aprovadores de release / assinatura:** Rodrigo Lessa (`@rodrigolessadev`).

## Segurança & Privacidade

- **Política de segurança e reporte de vulnerabilidades:** [`SECURITY.md`](./SECURITY.md).
- **Política de privacidade:** [`PRIVACY.md`](./PRIVACY.md) (sem telemetria nem envio automático de dados; formulário manual de Feedback desabilitável via política corporativa).
- **Licença:** [`LICENSE`](./LICENSE) (MIT).
