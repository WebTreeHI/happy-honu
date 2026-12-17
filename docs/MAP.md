# Happy Honu repository map

[Live game](https://happyhonu.vercel.app/) · [Web build notes](../WebHosting/README.md) · Run PowerShell from the repo root.

## Where to edit

| Area | Entry points |
| --- | --- |
| Homepage and sign-in | [WebHosting/index.html](../WebHosting/index.html) loads Unity. `mobile-intro.css` styles both layouts. `account.jsx` handles optional thirdweb sign-in. |
| Personal best | [ScoreSync.jsx](../WebHosting/ScoreSync.jsx) syncs completed rounds after wallet verification. [scores.cjs](../WebHosting/scores.cjs) uses [Neon](../database/001_player_scores.sql). Guest scores stay on the device. |
| Play | Browser Play calls `StartScreenCanvas.StartGame` in [StartScreenScript.cs](../Assets/Scripts/StartScreenScript.cs). Keep `Assets/Scenes/StartScene.unity` first and `GameScene.unity` second. |
| Gameplay | [Assets/Scripts/GameScript/](../Assets/Scripts/GameScript/) contains `BaseHonuScript.cs` for swimming, `GameLogicScript.cs` for runs and scores, and obstacle scripts. Edit hitboxes in `Assets/GameAssets/Obstacles/Obstacle.prefab`. |
| Web controls and Game Over | [HappyHonuMenu.jslib](../Assets/Plugin/HappyHonuMenu.jslib) sends state and menu events to [game.js](../WebHosting/game.js). Edit markup in `index.html` and styles in `game.css`. |

## HH1 milestone and remaining work

The milestone includes optional score sync, Home navigation and a guest achievement at 10 points. Guest progress is local to this browser and site. Preview and production have separate player IDs.

- [ ] Verify Google score sync after refresh and across devices. Review repeated wallet prompts.
- [ ] Design the collectible card and verify guest achievements on the server before allowing a claim.
- [ ] Implement one optional NFT claim and let the owner name the honu.
- [ ] Add the Open Graph image and sharing metadata, then test the release on desktop and phones.

HH2 environments and playable art concepts are separate from this release.

## Build and test

Use Unity **2021.3.17f1** with WebGL support to reproduce the last build. Open **File → Build Settings → WebGL**, use the Default template and build both scenes into a fresh folder outside Git. For web-only edits, reuse a compatible export. Set the path below to the folder containing `Build/` and `TemplateData/`.

```powershell
$export = 'C:\path\to\unity-export'
$site = Join-Path $env:TEMP ("honu-" + [guid]::NewGuid())
$out = "$site/.vercel/output"
npm ci --prefix WebHosting
# For sign-in, set $env:THIRDWEB_CLIENT_ID to the public Client ID before packaging.
node WebHosting/package.cjs $export "$out/static"
node --test WebHosting/game.test.cjs WebHosting/scores.test.cjs
node --check WebHosting/package.cjs
npx --yes serve "$out/static" -l 52149
```

At [localhost](http://localhost:52149), check desktop Space/click and phone tap, disappearing instructions, pause/resume, mute, scoring, collision, **Play Again?**, saved best and **Main Menu**. Stop the server with Ctrl+C. Test guest play and, when enabled, Google and MetaMask on allowed domains.

## Deploy the tested files

With a Client ID and the exact `.vercel/output/static` layout above, packaging also builds `functions/api/scores.func`. Static hosting alone cannot test sync. Before deploying, apply the SQL once per database and set server-only `DATABASE_URL` and `SCORE_SECRET` (32 random bytes encoded as hex) in Vercel. Keep the secret stable so returning players retain their IDs. Test on an allowed HTTPS preview domain first.

**Sync Scores** requests a one-hour signature kept in memory. Each page reload needs a fresh signature. Unity still saves device bests locally. Only new completed rounds sync. The server verifies wallet ownership, but scores are self-reported and must never authorize NFT claims.

Use the authenticated Vercel CLI. Link to the **existing** `happy-honu` project. Confirm the target and sign-in bundle before production. A GitHub push alone was not verified to deploy.

```powershell
'{"version":3}' | Set-Content "$out/config.json" -Encoding ascii
vercel link --cwd $site --scope haunani-paos-projects --project happy-honu --yes
vercel deploy --cwd $site --prebuilt --prod --scope haunani-paos-projects --yes
curl.exe -fI https://happyhonu.vercel.app/game.js
```

## Handle with care

- Keep Unity `.meta` files with assets. Review scene, prefab, `ProjectSettings/` and `Packages/` changes before staging. Treat `Assets/Thirdweb/` and `Assets/WebGLTemplates/` as legacy integration code.
- Exclude generated `Library/`, `Temp/`, `Logs/`, `Build*/`, `node_modules/` and `.vercel/`. Never bundle a secret key. An unset Client ID produces a guest-only site.
- **Verified** at release `d1ba4ef` — WebGL packaging, desktop and simulated phone gameplay, and prebuilt Vercel production files. Both Node syntax checks passed.
- **Test scope** — [game.test.cjs](../WebHosting/game.test.cjs) checks the Unity bridge and page controls using a simulated browser. Rebuild WebGL after C#, scene or plug-in changes and play through a real round.
- **Unverified** — clean install, the exact `npx serve` and CLI linking steps above, physical phones on this release, and a patched Unity upgrade. Hub flagged this editor for security issues. No CI workflow found.
