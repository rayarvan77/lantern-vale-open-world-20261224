// Lantern Vale — an original open-world game in plain canvas code.
// You are Wisp, the festival runner: cross a lantern-lit valley on foot or
// by moss-cart, follow the golden route between ten named landmarks, and
// finish five tasks before the first star so every lantern can be lit.
// Keyboard (WASD/arrows, Shift sprint, E talk/use, F ride, M map, P pause,
// R restart) and mouse (click to walk/steer) both drive the same world.

import {
  WORLD, HOUSES, STALLS, VILLAGERS, SHEEP, SHARD_SPOTS, COIN_SPOTS,
  isBlocked, distanceToRoads,
} from "./world.js";
import { TASKS, taskRouteWaypoints, nearestLandmarkName } from "./quests.js";
import {
  VIEW, drawMeadowBase, drawRiverAndLake, drawRoadsAndBridge, drawHouse,
  drawMarketStall, drawLandmarkStructures, drawTreesAndScatter, drawPerson,
  drawMossCart, drawPickupsAndCritters, drawRouteAndBeacon,
  drawGoldenHourVignette,
} from "./render.js";
import {
  drawQuestPanel, drawCompassRibbon, drawSatchelAndStatus, drawMinimap,
  drawFullMap, drawPromptAndToast, drawTitleCard, drawWinCard,
} from "./hud.js";
import {
  unlockAudio, playShardChime, playCoinTick, playTaskFanfare, playTalkBlip,
  setCartHum,
} from "./audio.js";

const canvas = document.getElementById("vale");
const ctx = canvas.getContext("2d");
const shotName = new URLSearchParams(location.search).get("shot");

const TALK_LINES = {
  Bram: "Bram: \"Festival buns at dusk! Mind the cart doesn't squash the flour.\"",
  Sella: "Sella: \"Paper lanterns, two coins — or one good story.\"",
  Pippa: "Pippa: \"Shards glow brightest where the pines grow thickest.\"",
  Tomas: "Tomas: \"Wind's fair from the west. The sails sing today.\"",
  Wren: "Wren: \"Fen's lighthouse keeps my boat off the reeds. Oil well spent.\"",
  Juno: "Juno: \"Sunpetals follow the light — like the whole vale tonight.\"",
  Cas: "Cas: \"The shrine remembers every ember it is given.\"",
};

function freshState() {
  return {
    mode: "title",               // title | play | map | win
    paused: false,
    time: 0,
    elapsed: 0,
    cam: { x: 280, y: 980 },
    player: { x: 920, y: 1440, facing: 1, walkPhase: 0, moving: false },
    heading: -Math.PI / 2,
    driving: false,
    cart: { x: 1030, y: 1448, angle: -0.5, speed: 0, wheelSpin: 0 },
    villagers: VILLAGERS.map((v, i) => ({ ...v, phase: i * 1.37, tx: v.x, ty: v.y, retarget: i })),
    sheep: SHEEP.map((s, i) => ({ ...s, phase: i * 2.1, tx: s.x, ty: s.y })),
    shards: SHARD_SPOTS.map((s) => ({ ...s, taken: false })),
    coins: COIN_SPOTS.map((c) => ({ ...c, taken: false })),
    taskIndex: 0,
    shardsCollected: 0,
    coinsCollected: 0,
    carryingOil: false,
    carryingEmber: false,
    ribbon: false,
    shrineLit: false,
    stamina: 1,
    clickTarget: null,
    prompt: null,
    toast: null,
    toastTimer: 0,
    banner: null,
    bannerTimer: 0,
    placeName: "Emberwick Town",
    objective: null,
    routeWaypoints: [],
    task: TASKS[0],
  };
}

let state = freshState();
const keys = new Set();

function currentObjective() {
  const task = TASKS[state.taskIndex];
  if (!task) return null;
  if (task.id === "gather-shards") {
    let nearest = null;
    let best = Infinity;
    for (const shard of state.shards) {
      if (shard.taken) continue;
      const d = Math.hypot(shard.x - state.player.x, shard.y - state.player.y);
      if (d < best) { best = d; nearest = shard; }
    }
    if (nearest) return { x: nearest.x, y: nearest.y, label: "Lantern shard" };
  }
  return task.target;
}

