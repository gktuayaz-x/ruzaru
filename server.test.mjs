import assert from "node:assert/strict";
import { request as httpRequest } from "node:http";
import { createServer } from "./server.mjs";

async function withServer(run) {
  const server = createServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

function request(base, path, { method = "GET", headers = {}, body } = {}) {
  const url = new URL(path, base);
  return new Promise((resolve, reject) => {
    const req = httpRequest(url, { method, headers }, response => {
      let text = "";
      response.setEncoding("utf8");
      response.on("data", chunk => { text += chunk; });
      response.on("end", () => {
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
        resolve({ status: response.statusCode, data });
      });
    });
    req.on("error", reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

async function runTest(name, run) {
  try {
    await run();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

async function main() {
await runTest("health and static pages are served", async () => {
  await withServer(async base => {
    const health = await request(base, "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const page = await request(base, "/game.html");
    assert.equal(page.status, 200);
    assert.match(page.data, /Join local room/);
  });
});

await runTest("players can join and update positions in a room", async () => {
  await withServer(async base => {
    const joined = await request(base, "/api/rooms/17/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "  Player One  " })
    });
    assert.equal(joined.status, 201);
    const { token, player } = joined.data;
    assert.equal(player.name, "Player One");

    const moved = await request(base, "/api/rooms/17/move", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({ x: 5000, y: -4 })
    });
    assert.equal(moved.status, 200);
    assert.deepEqual(moved.data, { x: 1200, y: 0 });

    const state = await request(base, "/api/rooms/17/state", {
      headers: { authorization: `Bearer ${token}` }
    });
    assert.equal(state.status, 200);
    const snapshot = state.data;
    assert.equal(snapshot.players.length, 1);
    assert.equal(snapshot.players[0].x, 1200);
  });
});

await runTest("joining rejects empty names and malformed JSON", async () => {
  await withServer(async base => {
    const emptyName = await request(base, "/api/rooms/17/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: " " })
    });
    assert.equal(emptyName.status, 400);

    const malformed = await request(base, "/api/rooms/17/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{"
    });
    assert.equal(malformed.status, 400);
  });
});
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
