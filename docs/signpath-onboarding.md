# Onboarding — Assinatura Authenticode Gratuita (SignPath Foundation)

Este documento descreve o processo para habilitar assinatura **Authenticode Windows gratuita (US\$ 0)** nos instaladores `.exe` e `.msi` do **Toolbox** por meio do programa **SignPath Foundation** para projetos open-source, complementando a assinatura criptográfica **minisign** já existente no `latest.json`.

> **Status atual no CI:** os steps de assinatura em [`.github/workflows/release.yml`](../.github/workflows/release.yml) já estão preparados e **são ativados automaticamente apenas quando os 4 secrets abaixo existem**. Enquanto a aprovação do SignPath não ocorrer, as releases continuam sendo publicadas normalmente sem falhar.

---

## 1. Checklist de Elegibilidade

Antes de enviar a aplicação, confirme os requisitos exigidos pelo SignPath Foundation:

- [ ] Repositório público no GitHub (`https://github.com/rodrigolessadev/toolbox`);
- [ ] Licença open-source aprovada pela OSI (**MIT License**);
- [ ] Builds gerados de forma transparente e reproduzível via **GitHub Actions** (já configurado com actions pinadas por SHA completo);
- [ ] Política pública de segurança publicada ([`SECURITY.md`](../SECURITY.md) e [`PRIVACY.md`](../PRIVACY.md));
- [ ] **Code Signing Policy** pública definida (minuta na Seção 2 abaixo);
- [ ] Equipe de revisão/aprovação definida (nomeação de ao menos 1 aprovador responsável pelas releases).

---

## 2. Minuta — Code Signing Policy Pública

Publique uma página ou seção pública (ex.: no `README.md`, `SECURITY.md` ou página no site) com o texto abaixo adaptado:

> ### Code Signing Policy — Toolbox
>
> Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).
>
> - **Artefatos assinados:** instaladores Windows oficiais (`.exe` NSIS e `.msi`) construídos exclusivamente pelo workflow `.github/workflows/release.yml` a partir de tags `v*` no repositório `rodrigolessadev/toolbox`.
> - **Committers e revisores:** Rodrigo Lessa (`@rodrigolessadev`).
> - **Aprovadores de assinatura:** Rodrigo Lessa (`@rodrigolessadev`).
> - **Política de privacidade:** este programa não envia dados pessoais nem telemetria; detalhes completos em [`PRIVACY.md`](../PRIVACY.md).

---

## 3. Passo a Passo de Submissão

1. Acesse [https://signpath.io/solutions/open-source-community](https://signpath.io/solutions/open-source-community) ou [https://signpath.org/](https://signpath.org/) (portal da SignPath Foundation).
2. Preencha o formulário de aplicação indicando:
   - URL do repositório (`https://github.com/rodrigolessadev/toolbox`);
   - Licença (`MIT`);
   - Link público para a **Code Signing Policy** e para [`SECURITY.md`](../SECURITY.md);
   - Link do workflow de release (`.github/workflows/release.yml`).
3. Após aprovação da organização no SignPath:
   - Crie o **Project** (ex.: `toolbox`);
   - Configure o **GitHub Actions Trusted Build System** apontando para `rodrigolessadev/toolbox`;
   - Crie a **Signing Policy** (ex.: `release-signing`) exigindo aprovação manual ou automática somente para tags `v*`;
   - Configure a **Artifact Configuration** aceitando `*.exe` e `*.msi` (zip `windows-installers-unsigned` enviado por `actions/upload-artifact`).
4. Gere um **CI User API Token** com escopo restrito à submissão de assinatura da política do projeto.

---

## 4. GitHub Secrets Necessários

Cadastre os 4 secrets abaixo em **Settings → Secrets and variables → Actions** do repositório `rodrigolessadev/toolbox`:

| Secret | Descrição | Exemplo |
|---|---|---|
| `SIGNPATH_API_TOKEN` | Token REST da conta CI User no SignPath | *(valor secreto)* |
| `SIGNPATH_ORG_ID` | Organization ID exibido nas configurações da organização no SignPath | `00000000-0000-0000-0000-000000000000` |
| `SIGNPATH_PROJECT_SLUG` | Slug do projeto criado no SignPath | `toolbox` |
| `SIGNPATH_SIGNING_POLICY_SLUG` | Slug da política de assinatura configurada | `release-signing` |

---

## 5. Como Funciona no Pipeline

Quando os 4 secrets estão presentes no job `release` (`windows-latest`):

1. O step `Check SignPath configuration` define `steps.signpath_check.outputs.enabled=true`.
2. Os instaladores gerados em `src-tauri/target/release/bundle/{nsis,msi}` são enviados via `actions/upload-artifact` (pinada por SHA completo).
3. `signpath/github-action-submit-signing-request` (pinada por SHA completo) submete a requisição, aguarda a assinatura e baixa os arquivos assinados para `signed-windows/`.
4. Os binários assinados substituem os não assinados na release via `gh release upload --clobber`.
5. Somente **após** essa substituição o job `publish-integrity-artifacts` calcula e publica `SHA256SUMS.txt` e `sbom.cdx.json`, garantindo que os hashes publicados correspondam exatamente aos instaladores finais assinados.
