const params = new URLSearchParams(location.search);
const roomId = /^\d{1,9}$/.test(params.get("game") ?? "") ? params.get("game") : "1";
const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const status = document.querySelector("#status");
const joinForm = document.querySelector("#join");
const joinButton = document.querySelector("#join-button");
const playerNameInput = document.querySelector("#player-name");
const title = document.querySelector("#game-title");

let token = "";
let selfId = "";
let players = [];
let world = { width: 1200, height: 700 };
let lastMoveAt = 0;
const keys = new Set();

title.textContent = `Ruzaru game ${roomId}`;

function draw() {
  const scale = Math.min(canvas.width / world.width, canvas.height / world.height);
  const offsetX = (canvas.width - world.width * scale) / 2;
  const offsetY = (canvas.height - world.height * scale) / 2;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#b8dca0";
  context.fillRect(offsetX, offsetY, world.width * scale, world.height * scale);
  context.strokeStyle = "#a3c98d";
  context.lineWidth = 1;
  for (let x = 0; x <= world.width; x += 50) {
    context.beginPath();
    context.moveTo(offsetX + x * scale, offsetY);
    context.lineTo(offsetX + x * scale, offsetY + world.height * scale);
    context.stroke();
  }
  for (let y = 0; y <= world.height; y += 50) {
    context.beginPath();
    context.moveTo(offsetX, offsetY + y * scale);
    context.lineTo(offsetX + world.width * scale, offsetY + y * scale);
    context.stroke();
  }
  for (const player of players) {
    const x = offsetX + player.x * scale;
    const y = offsetY + player.y * scale;
    context.fillStyle = player.color;
    context.fillRect(x - 12, y - 12, 24, 24);
    context.fillStyle = "#20242a";
    context.font = "14px Arial";
    context.textAlign = "center";
    context.fillText(player.name, x, y - 18);
  }
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status}).`);
  return data;
}

async function refreshRoom() {
  if (!token) return;
  try {
    const result = await api(`/api/rooms/${roomId}/state`);
    players = result.players;
    world = result.world;
    draw();
  } catch (error) {
    status.textContent = error.message;
  }
}

joinForm.addEventListener("submit", async event => {
  event.preventDefault();
  joinButton.disabled = true;
  status.textContent = "Joining local room…";
  try {
    const result = await api(`/api/rooms/${roomId}/join`, {
      method: "POST",
      body: JSON.stringify({ name: playerNameInput.value })
    });
    token = result.token;
    selfId = result.player.id;
    world = result.world;
    await refreshRoom();
    status.textContent = "Connected to the local room.";
  } catch (error) {
    status.textContent = `${error.message} Start the Ruzaru server and try again.`;
  } finally {
    joinButton.disabled = false;
  }
});

addEventListener("keydown", event => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
  keys.add(event.key.toLowerCase());
});
addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
addEventListener("blur", () => keys.clear());

setInterval(refreshRoom, 250);
setInterval(async () => {
  if (!token) return;
  const now = performance.now();
  const elapsed = Math.min((now - lastMoveAt) / 1000, 0.1);
  lastMoveAt = now;
  const player = players.find(item => item.id === selfId);
  if (!player || elapsed <= 0) return;
  let dx = 0;
  let dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (!dx && !dy) return;
  const length = Math.hypot(dx, dy);
  const x = player.x + dx / length * 180 * elapsed;
  const y = player.y + dy / length * 180 * elapsed;
  try {
    const position = await api(`/api/rooms/${roomId}/move`, {
      method: "POST",
      body: JSON.stringify({ x, y })
    });
    player.x = position.x;
    player.y = position.y;
    draw();
  } catch (error) {
    status.textContent = error.message;
  }
}, 50);

draw();