function refreshDerived() {
  state.task = TASKS[state.taskIndex] || null;
  state.objective = currentObjective();
  state.routeWaypoints = taskRouteWaypoints(Math.min(state.taskIndex, TASKS.length - 1));
  state.placeName = nearestLandmarkName(state.player.x, state.player.y);
}

function showToast(text, seconds = 4.6) {
  state.toast = text;
  state.toastTimer = seconds;
}

function completeTask(bannerText) {
  const finished = TASKS[state.taskIndex];
  state.banner = bannerText || finished.title;
  state.bannerTimer = 3.4;
  showToast(finished.done, 5.6);
  playTaskFanfare();
  state.taskIndex += 1;
  if (state.taskIndex === 2) state.carryingOil = true;      // Mira hands over the oil
  if (state.taskIndex === 3) { state.carryingOil = false; state.carryingEmber = true; }
  if (state.taskIndex === 4) { state.carryingEmber = false; state.shrineLit = true; }
  if (state.taskIndex >= TASKS.length) {
    state.ribbon = true;
    state.mode = "win";
  }
  refreshDerived();
}

function near(x, y, radius) {
  return Math.hypot(state.player.x - x, state.player.y - y) < radius;
}

function interact() {
  const task = TASKS[state.taskIndex];
  if (task && task.id === "meet-mira" && near(920, 1360, 120)) { completeTask(); return; }
  if (task && task.id === "deliver-oil" && near(2884, 684, 140)) { completeTask(); return; }
  if (task && task.id === "light-shrine" && near(1620, 420, 170)) { completeTask(); return; }
  for (const villager of state.villagers) {
    if (near(villager.x, villager.y, 84) && TALK_LINES[villager.name]) {
      showToast(TALK_LINES[villager.name]);
      playTalkBlip();
      return;
    }
  }
}

function toggleCart() {
  if (state.driving) {
    state.driving = false;
    state.player.x = state.cart.x + Math.cos(state.cart.angle + Math.PI / 2) * 64;
    state.player.y = state.cart.y + Math.sin(state.cart.angle + Math.PI / 2) * 64;
    state.cart.speed = 0;
    setCartHum(0);
    showToast("You step down from the moss-cart. It will wait right here.", 3);
  } else if (near(state.cart.x, state.cart.y, 120)) {
    state.driving = true;
    state.clickTarget = null;
    showToast("Moss-cart rolling! W to drive, A/D to steer, F to step out.", 3.4);
    playTalkBlip();
  }
}

function computePrompt() {
  const task = TASKS[state.taskIndex];
  if (state.driving) { state.prompt = null; return; }
  if (task && task.id === "meet-mira" && near(920, 1360, 120)) state.prompt = "E — Talk to Mayor Mira";
  else if (task && task.id === "deliver-oil" && near(2884, 684, 140)) state.prompt = "E — Give the oil can to Old Fen";
  else if (task && task.id === "light-shrine" && near(1620, 420, 170)) state.prompt = "E — Light the shrine braziers";
  else if (near(state.cart.x, state.cart.y, 120)) state.prompt = "F — Ride the moss-cart";
  else {
    const talker = state.villagers.find((v) => near(v.x, v.y, 84) && TALK_LINES[v.name]);
    state.prompt = talker ? `E — Talk to ${talker.name}` : null;
  }
}

function moveWithCollision(entity, dx, dy, radius) {
  if (!isBlocked(entity.x + dx, entity.y, radius)) entity.x += dx;
  if (!isBlocked(entity.x, entity.y + dy, radius)) entity.y += dy;
}

function updatePlayer(dt) {
  const player = state.player;
  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;
  if (mx || my) state.clickTarget = null;
  if (!mx && !my && state.clickTarget) {
    const dx = state.clickTarget.x - player.x;
    const dy = state.clickTarget.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18) state.clickTarget = null;
    else { mx = dx / dist; my = dy / dist; }
  }
  const sprinting = (keys.has("shift")) && state.stamina > 0.02 && (mx || my);
  state.stamina = Math.max(0, Math.min(1, state.stamina + (sprinting ? -dt * 0.34 : dt * 0.22)));
  const speed = sprinting ? 348 : 238;
  player.moving = Boolean(mx || my);
  if (player.moving) {
    const len = Math.hypot(mx, my) || 1;
    moveWithCollision(player, (mx / len) * speed * dt, (my / len) * speed * dt, 17);
    player.walkPhase += dt * (sprinting ? 13 : 9.5);
    if (mx) player.facing = mx > 0 ? 1 : -1;
    state.heading = Math.atan2(my, mx);
  }
}

