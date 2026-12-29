"""Testes unitários para scripts/update-plugin-doc.py (100% stdlib unittest)."""

from __future__ import annotations

import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT_PATH = Path(__file__).resolve().parent / "update-plugin-doc.py"
SPEC = importlib.util.spec_from_file_location("update_plugin_doc", SCRIPT_PATH)
assert SPEC and SPEC.loader
mod = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)


class TestUpdatePluginDoc(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.plugins_dir = Path(self._tmp.name)

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_update_existing_preserves_custom_frontmatter_and_manual_body(self) -> None:
        existing = """---
id: "logon-aws"
name: "Logon AWS & Port Forwarding"
description: "Descrição antiga."
version: "1.7.0"
author: "Rodrigo Lessa"
language: "python"
command: "logon-aws"
icon: "cloud-cog"
tags: ["aws", "ssm"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/logon-aws-1.7.0/logon-aws.zip"
updated_at: "2026-12-17"
has_standalone_windows: true
---

# ☁️ Logon AWS Manual

Texto manual importante que nunca deve ser sobrescrito.
"""
        doc_path = self.plugins_dir / "logon-aws.md"
        doc_path.write_text(existing, encoding="utf-8")

        payload = {
            "plugin_id": "logon-aws",
            "version": "1.8.0",
            "previous_version": "1.7.0",
            "bump_type": "minor",
            "updated_at": "2026-12-29",
            "download_url": "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/logon-aws-1.8.0/logon-aws.zip",
            "manifest": {
                "name": "Logon AWS & Port Forwarding",
                "description": "Nova descrição: com \"aspas\" e acentuação.",
                "icon": "cloud-cog",
                "tags": ["aws", "ssm", "rds"],
            },
            "release_notes": "- Suporte a múltiplos túneis.\n- Melhoria no log.",
        }

        res = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertEqual(res["action"], "updated")
        self.assertTrue(res["has_changes"])

        content = doc_path.read_text(encoding="utf-8")
        # Frontmatter atualizado e chaves extras preservadas na ordem
        self.assertIn('version: "1.8.0"', content)
        self.assertIn('updated_at: "2026-12-29"', content)
        self.assertIn('description: "Nova descrição: com \\"aspas\\" e acentuação."', content)
        self.assertIn('tags: ["aws", "ssm", "rds"]', content)
        self.assertIn("has_standalone_windows: true", content)
        self.assertIn('author: "Rodrigo Lessa"', content)
        # Corpo manual intacto
        self.assertIn("Texto manual importante que nunca deve ser sobrescrito.", content)
        # Bloco docs-sync adicionado
        self.assertIn("<!-- docs-sync:start -->", content)
        self.assertIn("## 🆕 Novidades na v1.8.0", content)
        self.assertIn("- Suporte a múltiplos túneis.", content)
        self.assertIn("<!-- docs-sync:end -->", content)

        # Reexecutar com mesma versão é idempotente
        res_repeat = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertFalse(res_repeat["has_changes"])

        # Nova versão substitui apenas o bloco docs-sync, sem duplicar (incluindo backslashes Windows)
        payload_next = dict(payload)
        payload_next["version"] = "2.0.0"
        payload_next["release_notes"] = "- Caminho padrão: `C:\\Users\\nome\\toolbox` e grupo \\1."
        mod.process_payload(payload_next, plugins_dir=self.plugins_dir)
        content_next = doc_path.read_text(encoding="utf-8")
        self.assertEqual(content_next.count("<!-- docs-sync:start -->"), 1)
        self.assertIn("## 🆕 Novidades na v2.0.0", content_next)
        self.assertIn("C:\\Users\\nome\\toolbox", content_next)
        self.assertIn("\\1", content_next)
        self.assertNotIn("Novidades na v1.8.0", content_next)
        self.assertIn("Texto manual importante que nunca deve ser sobrescrito.", content_next)

    def test_create_new_plugin_with_readme(self) -> None:
        payload = {
            "plugin_id": "office-viewer",
            "version": "1.0.0",
            "bump_type": "new",
            "updated_at": "2026-12-29",
            "manifest": {
                "name": "Office Viewer",
                "description": "Visualizador offline de planilhas e documentos.",
                "author": "Rodrigo Lessa",
                "language": "python",
                "command": "office-viewer",
                "icon": "file-spreadsheet",
                "tags": ["office", "xlsx", "docx"],
            },
            "readme_markdown": "---\ntitle: Ignorar\n---\n\n# Office Viewer\n\nVisualize `.xlsx` e `.docx` offline.",
            "release_notes": "- Lançamento inicial.",
        }

        res = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertEqual(res["action"], "created")
        self.assertTrue(res["has_changes"])

        content = (self.plugins_dir / "office-viewer.md").read_text(encoding="utf-8")
        self.assertIn('id: "office-viewer"', content)
        self.assertIn('name: "Office Viewer"', content)
        self.assertIn('version: "1.0.0"', content)
        self.assertIn('icon: "file-spreadsheet"', content)
        self.assertIn('tags: ["office", "xlsx", "docx"]', content)
        self.assertNotIn("title: Ignorar", content)
        self.assertIn("Visualize `.xlsx` e `.docx` offline.", content)
        self.assertIn("## 🚀 Como Abrir o Plugin", content)
        self.assertIn("## 🆕 Novidades na v1.0.0", content)

    def test_create_new_plugin_without_readme_falls_back(self) -> None:
        payload = {
            "plugin_id": "quick-chat",
            "version": "1.1.0",
            "bump_type": "new",
            "updated_at": "2026-12-29",
            "manifest": {
                "name": "Quick Chat",
                "description": "Chat rápido integrado ao Toolbox.",
                "icon": "message-square-code",
            },
            "readme_markdown": "",
            "release_notes": "- Primeira versão estável.",
        }

        res = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertEqual(res["action"], "created")
        content = (self.plugins_dir / "quick-chat.md").read_text(encoding="utf-8")
        self.assertIn('id: "quick-chat"', content)
        self.assertIn('command: "quick-chat"', content)
        self.assertIn("# Quick Chat", content)
        self.assertIn("Chat rápido integrado ao Toolbox.", content)
        self.assertIn("## 🚀 Como Abrir o Plugin", content)
        self.assertIn("## 🆕 Novidades na v1.1.0", content)
        self.assertIn("- Primeira versão estável.", content)

    def test_update_without_release_notes_keeps_marker_only(self) -> None:
        doc_path = self.plugins_dir / "stract-json.md"
        doc_path.write_text(
            '---\nid: "stract-json"\nname: "Stract JSON"\ndescription: "Desc"\nversion: "1.2.0"\n---\n\n# Stract\n',
            encoding="utf-8",
        )
        res = mod.process_payload(
            {"plugin_id": "stract-json", "version": "2.0.0", "release_notes": ""},
            plugins_dir=self.plugins_dir,
        )
        self.assertTrue(res["has_changes"])
        content = doc_path.read_text(encoding="utf-8")
        self.assertIn("<!-- docs-sync: v2.0.0 -->", content)
        self.assertNotIn("Novidades na v2.0.0", content)

    def test_rejects_path_traversal_and_invalid_version(self) -> None:
        for bad_id in ["../evil", "a/b", "UpperCase", "", "a b"]:
            with self.assertRaises(ValueError, msg=f"Deveria rejeitar plugin_id={bad_id!r}"):
                mod.process_payload({"plugin_id": bad_id, "version": "1.0.0"}, plugins_dir=self.plugins_dir)

        for bad_ver in ["", "abc", "1.2", "1.2.3;rm -rf /"]:
            with self.assertRaises(ValueError, msg=f"Deveria rejeitar version={bad_ver!r}"):
                mod.process_payload({"plugin_id": "stract-json", "version": bad_ver}, plugins_dir=self.plugins_dir)

    def test_readme_source_mirrors_body_and_preserves_custom_frontmatter(self) -> None:
        existing = """---
id: "logon-aws"
name: "Logon AWS & Port Forwarding"
description: "Descrição antiga."
version: "1.7.0"
author: "Rodrigo Lessa"
language: "python"
command: "logon-aws"
icon: "cloud-cog"
tags: ["aws"]
has_standalone_windows: true
---

# Conteúdo antigo

Este corpo antigo deve ser substituído no modo readme_source.
"""
        doc_path = self.plugins_dir / "logon-aws.md"
        doc_path.write_text(existing, encoding="utf-8")

        payload = {
            "plugin_id": "logon-aws",
            "version": "1.7.2",
            "sync_mode": "readme_source",
            "updated_at": "2026-12-29",
            "manifest": {
                "name": "Logon AWS & Port Forwarding",
                "description": "Descrição atualizada do README.",
                "icon": "cloud-cog",
                "tags": ["aws", "ssm"],
            },
            "readme_markdown": (
                "---\ntitle: Ignorar\n---\n\n"
                "# Logon AWS & Port Forwarding\n\n"
                "## Como usar\n\n"
                "Abra pelo Toolbox e conecte via SSO."
            ),
            "release_notes": "",
        }
        res = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertEqual(res["action"], "updated")
        self.assertEqual(res["sync_mode"], "readme_source")
        self.assertTrue(res["has_changes"])

        content = doc_path.read_text(encoding="utf-8")
        self.assertIn("has_standalone_windows: true", content)
        self.assertIn('version: "1.7.2"', content)
        self.assertIn('tags: ["aws", "ssm"]', content)
        self.assertNotIn("title: Ignorar", content)
        self.assertNotIn("# Logon AWS & Port Forwarding", content)
        self.assertNotIn("Este corpo antigo deve ser substituído", content)
        self.assertIn("## Como usar", content)
        self.assertIn("Abra pelo Toolbox e conecte via SSO.", content)
        self.assertNotIn("<!-- docs-sync:start -->", content)

        # Idempotência
        res_again = mod.process_payload(payload, plugins_dir=self.plugins_dir)
        self.assertFalse(res_again["has_changes"])

        # Com release_notes, inclui bloco docs-sync
        payload_notes = dict(payload)
        payload_notes["release_notes"] = "- Correção no túnel SSM."
        mod.process_payload(payload_notes, plugins_dir=self.plugins_dir)
        content_notes = doc_path.read_text(encoding="utf-8")
        self.assertIn("## 🆕 Novidades na v1.7.2", content_notes)
        self.assertIn("- Correção no túnel SSM.", content_notes)

    def test_readme_source_with_empty_readme_preserves_manual_body(self) -> None:
        doc_path = self.plugins_dir / "stract-json.md"
        doc_path.write_text(
            '---\nid: "stract-json"\nname: "Stract JSON"\ndescription: "Desc"\nversion: "2.2.0"\n---\n\nCorpo manual preservado.\n',
            encoding="utf-8",
        )
        res = mod.process_payload(
            {
                "plugin_id": "stract-json",
                "version": "2.3.0",
                "sync_mode": "readme_source",
                "readme_markdown": "   ",
                "release_notes": "- Preview Office.",
            },
            plugins_dir=self.plugins_dir,
        )
        self.assertTrue(res["has_changes"])
        content = doc_path.read_text(encoding="utf-8")
        self.assertIn("Corpo manual preservado.", content)
        self.assertIn("## 🆕 Novidades na v2.3.0", content)

    def test_workflow_plugin_docs_sync_supports_readme_source_and_sha_pinning(self) -> None:
        import re

        wf_path = Path(__file__).resolve().parent.parent / ".github" / "workflows" / "plugin-docs-sync.yml"
        wf_text = wf_path.read_text(encoding="utf-8")
        self.assertIn("sync_mode:", wf_text)
        self.assertIn("readme_source", wf_text)
        self.assertIn("readme_markdown:", wf_text)
        self.assertIn("docs/plugin-{result['plugin_id']}-readme", wf_text)
        self.assertIn("permissions: {}", wf_text)
        uses = re.findall(r"uses:\s*([^\s#]+)", wf_text)
        self.assertTrue(uses)
        for ref in uses:
            self.assertRegex(ref, r"^[^@]+@[0-9a-f]{40}$")


if __name__ == "__main__":
    unittest.main()
