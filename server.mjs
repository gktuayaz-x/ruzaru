import { createServer as createHttpServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";
const world = { width: 1200, height: 700 };
const rooms = new Map();
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function json(response, status, data) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 4096) throw new Error("Request body is too large.");
  }
  return JSON.parse(body);
}

function getRoom(id) {
  let room = rooms.get(id);
  if (!room) {
    room = new Map();
    rooms.set(id, room);
  }
  return room;
}

function getPlayer(request, roomId) {
  const token = request.headers.authorization?.replace(/^Bearer /i, "");
  const player = token && rooms.get(roomId)?.get(token);
  if (player) player.lastSeen = Date.now();
  return player;
}

async function serveStatic(pathname, response) {
  const requestedPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = resolve(root, `.${requestedPath}`);
  if (filePath !== root && !filePath.startsWith(root + sep)) {
    json(response, 403, { error: "Forbidden." });
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      json(response, 404, { error: "Not found." });
      return;
    }
    const content = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
      "x-content-type-options": "nosniff"
    });
    response.end(content);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      json(response, 404, { error: "Not found." });
      return;
    }
    throw error;
  }
}

export function createServer() {
  return createHttpServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host ?? "localhost"}`);
      const roomMatch = url.pathname.match(/^\/api\/rooms\/(\d+)\/(join|state|move)$/);

      if (request.method === "GET" && url.pathname === "/api/health") {
        json(response, 200, { ok: true, game: "ruzaru-browser-prototype" });
        return;
      }

      if (roomMatch) {
        const [, roomId, action] = roomMatch;
        if (request.method === "POST" && action === "join") {
          const body = await readJson(request);
          const name = typeof body.name === "string" ? body.name.trim().slice(0, 20) : "";
          if (!name) {
            json(response, 400, { error: "Enter a player name." });
            return;
          }
          const room = getRoom(roomId);
          if (room.size >= 16) {
            json(response, 409, { error: "This local room is full." });
            return;
          }
          const token = randomUUID();
          const player = {
            id: token,
            name,
            x: 100 + Math.random() * (world.width - 200),
            y: 100 + Math.random() * (world.height - 200),
            color: `hsl(${Math.floor(Math.random() * 360)} 70% 48%)`,
            lastSeen: Date.now()
          };
          room.set(token, player);
          const { lastSeen, ...visiblePlayer } = player;
          json(response, 201, { token, player: visiblePlayer, world });
          return;
        }

        const player = getPlayer(request, roomId);
        if (!player) {
          json(response, 401, { error: "Join the room again to continue." });
          return;
        }

        if (request.method === "GET" && action === "state") {
          const room = rooms.get(roomId);
          for (const [token, other] of room) {
            if (Date.now() - other.lastSeen > 30_000) room.delete(token);
          }
          json(response, 200, {
            world,
            players: [...room.values()].map(({ lastSeen, ...visiblePlayer }) => visiblePlayer)
          });
          return;
        }

        if (request.method === "POST" && action === "move") {
          const body = await readJson(request);
          if (!Number.isFinite(body.x) || !Number.isFinite(body.y)) {
            json(response, 400, { error: "Position must contain finite coordinates." });
            return;
          }
          player.x = Math.max(0, Math.min(world.width, body.x));
          player.y = Math.max(0, Math.min(world.height, body.y));
          json(response, 200, { x: player.x, y: player.y });
          return;
        }
      }

      if (url.pathname.startsWith("/api/")) {
        json(response, 404, { error: "API route not found." });
        return;
      }
      if (request.method !== "GET") {
        json(response, 405, { error: "Method not allowed." });
        return;
      }
      await serveStatic(url.pathname, response);
    } catch (error) {
      if (error instanceof SyntaxError) {
        json(response, 400, { error: "Request body must be valid JSON." });
        return;
      }
      if (error.message === "Request body is too large.") {
        json(response, 413, { error: error.message });
        return;
      }
      console.error(error);
      json(response, 500, { error: "Internal server error." });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.listen(port, host, () => {
    console.log(`Ruzaru is running at http://${host}:${port}`);
  });
}
