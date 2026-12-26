# Ruzaru

Ruzaru is a community revival project inspired by the classic Roblox era. This repository contains a static front-end website with a home page, game browser, demo catalog, avatar customization, local demo login, profile, notifications, and responsive navigation.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server.

## Windows client launcher

The website can ask the locally installed Ruzaru Launcher to open `RobloxPlayerBeta.exe` through the `ruzaru://open` protocol. It does not pass arguments to the client or join a game. The site's games are demo data; there is no Ruzaru game server or backend connection.

For the easiest setup, download `RuzaruLauncher-win-x64.zip` from the repository's Releases page, extract it, and double-click `RuzaruLauncher.exe`. It installs itself for the current Windows user, registers `ruzaru://open`, and asks you to choose `RobloxPlayerBeta.exe`. After that, use a game's **Play** button, then **Open Roblox client**.

To build from source instead, install the .NET 10 SDK, open PowerShell in `launcher`, and run `.\Install.ps1`.

The launcher is self-contained and x64. It installs under `%LOCALAPPDATA%\Programs\RuzaruLauncher`, registers the protocol for the current Windows user without administrator access, and saves the selected client path under `%LOCALAPPDATA%\Ruzaru`.

Accounts, multiplayer, payments, and joining Ruzaru games are not connected to backend services. Ruzaru is an independent project and is not affiliated with Roblox Corporation.