function updateCart(dt) {
  const cart = state.cart;
  const throttle = (keys.has("w") || keys.has("arrowup")) ? 1
    : (keys.has("s") || keys.has("arrowdown")) ? -0.55 : 0;
  let steer = 0;
  if (keys.has("a") || keys.has("arrowleft")) steer -= 1;
  if (keys.has("d") || keys.has("arrowright")) steer += 1;
  if (state.clickTarget) {
    const wanted = Math.atan2(state.clickTarget.y - cart.y, state.clickTarget.x - cart.x);
    let delta = wanted - cart.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    steer = Math.max(-1, Math.min(1, delta * 2.2));
    if (Math.hypot(state.clickTarget.x - cart.x, state.clickTarget.y - cart.y) < 70) state.clickTarget = null;
  }
  const onRoad = distanceToRoads(cart.x, cart.y) < 46;
  const topSpeed = onRoad ? 560 : 330;
  cart.speed += throttle * (throttle > 0 ? 330 : 420) * dt;
  cart.speed -= cart.speed * (keys.has(" ") ? 3.4 : onRoad ? 0.55 : 1.15) * dt;
  cart.speed = Math.max(-190, Math.min(topSpeed, cart.speed));
  if (Math.abs(cart.speed) < 4 && !throttle) cart.speed = 0;
  cart.angle += steer * 1.85 * dt * Math.min(1, Math.abs(cart.speed) / 190) * Math.sign(cart.speed || 1);
  const dx = Math.cos(cart.angle) * cart.speed * dt;
  const dy = Math.sin(cart.angle) * cart.speed * dt;
  const beforeX = cart.x, beforeY = cart.y;
  moveWithCollision(cart, dx, dy, 36);
  if (Math.abs(cart.x - beforeX) + Math.abs(cart.y - beforeY) < Math.abs(dx) + Math.abs(dy) - 1) {
    cart.speed *= 0.42;   // bumped a house, bank or lakeshore
  }
  cart.wheelSpin += (cart.speed * dt) / 15;
  state.player.x = cart.x;
  state.player.y = cart.y;
  state.heading = cart.angle;
  setCartHum(cart.speed / 560);
}

function updateVillagersAndSheep(dt) {
  for (const villager of state.villagers) {
    villager.retarget -= dt;
    if (villager.retarget <= 0) {
      villager.retarget = 3 + (Math.sin(state.time * 1.7 + villager.phase * 9) * 0.5 + 0.5) * 4;
      const angle = state.time * 0.9 + villager.phase * 7;
      villager.tx = villager.home[0] + Math.cos(angle) * villager.roam;
      villager.ty = villager.home[1] + Math.sin(angle * 1.3) * villager.roam * 0.7;
    }
    const dx = villager.tx - villager.x, dy = villager.ty - villager.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      villager.x += (dx / dist) * 52 * dt;
      villager.y += (dy / dist) * 52 * dt;
      villager.phase += dt * 7;
      villager.facing = dx > 0 ? 1 : -1;
    }
  }
  for (const sheep of state.sheep) {
    const angle = state.time * 0.16 + sheep.phase * 5;
    sheep.x += Math.cos(angle) * 9 * dt;
    sheep.y += Math.sin(angle * 1.4) * 7 * dt;
  }
}

function updatePickupsAndTasks() {
  const task = TASKS[state.taskIndex];
  for (const shard of state.shards) {
    if (!shard.taken && near(shard.x, shard.y, 52)) {
      shard.taken = true;
      state.shardsCollected += 1;
      playShardChime(state.shardsCollected);
      showToast(`Lantern shard gathered (${state.shardsCollected} of ${SHARD_SPOTS.length}) — it hums with stored dusk.`, 3.2);
      if (task && task.id === "gather-shards" && state.shardsCollected >= SHARD_SPOTS.length) {
        completeTask("All Five Shards Home");
      }
      refreshDerived();
    }
  }
  for (const coin of state.coins) {
    if (!coin.taken && near(coin.x, coin.y, state.driving ? 62 : 44)) {
      coin.taken = true;
      state.coinsCollected += 1;
      playCoinTick();
    }
  }
  if (task && task.id === "festival" && near(920, 1400, 130)) {
    completeTask("The Lighting Begins");
  }
}

