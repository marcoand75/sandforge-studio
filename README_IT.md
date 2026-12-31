<p align="center">
  <img src="apps/web/public/icon.svg" alt="SandForge Studio" width="76" height="76" />
</p>

<h1 align="center">SandForge Studio</h1>

<p align="center">
  <a href="LICENSE"><img alt="Licenza: MIT" src="https://img.shields.io/badge/licenza-MIT-blue.svg"></a>
  <img alt="Versione" src="https://img.shields.io/badge/versione-0.2.0-orange.svg">
  <img alt="Local-first" src="https://img.shields.io/badge/local--first-100%25%20offline-success.svg">
  <img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-yellow.svg">
  <img alt="React 19" src="https://img.shields.io/badge/react-19-61dafb.svg">
</p>

<p align="center">
  <a href="https://marcoand75.github.io/sandforge-studio/">Sito del Progetto e Docs</a> ·
  <a href="https://github.com/marcoand75/sandforge-studio/releases">Release</a> ·
  <a href="README.md">English</a> ·
  <a href="https://marcoand75.github.io/">Hub marcoand75</a>
</p>

Studio di generazione 3D local-first che trasforma prompt testuali e immagini di riferimento in mesh parametriche 3D usando i modelli **Dust Research v1** (`2B` / `4B` / `9B`), **llama.cpp** e **Sand3D** — interamente sulla tua GPU, senza cloud.

## Funzionalità

- **100% Locale** — nessuna API cloud; inferenza e compilazione mesh girano in locale.
- **Pipeline ufficiale Dust v1** — `temperature=0.0`, `max_tokens=15000`, `context_size=16384` e rilevamento del troncamento via `finish_reason`.
- **Image-to-3D conforme** — fino a 4 immagini di riferimento pre-elaborate automaticamente secondo specifiche Dust (sfondo bianco, multipli di 32, area max `512 × 512`) sia su frontend sia su backend.
- **Post-processing Sand3D basato su AST** — evita errori di indentazione in modalità `parts` e inserisce automaticamente `s3d.copy()` sulle chiamate `at()`/`transform()` aliasate.
- **Avvio intelligente** — controlla GPU, VRAM e modelli all’avvio: se tutto è pronto apre direttamente lo Studio, altrimenti avvia il Wizard.
- **Impostazioni semplificate con Preset** — pulsanti rapidi (`Ufficiale (Dust)`, `CAD Preciso`, `Parti Modulari`, `Creativo`) e selettori immediati.
- **Viewer 3D interattivo** — React Three Fiber con rotazione turntable, spigoli vivi, griglia, reset camera, download GLB, spinner live ed ErrorBoundary.
- **Libreria Progetti & Diagnostica** — cerca, riapri, scarica ed elimina progetti; verifica GPU, VRAM, `llama-server` e `sand3d-venv`.
- **Interfaccia bilingue (IT / EN)** — cambio lingua istantaneo.

## Avvio rapido

```bash
# 1. Prepara l'ambiente (Python venv, llama.cpp, Sand3D venv, npm install)
scripts\setup_dev.bat        # Windows
scripts/setup_dev.sh         # Linux/macOS

# 2. Configura la cartella modelli (opzionale; default models/)
echo MODELS_DIR=C:\percorso\ai\modelli > .env

# 3. Avvia lo studio
start_studio.bat             # Windows
./start_studio.sh            # Linux/macOS
```

## Pacchetto portatile Windows

```powershell
pwsh scripts/build_portable.ps1
```

## Autore

**Marco Andreacchio (`marcoand75`)** — sviluppatore e maker; AI locale, router MCP, CAD e strumenti 3D.

- Hub: https://marcoand75.github.io/
- GitHub: https://github.com/marcoand75
- Contatti: marcoand75@gmail.com

## Licenza

MIT — vedi [`LICENSE`](LICENSE). I componenti di terze parti mantengono le rispettive licenze ([`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)).
