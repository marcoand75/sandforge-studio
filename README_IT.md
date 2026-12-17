<p align="center">
  <img src="apps/web/public/icon.svg" alt="SandForge Studio" width="72" height="72" />
</p>

<h1 align="center">SandForge Studio</h1>

<p align="center">
  <a href="LICENSE"><img alt="Licenza: MIT" src="https://img.shields.io/badge/licenza-MIT-blue.svg"></a>
  <img alt="Local-first" src="https://img.shields.io/badge/local--first-offline-success.svg">
  <img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-yellow.svg">
  <img alt="React 19" src="https://img.shields.io/badge/react-19-61dafb.svg">
</p>

Studio di generazione 3D local-first. Trasforma testo e immagini di riferimento in mesh 3D
parametriche usando modelli **Dust** via **llama.cpp** e **Sand3D** — interamente sul tuo
hardware, senza cloud.

[English](README.md)

## Caratteristiche

- **Local-first** — nessuna API cloud; tutto gira sulla tua macchina.
- **VRAM-aware** — rileva la GPU e sceglie un profilo modello (eco / balanced / sweetspot).
- **Output parametrico** — parametri e slider modificabili guidano la mesh, non solo un export statico.
- **Testo + immagine** — prompt box e dropzone per immagini di riferimento.
- **Viewer 3D live** — anteprima React Three Fiber con turntable.
- **Export multi-formato** — GLB / OBJ / STL.
- **UI bilingue** — Italiano / Inglese, commutabile al volo.

## Avvio rapido

```bash
# 1. Prepara l'ambiente (venv Python, runtime llama.cpp, venv Sand3D, npm install)
scripts/setup_dev.bat        # Windows
scripts/setup_dev.sh         # Linux/macOS

# 2. Avvia l'app
scripts/start_studio.bat     # Windows
```

Il backend espone l'API su `:8000`; il frontend su `:5173`. Apri `http://localhost:5173`.

## Modelli

I modelli **non** sono ridistribuiti. Scarica i pesi Dust GGUF dai repository HuggingFace
upstream e collocarli nella directory dei modelli (default `models/`, configurabile via
`MODELS_DIR`). Quant consigliati: `2B Q4_K_M`, `4B Q4_K_M`, `9B Q4_K_M`.

Vedi `THIRD_PARTY_LICENSES.md` per le licenze dei componenti e i termini dei modelli.

## Build

```bash
cd apps/web && npm run build     # bundle frontend
```

Il packaging desktop (pywebview) è cablato tramite `scripts/build_windows.bat`.

## Autore

**Marco Andreacchio (marcoand75)** — sviluppatore e maker; router MCP, AI locale, interfacce curate.

- GitHub: https://github.com/marcoand75
- Hub: https://marcoand75.github.io/
- Contatti: marcoand75@gmail.com

## Licenza

MIT — vedi `LICENSE`. I componenti di terze parti e i pesi dei modelli mantengono le proprie
licenze (vedi `THIRD_PARTY_LICENSES.md`).

## Ringraziamenti

- Modelli Dust — Dust Research
- Sand3D — sand3d.org
- llama.cpp — ggerganov/llama.cpp