function update(dt) {
  state.time += dt;
  if (state.toastTimer > 0) state.toastTimer -= dt;
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  if (!shotName) updateVillagersAndSheep(dt);
  if (state.mode === "play" && !state.paused && !shotName) {
    state.elapsed += dt;
    if (state.driving) updateCart(dt); else updatePlayer(dt);
    updatePickupsAndTasks();
    computePrompt();
    refreshDerived();
  }
  // Camera glides after the player (or cart), clamped to the vale.
  const focusX = state.driving ? state.cart.x : state.player.x;
  const focusY = state.driving ? state.cart.y : state.player.y;
  const targetX = Math.max(0, Math.min(WORLD.w - VIEW.w, focusX - VIEW.w / 2));
  const targetY = Math.max(0, Math.min(WORLD.h - VIEW.h, focusY - VIEW.h / 2));
  const glide = shotName ? 1 : Math.min(1, dt * 5.2);
  state.cam.x += (targetX - state.cam.x) * glide;
  state.cam.y += (targetY - state.cam.y) * glide;
}

function draw() {
  const cam = state.cam;
  drawMeadowBase(ctx, cam, state.time);
  drawRiverAndLake(ctx, cam, state.time);
  drawRoadsAndBridge(ctx, cam);
  drawLandmarkStructures(ctx, cam, state.time, state);
  for (const house of HOUSES) drawHouse(ctx, cam, house);
  for (const stall of STALLS) drawMarketStall(ctx, cam, stall, state.time);
  drawTreesAndScatter(ctx, cam, state.time);
  drawRouteAndBeacon(ctx, cam, state, state.time);
  drawPickupsAndCritters(ctx, cam, state, state.time);
  drawMossCart(ctx, cam, state.cart, state.time, state.driving);
  for (const villager of state.villagers) {
    const x = villager.x - cam.x, y = villager.y - cam.y;
    if (x < -80 || x > VIEW.w + 80 || y < -110 || y > VIEW.h + 80) continue;
    drawPerson(ctx, x, y, villager.coat, villager.hat, villager.phase, villager.facing || 1);
    ctx.font = "700 14.5px Georgia, serif";
    ctx.textAlign = "center";
    const w = ctx.measureText(villager.name).width + 18;
    ctx.fillStyle = "rgba(38,44,32,0.72)";
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 92, w, 23, 11);
    ctx.fill();
    ctx.fillStyle = villager.quest ? "#ffc45c" : "#ffe9bd";
    ctx.fillText(villager.name, x, y - 76);
  }
  if (!state.driving) {
    drawPerson(ctx, state.player.x - cam.x, state.player.y - cam.y,
      "#2e6f8e", "#d64545", state.player.moving ? state.player.walkPhase : 0.6,
      state.player.facing, 1.12);
    // Wisp's own little festival lantern, swinging as she walks.
    const lx = state.player.x - cam.x + 26 * state.player.facing;
    const ly = state.player.y - cam.y + 2 + Math.sin(state.time * 3.2) * 3;
    ctx.fillStyle = "rgba(255,196,92,0.4)";
    ctx.beginPath(); ctx.arc(lx, ly, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath(); ctx.roundRect(lx - 8, ly - 11, 16, 22, 7); ctx.fill();
  }
  if (state.clickTarget && state.mode === "play") {
    const x = state.clickTarget.x - cam.x, y = state.clickTarget.y - cam.y;
    ctx.strokeStyle = "rgba(255,196,92,0.95)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(x, y, 20 + Math.sin(state.time * 6) * 4, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawGoldenHourVignette(ctx, state.time);
  drawQuestPanel(ctx, state);
  drawCompassRibbon(ctx, state);
  drawMinimap(ctx, state, state.time);
  drawSatchelAndStatus(ctx, state);
  drawPromptAndToast(ctx, state);
  if (state.mode === "title") drawTitleCard(ctx, state, state.time);
  if (state.mode === "map") drawFullMap(ctx, state, state.time);
  if (state.mode === "win") drawWinCard(ctx, state, state.time);
  if (state.paused && state.mode === "play") {
    ctx.fillStyle = "rgba(10,28,30,0.55)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = "#fff4dc";
    ctx.font = "700 52px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused — P to resume", VIEW.w / 2, VIEW.h / 2);
  }
}

