# Happy Honu web hosting

## Optional thirdweb connection

For Google, email and external wallets, add your site and local test origins to the project's allowed domains in the thirdweb dashboard. Run `npm ci --prefix WebHosting` from the repository root and set `$env:THIRDWEB_CLIENT_ID` in PowerShell to the public Client ID before packaging. The ID is included in the browser bundle. Keep secret keys out of this build.

With the variable unset, packaging produces a guest-only page. Connecting a wallet is optional. Scores stay local unless a player enables **Sync Scores** on a [configured Vercel deployment](../docs/MAP.md#deploy-the-tested-files).

Export a WebGL build from Unity with the Default template. Keep StartScene first and GameScene second in the build. StartScene supplies the browser's Play entry point and serves as the menu in the Unity Editor.

Package the export with Node.js 18 or newer. Use a fresh directory for the static output.

```sh
node WebHosting/package.cjs path/to/unity-export path/to/static-output
```

Serve the output over HTTP with a static host that serves `.wasm` as `application/wasm`. This combines the Unity export with the HTML opening screen. The Unity WebGL plug-in dispatches an event when Main Menu finishes loading so the page can show the opening screen again.
