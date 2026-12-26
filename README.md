# Ruzaru

Ruzaru is a community revival project inspired by the classic Roblox era. This repository contains a static front-end website with a home page, game browser, demo catalog, avatar customization, local demo login, profile, notifications, and responsive navigation.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server.

## Windows client launcher

The website can ask the locally installed Ruzaru Launcher to open `RobloxPlayerBeta.exe` through the `ruzaru://open` protocol. It does not pass arguments to the client or join a game. The site's games are demo data; there is no Ruzaru game server or backend connection.

To build and install the launcher on Windows:

1. Install the .NET 10 SDK.
2. Open PowerShell in `launcher` and run `.\Install.ps1`.
3. In Ruzaru, select a game's **Play** button, then **Open Roblox client**. On the first launch, choose the correct `RobloxPlayerBeta.exe`.

The installer publishes a self-contained x64 launcher under `%LOCALAPPDATA%\Programs\RuzaruLauncher` and registers the protocol for the current Windows user. No administrator access is required. The selected client path is saved under `%LOCALAPPDATA%\Ruzaru`.

Accounts, multiplayer, payments, and joining Ruzaru games are not connected to backend services. Ruzaru is an independent project and is not affiliated with Roblox Corporation.
