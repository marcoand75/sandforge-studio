# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `0.2.x` | Yes |
| `< 0.2.0` | No |

## Threat Model

SandForge Studio is a **local-first desktop/web tool** binding strictly to `127.0.0.1`. It executes LLM-generated Python code inside an isolated `runtime/sand3d-venv` subprocess. Never expose the API port to untrusted networks or the public internet.

## Reporting a Vulnerability

Please report security issues privately via email to **marcoand75@gmail.com** instead of opening a public issue. Include steps to reproduce and potential impact. You will receive a response within 72 hours.
