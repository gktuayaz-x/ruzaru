# Ruzaru

Ruzaru is an independent classic-era-inspired project. It includes a static-style community site and an early browser-game prototype with a small local Node.js API.

## 3D Windows game

Download the Windows x64 or x86 executable from the [Ruzaru 3D release](https://github.com/gktuayaz-x/ruzaru/releases/tag/v0.3.0). Choose x64 on 64-bit Windows, or x86 on 32-bit Windows. Unzip and run the executable; no Node.js or Roblox client is needed. Controls: WASD to move, Space to jump, click to capture the mouse, and Esc to release it.

The Godot 3 project is in `godot/` and uses procedural low-poly/block models, so no external art assets are needed. It targets Godot 3.5.3 with GLES2 for older Windows systems. Open `godot/project.godot` in Godot 3.5.3 and press **F6/F5** to test or export a Windows build.

The 3D game is currently a single-player prototype. The separate Node.js room server is only for the earlier browser prototype; it is not connected to the 3D project.

## Run the browser game locally

1. Install Node.js 14.17 or newer. On Windows 8, use Node.js 14.21.3 x64; Windows 8.1 may be required.
2. In this folder, run `npm start`.
3. Open `http://127.0.0.1:3000`, select a game, then choose **Play in browser**.
4. To try the same local room with another player, open the game page in another browser tab and join with a different name.

Run `npm test` for the backend checks. The prototype keeps player sessions in memory and clears idle players; game data is lost when the server stops. The server binds to localhost by default and is not exposed to the internet. GitHub Pages can serve the site files, but cannot host this API; public multiplayer requires deploying the backend to a separate server.

The existing Roblox client launcher is separate from this browser prototype and does not connect players to Ruzaru games. Ruzaru is not affiliated with Roblox Corporation.
