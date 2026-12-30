; NSIS Installer Hooks — Toolbox (Issue #216)
; Cria a pasta "Toolbox" no Menu Iniciar com atalhos para:
;   - Toolbox (gerado automaticamente pelo Tauri via nsis.startMenuFolder)
;   - Pasta de Logs (%APPDATA%\com.toolbox.desktop\logs)
;   - Pasta de Plugins (%APPDATA%\com.toolbox.desktop\plugins)
;
; Segurança:
;   - Não altera nem apaga toolbox.db, logs\ ou plugins\ na desinstalação.
;   - Em atualizações silenciosas / basicUi não exibe prompts bloqueantes.

!macro NSIS_HOOK_POSTINSTALL
  ; Garante que os diretórios de perfil existam antes de criar os atalhos
  ; para evitar atalhos quebrados antes da primeira execução do app.
  CreateDirectory "$APPDATA\com.toolbox.desktop\logs"
  CreateDirectory "$APPDATA\com.toolbox.desktop\plugins"

  ; Cria a pasta do Menu Iniciar (caso ainda não exista) e adiciona os atalhos
  CreateDirectory "$SMPROGRAMS\Toolbox"
  CreateShortCut "$SMPROGRAMS\Toolbox\Pasta de Logs.lnk" "$APPDATA\com.toolbox.desktop\logs" "" "$WINDIR\System32\shell32.dll" 3
  CreateShortCut "$SMPROGRAMS\Toolbox\Pasta de Plugins.lnk" "$APPDATA\com.toolbox.desktop\plugins" "" "$WINDIR\System32\shell32.dll" 3
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ; Remove apenas os atalhos criados no Menu Iniciar e a pasta (somente se vazia).
  ; Os dados do usuário em $APPDATA\com.toolbox.desktop\ são preservados.
  Delete "$SMPROGRAMS\Toolbox\Pasta de Logs.lnk"
  Delete "$SMPROGRAMS\Toolbox\Pasta de Plugins.lnk"
  RMDir "$SMPROGRAMS\Toolbox"
!macroend
