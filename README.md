# Ruzaru

Ruzaru is an independent classic-era-inspired project. It includes a static-style community site and an early browser-game prototype with a small local Node.js API.

## 3D Windows game

Download the Windows x64 or x86 executable from the [Ruzaru 3D release](https://github.com/gktuayaz-x/ruzaru/releases/tag/v0.3.1). Choose x64 on 64-bit Windows, or x86 on 32-bit Windows. Unzip and run the executable; no Node.js or Roblox client is needed. Controls: WASD to move, Space to jump, click to capture the mouse, and Esc to release it.

The Godot 3 project is in `godot/` and uses procedural low-poly/block models, so no external art assets are needed. It targets Godot 3.5.3 with GLES2 for older Windows systems. Open `godot/project.godot` in Godot 3.5.3 and press **F6/F5** to test or export a Windows build.

The 3D game is currently a single-player prototype. The separate Node.js room server is only for the earlier browser prototype; it is not connected to the 3D project.

## Run the browser game locally

1. Install Node.js 14.17 or newer. On Windows 8, use Node.js 14.21.3 x64; Windows 8.1 may be required.
2. In this folder, run `npm start`.
3. Open `http://127.0.0.1:3000`, select a game, then choose **Play in browser**.
4. To try the same local room with another player, open the game page in another browser tab and join with a different name.

Run `npm test` for the backend checks. The prototype keeps player sessions in memory and clears idle players; game data is lost when the server stops. The server binds to localhost by default and is not exposed to the internet. GitHub Pages can serve the site files, but cannot host this API; public multiplayer requires deploying the backend to a separate server.

## Online accounts and profile avatars

The site uses Supabase Auth and PostgreSQL directly from the browser; it needs no custom API server. Until configured, sign-up and login intentionally stay disabled.

1. Create a Supabase project.
2. In Supabase **SQL Editor**, run `supabase/schema.sql`. It creates public usernames and avatar colors, protects updates with row-level security, and keeps emails in Supabase Auth rather than the public profile table.
3. In `supabase-config.js`, set `url` to the Supabase project URL and `anonKey` to the project's **publishable** (or legacy anon) key.
4. In Supabase **Authentication → URL Configuration**, set the site URL to `https://randiezz.qd.je` and allow that site URL for email confirmation redirects.
5. Commit and deploy `supabase-config.js` with the public key. Never put a `service_role` or secret key in this website.

Users sign up with email, username, and password. Supabase can require email confirmation. Signed-in users can set a shirt color on their rotatable 3D block avatar; profile links use `#profile/username`. The profile table is publicly readable by design, but contains only username, avatar color, and creation time.

Ruzaru is an independent project and is not affiliated with Roblox Corporation.
