#!/usr/bin/env python3
"""Atualiza ou cria páginas de plugins em site/src/content/plugins/<plugin_id>.md.

Projetado para ser executado pelo workflow `.github/workflows/plugin-docs-sync.yml`
sem dependências externas (100% Python stdlib).

Regras de segurança e preservação:
- Sanitiza `plugin_id` e `version` e impede path traversal fora de `plugins_dir`.
- Para plugins existentes, atualiza SOMENTE chaves conhecidas do frontmatter,
  preservando ordem e chaves extras (ex.: `has_standalone_windows: true`).
- Preserva intacto o corpo Markdown manual, gerenciando apenas o bloco delimitado
  por `<!-- docs-sync:start -->` e `<!-- docs-sync:end -->`.
- Para plugins novos, gera frontmatter compatível com `site/src/content.config.ts`
  a partir de `readme_markdown` (ou fallback com `manifest` e `release_notes`).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PLUGIN_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]*$")
VERSION_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[a-zA-Z0-9._-]+)?$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
FRONTMATTER_KEY_RE = re.compile(r"^([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*(.*)$")

SYNC_START = "<!-- docs-sync:start -->"
SYNC_END = "<!-- docs-sync:end -->"
SYNC_BLOCK_RE = re.compile(
    rf"\n?{re.escape(SYNC_START)}.*?{re.escape(SYNC_END)}\n?",
    re.DOTALL,
)
VALID_SYNC_MODES = {"release", "readme_source"}

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PLUGINS_DIR = REPO_ROOT / "site" / "src" / "content" / "plugins"


def normalize_sync_mode(raw_mode: Any) -> str:
    clean = str(raw_mode or "").strip().lower()
    return clean if clean in VALID_SYNC_MODES else "release"


def _strip_leading_h1(markdown: str) -> str:
    """Remove apenas um '# Título' inicial redundante (o header card de [id].astro já exibe o H1)."""
    lines = markdown.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    idx = 0
    while idx < len(lines) and not lines[idx].strip():
        idx += 1
    if idx < len(lines) and re.match(r"^#\s+\S", lines[idx]):
        idx += 1
        while idx < len(lines) and not lines[idx].strip():
            idx += 1
        return "\n".join(lines[idx:]).strip()
    return "\n".join(lines).strip()


def validate_plugin_id(plugin_id: str) -> str:
    clean = str(plugin_id or "").strip()
    if not clean or not PLUGIN_ID_RE.match(clean):
        raise ValueError(
            f"plugin_id inválido: {plugin_id!r}. Use apenas letras minúsculas, números, '-' ou '_'."
        )
    return clean


def validate_version(version: str) -> str:
    clean = str(version or "").strip()
    if clean.startswith("v") and len(clean) > 1 and clean[1].isdigit():
        clean = clean[1:]
    if not clean or not VERSION_RE.match(clean):
        raise ValueError(
            f"version inválida: {version!r}. Esperado formato SemVer X.Y.Z (ou X.Y.Z-prerelease)."
        )
    return clean


def resolve_plugin_file(plugins_dir: Path, plugin_id: str) -> Path:
    base = plugins_dir.resolve()
    target = (base / f"{plugin_id}.md").resolve()
    if target.parent != base:
        raise ValueError(f"Caminho fora do diretório permitido: {target}")
    return target


def split_frontmatter(text: str) -> tuple[list[str] | None, str]:
    """Separa linhas do frontmatter YAML e o corpo Markdown."""
    normalized = text.replace("\r\n", "\n").replace("\r", "\n")
    if not normalized.startswith("---\n"):
        return None, normalized
    lines = normalized.split("\n")
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            fm_lines = lines[1:idx]
            body = "\n".join(lines[idx + 1 :])
            return fm_lines, body
    return None, normalized


def parse_frontmatter_entries(fm_lines: list[str]) -> list[tuple[str | None, list[str]]]:
    """Agrupa linhas de frontmatter preservando ordem, comentários e blocos multilinha."""
    entries: list[tuple[str | None, list[str]]] = []
    i = 0
    total = len(fm_lines)
    while i < total:
        line = fm_lines[i]
        match = FRONTMATTER_KEY_RE.match(line)
        if not match:
            entries.append((None, [line]))
            i += 1
            continue
        key = match.group(1)
        block = [line]
        i += 1
        while i < total:
            nxt = fm_lines[i]
            if nxt.startswith((" ", "\t")) or nxt.lstrip().startswith("- "):
                block.append(nxt)
                i += 1
            else:
                break
        entries.append((key, block))
    return entries


def format_yaml_scalar(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, list):
        clean_items = [str(item).strip() for item in value if str(item).strip()]
        return json.dumps(clean_items, ensure_ascii=False)
    text = str(value).replace("\r\n", " ").replace("\r", " ").replace("\n", " ").strip()
    return json.dumps(text, ensure_ascii=False)


def _normalize_tags(raw_tags: Any) -> list[str] | None:
    if raw_tags is None:
        return None
    if isinstance(raw_tags, list):
        cleaned = [str(t).strip() for t in raw_tags if str(t).strip()]
        return cleaned if cleaned else None
    if isinstance(raw_tags, str):
        cleaned = [t.strip() for t in raw_tags.split(",") if t.strip()]
        return cleaned if cleaned else None
    return None


def _pick_str(*candidates: Any) -> str | None:
    for item in candidates:
        if isinstance(item, str) and item.strip():
            return item.strip()
    return None


def _sanitize_url(url: Any) -> str | None:
    if not isinstance(url, str):
        return None
    clean = url.strip()
    if clean.startswith("https://") or clean.startswith("http://"):
        return clean
    return None


def _build_sync_block(version: str, release_notes: str) -> str:
    notes = (release_notes or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    marker = f"<!-- docs-sync: v{version} -->"
    if not notes:
        return f"{SYNC_START}\n{marker}\n{SYNC_END}"
    return f"{SYNC_START}\n{marker}\n\n## 🆕 Novidades na v{version}\n\n{notes}\n{SYNC_END}"


def apply_sync_block(body: str, version: str, release_notes: str) -> str:
    """Insere ou substitui de forma idempotente o bloco docs-sync no corpo Markdown."""
    clean_body = body.replace("\r\n", "\n").replace("\r", "\n")
    block = _build_sync_block(version, release_notes)
    if SYNC_BLOCK_RE.search(clean_body):
        updated = SYNC_BLOCK_RE.sub(lambda _: f"\n{block}\n", clean_body, count=1)
        return updated.rstrip("\n") + "\n"
    trimmed = clean_body.strip("\n")
    if not trimmed:
        return f"\n{block}\n"
    return f"\n{trimmed}\n\n---\n\n{block}\n"


def _extract_updates(payload: dict[str, Any], plugin_id: str, version: str) -> dict[str, Any]:
    manifest = payload.get("manifest") if isinstance(payload.get("manifest"), dict) else {}
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    raw_updated = _pick_str(payload.get("updated_at"))
    updated_at = raw_updated if raw_updated and DATE_RE.match(raw_updated) else today

    download_url = _sanitize_url(payload.get("download_url") or manifest.get("download_url"))
    if not download_url:
        download_url = (
            f"https://github.com/rodrigolessadev/toolbox-plugins/releases/download/"
            f"{plugin_id}-{version}/{plugin_id}.zip"
        )

    updates: dict[str, Any] = {
        "version": version,
        "updated_at": updated_at,
        "download_url": download_url,
    }

    name = _pick_str(manifest.get("name"), payload.get("name"))
    if name:
        updates["name"] = name
    description = _pick_str(manifest.get("description"), payload.get("description"))
    if description:
        updates["description"] = description
    icon = _pick_str(manifest.get("icon"), payload.get("icon"))
    if icon:
        updates["icon"] = icon
    tags = _normalize_tags(manifest.get("tags") if "tags" in manifest else payload.get("tags"))
    if tags is not None:
        updates["tags"] = tags

    return updates


def _update_existing_frontmatter(
    fm_lines: list[str],
    updates: dict[str, Any],
    plugin_id: str,
) -> list[str]:
    entries = parse_frontmatter_entries(fm_lines)
    seen_keys: set[str] = set()
    new_lines: list[str] = []

    for key, block in entries:
        if key is None:
            new_lines.extend(block)
            continue
        seen_keys.add(key)
        if key in updates:
            new_lines.append(f"{key}: {format_yaml_scalar(updates[key])}")
        else:
            new_lines.extend(block)

    if "id" not in seen_keys:
        new_lines.insert(0, f"id: {format_yaml_scalar(plugin_id)}")

    for key, val in updates.items():
        if key not in seen_keys:
            new_lines.append(f"{key}: {format_yaml_scalar(val)}")

    return new_lines


def _build_new_document(
    payload: dict[str, Any],
    plugin_id: str,
    version: str,
    updates: dict[str, Any],
) -> str:
    manifest = payload.get("manifest") if isinstance(payload.get("manifest"), dict) else {}
    name = updates.get("name") or plugin_id
    description = updates.get("description") or f"Plugin {name} para o Toolbox."
    author = _pick_str(manifest.get("author"), payload.get("author")) or "Rodrigo Lessa"
    language = _pick_str(manifest.get("language"), payload.get("language")) or "python"
    command = _pick_str(manifest.get("command"), payload.get("command")) or plugin_id
    icon = updates.get("icon") or "puzzle"
    tags = updates.get("tags") or ["plugin", plugin_id]
    download_url = updates["download_url"]
    updated_at = updates["updated_at"]

    fm_pairs: list[tuple[str, Any]] = [
        ("id", plugin_id),
        ("name", name),
        ("description", description),
        ("version", version),
        ("author", author),
        ("language", language),
        ("command", command),
        ("icon", icon),
        ("tags", tags),
        ("download_url", download_url),
        ("updated_at", updated_at),
    ]
    if manifest.get("has_standalone_windows") is True or payload.get("has_standalone_windows") is True:
        fm_pairs.append(("has_standalone_windows", True))

    fm_text = "\n".join(f"{k}: {format_yaml_scalar(v)}" for k, v in fm_pairs)

    raw_readme = str(payload.get("readme_markdown") or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    release_notes = str(payload.get("release_notes") or "").strip()

    if raw_readme:
        _, stripped_readme = split_frontmatter(raw_readme)
        readme_body = _strip_leading_h1(stripped_readme) if normalize_sync_mode(payload.get("sync_mode")) == "readme_source" else stripped_readme.strip()
        if normalize_sync_mode(payload.get("sync_mode")) == "readme_source":
            body_core = readme_body
        elif not readme_body.startswith("#"):
            body_core = f"# {name}\n\n{readme_body}"
        else:
            body_core = readme_body
        if normalize_sync_mode(payload.get("sync_mode")) != "readme_source" and f"`{command}`" not in body_core and "## 🚀 Como Abrir" not in body_core:
            body_core = (
                f"{body_core}\n\n---\n\n"
                f"## 🚀 Como Abrir o Plugin\n\n"
                f"1. Abra o **Toolbox** (`Ctrl + Space`).\n"
                f"2. Digite `{command}` e pressione `Enter`."
            )
    else:
        body_core = (
            f"# {name}\n\n"
            f"{description}\n\n---\n\n"
            f"## 🚀 Como Abrir o Plugin\n\n"
            f"1. Abra o **Toolbox** (`Ctrl + Space`).\n"
            f"2. Digite `{command}` e pressione `Enter`."
        )

    if normalize_sync_mode(payload.get("sync_mode")) == "readme_source" and not release_notes.strip():
        final_body = f"\n{body_core.strip()}\n" if body_core.strip() else "\n"
    else:
        final_body = apply_sync_block(body_core, version, release_notes)
    return f"---\n{fm_text}\n---\n{final_body}"


def process_payload(
    payload: dict[str, Any],
    plugins_dir: Path = DEFAULT_PLUGINS_DIR,
    dry_run: bool = False,
) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValueError("Payload deve ser um objeto JSON.")

    plugin_id = validate_plugin_id(payload.get("plugin_id", ""))
    version = validate_version(payload.get("version", ""))
    sync_mode = normalize_sync_mode(payload.get("sync_mode"))
    target = resolve_plugin_file(plugins_dir, plugin_id)
    updates = _extract_updates(payload, plugin_id, version)
    release_notes = str(payload.get("release_notes") or "")
    raw_readme = str(payload.get("readme_markdown") or "").replace("\r\n", "\n").replace("\r", "\n").strip()

    previous_content = ""
    if target.exists():
        action = "updated"
        previous_content = target.read_text(encoding="utf-8")
        fm_lines, body = split_frontmatter(previous_content)
        if fm_lines is None:
            new_content = _build_new_document(payload, plugin_id, version, updates)
        else:
            new_fm = _update_existing_frontmatter(fm_lines, updates, plugin_id)
            if sync_mode == "readme_source" and raw_readme:
                _, stripped_readme = split_frontmatter(raw_readme)
                mirrored = _strip_leading_h1(stripped_readme)
                if release_notes.strip():
                    new_body = apply_sync_block(mirrored, version, release_notes)
                else:
                    new_body = f"\n{mirrored}\n"
            else:
                new_body = apply_sync_block(body, version, release_notes)
            new_content = f"---\n" + "\n".join(new_fm) + f"\n---\n{new_body}"
    else:
        action = "created"
        new_content = _build_new_document(payload, plugin_id, version, updates)

    has_changes = new_content != previous_content
    if has_changes and not dry_run:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(new_content, encoding="utf-8")

    return {
        "action": action,
        "plugin_id": plugin_id,
        "version": version,
        "sync_mode": sync_mode,
        "previous_version": str(payload.get("previous_version") or "").strip(),
        "bump_type": str(payload.get("bump_type") or "").strip(),
        "release_url": _sanitize_url(payload.get("release_url")) or "",
        "download_url": updates["download_url"],
        "path": str(target),
        "has_changes": has_changes,
        "dry_run": dry_run,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Atualiza/cria docs de plugin em site/src/content/plugins/.")
    parser.add_argument("--payload", required=True, help="Caminho para arquivo JSON com o payload plugin-docs-sync.")
    parser.add_argument("--plugins-dir", default=str(DEFAULT_PLUGINS_DIR), help="Diretório destino dos .md de plugins.")
    parser.add_argument("--output", default="", help="Arquivo opcional para salvar o resumo JSON.")
    parser.add_argument("--dry-run", action="store_true", help="Não grava alterações em disco.")
    args = parser.parse_args(argv)

    payload_path = Path(args.payload)
    payload = json.loads(payload_path.read_text(encoding="utf-8"))
    result = process_payload(payload, plugins_dir=Path(args.plugins_dir), dry_run=bool(args.dry_run))

    summary_json = json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        Path(args.output).write_text(summary_json + "\n", encoding="utf-8")
    print(summary_json)
    return 0


if __name__ == "__main__":
    sys.exit(main())
