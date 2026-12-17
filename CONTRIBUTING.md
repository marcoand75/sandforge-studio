# Contributing

Thanks for your interest! SandForge Studio is a local-first 3D generation app.

## Dev Setup

```bash
# Windows
scripts\setup_dev.bat
# Linux/macOS
bash scripts/setup_dev.sh
```

## Commits

We use [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` new feature
- `fix:` bug fix
- `chore:` tooling/docs
- `refactor:` code change, no behavior change

## Tests

```bash
cd backend && pytest
cd apps/web && npm run test
```