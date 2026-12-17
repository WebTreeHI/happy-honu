# Happy Honu 🐢🌊

[Play Happy Honu](https://happyhonu.vercel.app/) · [Repository map](docs/MAP.md) · [Web build notes](WebHosting/README.md)

Guide a Hawaiian green sea turtle past coral and jellyfish. Press Space, click or tap to swim. Your best score stays in this browser.

## Current game

Play as a guest or sign in with thirdweb using Google, email or a wallet. The HTML homepage and game controls surround a Unity WebGL game. You can pause, change the sound, play again or return to the main menu.

## December 2026 updates by Haunani Pao
Done and dusted 17 Dec 2026

- **Game restoration** — Restored guest play and adjusted coral and jellyfish hitboxes.
- **Design and controls** — Redesigned the homepage and game screens for desktop and mobile, with touch controls, pause, sound and fullscreen options.
- **Web3 integration** — Added optional thirdweb sign-in and tested Google and MetaMask.
- **Player identity and persistence** — Added wallet-based player identification and score synchronisation using Neon PostgreSQL.
- **Achievements** — Introduced a 10-point milestone to reward players.
- **Codebase and documentation** — Refactored shared code, cleaned up legacy files and documented the repository, build and deployment processes.
- **Testing and deployment** — Tested on desktop and iPhone 12 and 16, added automated checks and published the game on Vercel.

<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/47202ecd-1946-4083-b636-976e0ba1a792" />
<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/1177a090-d83d-4476-b9e3-8b50435e5148" />
<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/792b848f-f113-46af-bbc4-1ea44b42aa1f" />
<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/f2a48415-707f-4b1f-9798-63758cc0138d" />
<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/f7998d4f-9b81-4ef8-b325-f0c6265db7d6" />
<img width="1000" height="800" alt="image" src="https://github.com/user-attachments/assets/11a84b53-cfbd-4df6-8892-ef4b6340dd67" />


## Project folders

Edit the game in **Assets/** and the website in **WebHosting/**. Preview or deploy **Builds/Site/**.

```text
happy-honu/
├── Assets/           Unity scenes, scripts, artwork and prefabs
├── Packages/         Unity dependencies
├── ProjectSettings/  Unity project and build settings
├── WebHosting/       Homepage, game controls, sign-in and packaging
├── docs/             Project documentation
│   └── MAP.md        Entry points, build steps, tests and deployment
└── Builds/           Generated locally
    ├── WebGL/        Current Unity export
    ├── Site/         Complete playable website
    └── README.md     Local preview instructions, if present
```

Git ignores the build folders, so a fresh clone contains only the source and documentation shown above. Follow the [repository map](docs/MAP.md) to build the game. For website-only changes, reuse the current Unity export.

Older local copies may also contain `Build/` (previous web export) and `Build-old/` (original Windows game). Neither is required for the current website. Keep them only if you want those earlier versions.

## Hackathon origins

Our team built [the original Happy Honu](https://devpost.com/software/happy-honu) for thirdweb’s Ready Player 3 hackathon. Inspired by Flappy Bird and our ties to Hawaiʻi, we explored wallet connections, token ownership checks and NFT claims. Those Unity scripts remain in the repo. The current web game allows everyone to play without a wallet.

## Original team

- Cracka - UI design, character and environment design.
- [Kanti](https://github.com/CryptoKnyte) - Project management, game asset design, scenario.gg for background assets. [twitter](https://twitter.com/bigbro_kanti)
- [Hapadev](https://github.com/jennyriess) - Test and Deploy, Thirdweb SDK and support, and doc submission.
- [Haunani](https://github.com/haunanipao) - Main developer in Unity and c# scripting, Thirdweb SDK and wallet/NFT connection. [twitter](https://twitter.com/HaunaniPao)
- [TalonDragon000](https://github.com/TalonDragon000) - Character design, project management and vibes checker. [twitter](https://twitter.com/talondragon000)
- [Watase](https://github.com/watase-eth) - Thirdweb advisor and mentor. [twitter](https://twitter.com/watase_eth)

## Original ideas for future play

The team proposed a leaderboard, character customization, power-ups, ERC-20 scoring, an in-game marketplace, loot boxes and a larger blockchain game.

Made with 💜 and aloha from Hawai'i and Aotearoa/NZ.
