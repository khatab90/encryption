# ChaCha20-Poly1305 Encryption System

Windows desktop application for authenticated encryption of text, images and files with
**ChaCha20-Poly1305 (RFC 8439)**, including PBKDF2 password-based keys and Diffie-Hellman key exchange.

Mustansiriyah University — College of Engineering
Supervisor: علي مجيد محمد (Ali Majeed Mohammed)

## Download

Download the Windows installer:
[ChaCha20-Encryption-Setup-1.0.0.exe](https://github.com/khatab90/encryption/raw/download/ChaCha20-Encryption-Setup-1.0.0.exe)
(kept on the separate `download` branch so the source tree stays clean). It adds a desktop and Start-menu shortcut and an entry in
"Apps & features" for uninstalling. Windows may show a SmartScreen warning because the app is not code-signed:
choose **More info → Run anyway**.

## Commands

| Command                 | Purpose                                          |
| ----------------------- | ------------------------------------------------ |
| `npm install`        | Install dependencies                             |
| `npm run dev`        | Run the app in development mode                  |
| `npm test`           | Unit tests (RFC 8439 / RFC 7914 vectors, DH, …)  |
| `npm run build`      | Type-check and bundle                            |
| `npm run dist`          | Build the Windows installer (desktop + Start menu shortcuts) into `release/` |
| `npm run dist:portable` | Build a single portable `.exe` instead (no installation)                     |

## Architecture

```
src/
├── main/                    Electron main process (Node)
│   ├── index.ts             App lifecycle, single-instance lock
│   ├── window.ts            Hardened window (sandbox, isolation, no navigation), F11 full screen
│   ├── window-state.ts      Remembers window size / position between launches
│   └── ipc.ts               Native "Save As", clipboard, full-screen handlers
├── preload/                 The only bridge between UI and OS (window.desktop)
├── shared/ipc.ts            Typed IPC contract used by all three layers
└── renderer/src/            React UI
    ├── core/                Pure crypto domain — no React, fully unit-tested
    │   ├── aead.ts              ChaCha20-Poly1305 seal / open
    │   ├── cipher.ts            Byte-level encrypt / decrypt use-cases
    │   ├── params.ts            Key / Nonce / Tag sizes and validation
    │   ├── kdf.ts               PBKDF2-HMAC-SHA256
    │   ├── diffie-hellman.ts    Safe-prime DH, Miller-Rabin
    │   ├── encoding.ts          Hex / UTF-8 / random helpers
    │   ├── file-type.ts         Image detection by magic bytes
    │   └── errors.ts            Typed domain errors
    ├── workers/             Crypto Web Worker (keeps the UI smooth on big files)
    ├── services/            Worker client, platform adapter (save, clipboard)
    ├── features/            Screens & dialogs, one folder per feature
    │   ├── cipher/              Controller hook + input & settings panels
    │   ├── result/              Result dialog
    │   ├── key-exchange/        Diffie-Hellman dialog
    │   ├── password-key/        PBKDF2 dialog
    │   ├── project-info/        Project information panel
    │   ├── session/             Session file (.json) export / import
    │   └── layout/              Header and toolbar
    ├── hooks/               useCopy, useFullScreen
    ├── components/ui/       UI primitives (button, input, dialog, sheet, tabs, …)
    ├── theme/               Light / dark theme provider
    ├── lib/                 Shared styles, motion presets, viewport scaling
    ├── assets/              University and college logos
    └── styles/index.css     Theme tokens and GPU-friendly animations
tests/                       Vitest unit tests
build/                       Application icon + NSIS installer script
scripts/                     Build hooks (exe icon/version, installer)
```

## Keyboard shortcuts

| Keys         | Action                            |
| ------------ | --------------------------------- |
| Ctrl + Enter | Encrypt / decrypt                 |
| F11          | Toggle full screen                |
| Esc          | Close a dialog / leave full screen |

## File format

Encrypted images and files are saved as `<original name>.enc` and contain the raw ciphertext.
The 16-byte authentication tag, the key and the nonce are kept separately
(copy them from the result dialog or export the session as JSON).
Maximum payload size: 512 MB.