// Screenshot poses (?shot=cover|route|landmark|map): real game states posed
// for the dossier — same renderer, same HUD, no compositing.
function applyShotPose(name) {
  state.time = 12.4;
  if (name === "cover") {
    state.mode = "title";
    state.player.x = 916; state.player.y = 1524; state.player.facing = 1;
    state.cart.x = 1082; state.cart.y = 1512; state.cart.angle = -0.42;
    state.heading = -0.5;
  } else if (name === "route") {
    state.mode = "play";
    state.taskIndex = 2;
    state.shardsCollected = 5;
    state.shards.forEach((s) => { s.taken = true; });
    state.carryingOil = true;
    state.coinsCollected = 7;
    state.driving = true;
    state.cart.x = 1760; state.cart.y = 1246; state.cart.angle = 0.03; state.cart.speed = 468;
    state.cart.wheelSpin = 2.2;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.heading = 0.03;
    state.elapsed = 214;
    showToast("East over Tern Bridge — Old Fen is waiting for the oil.", 99);
  } else if (name === "landmark") {
    state.mode = "play";
    state.taskIndex = 2;
    state.shardsCollected = 5;
    state.shards.forEach((s) => { s.taken = true; });
    state.carryingOil = true;
    state.coinsCollected = 11;
    state.player.x = 2826; state.player.y = 724; state.player.facing = 1;
    state.cart.x = 2496; state.cart.y = 836; state.cart.angle = -0.7;
    state.heading = -0.6;
    state.elapsed = 342;
    state.prompt = "E — Give the oil can to Old Fen";
  } else if (name === "map") {
    state.mode = "map";
    state.taskIndex = 2;
    state.shardsCollected = 5;
    state.shards.forEach((s) => { s.taken = true; });
    state.carryingOil = true;
    state.coinsCollected = 4;
    state.player.x = 1250; state.player.y = 1272;
    state.cart.x = 1250; state.cart.y = 1272; state.cart.angle = 0.02;
    state.driving = true;
    state.heading = 0.02;
    state.elapsed = 168;
  }
  refreshDerived();
  state.cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, state.player.x - VIEW.w / 2));
  state.cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, state.player.y - VIEW.h / 2));
  if (name === "cover") { state.cam.x = 300; state.cam.y = 972; }
  if (name === "landmark") { state.cam.x = 2020; state.cam.y = 196; }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  unlockAudio();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  keys.add(key === " " ? " " : key);
  if (key === "shift") keys.add("shift");
  if (state.mode === "title" && (key === "enter" || key === " ")) {
    state.mode = "play";
    showToast("Mayor Mira waits in the square — follow the golden dots.", 4);
    return;
  }
  if (key === "m") {
    if (state.mode === "play") state.mode = "map";
    else if (state.mode === "map") state.mode = "play";
  }
  if (key === "p" && state.mode === "play") state.paused = !state.paused;
  if (key === "e" && state.mode === "play" && !state.driving) interact();
  if (key === "f" && state.mode === "play") toggleCart();
  if (key === "r" && (state.mode === "win" || state.mode === "play")) {
    state = freshState();
    state.mode = "play";
    refreshDerived();
  }
});
window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
  if (event.key === "Shift") keys.delete("shift");
});
canvas.addEventListener("pointerdown", (event) => {
  unlockAudio();
  if (state.mode === "title") {
    state.mode = "play";
    showToast("Mayor Mira waits in the square — follow the golden dots.", 4);
    return;
  }
  if (state.mode === "map") { state.mode = "play"; return; }
  if (state.mode !== "play") return;
  const rect = canvas.getBoundingClientRect();
  const sx = (event.clientX - rect.left) * (VIEW.w / rect.width);
  const sy = (event.clientY - rect.top) * (VIEW.h / rect.height);
  state.clickTarget = { x: state.cam.x + sx, y: state.cam.y + sy };
});

refreshDerived();
if (shotName) applyShotPose(shotName);

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  update(shotName ? Math.min(dt, 0.016) : dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
