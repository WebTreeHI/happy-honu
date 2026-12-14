# Happy Honu web hosting

Export a WebGL build from Unity with the Default template. Keep StartScene first and GameScene second in the build. StartScene supplies the browser's Play entry point and serves as the menu in the Unity Editor.

Package the export with Node.js 18 or newer. Use a fresh directory for the static output.

```sh
node WebHosting/package.cjs path/to/unity-export path/to/static-output
```

Serve the output over HTTP with a static host that serves `.wasm` as `application/wasm`. This combines the Unity export with the HTML opening screen. The Unity WebGL plug-in dispatches an event when Main Menu finishes loading so the page can show the opening screen again.
