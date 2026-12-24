// Lantern Vale HUD: quest panel, compass ribbon, inventory satchel, live
// minimap, the full parchment map (M), prompts, toasts and title/win cards.
// All panels share one storybook style — deep teal, parchment, lantern gold.

import { WORLD, LANDMARKS, ROADS, RIVER, LAKE } from "./world.js";
import { VIEW } from "./render.js";

function panel(ctx, x, y, w, h, radius = 16) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cursorY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cursorY);
  return cursorY;
}

export function drawQuestPanel(ctx, state) {
  const task = state.task;
  ctx.fillStyle = "rgba(16,42,44,0.86)";
  panel(ctx, 18, 18, 392, 138);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,196,92,0.75)";
  ctx.lineWidth = 2.5;
  panel(ctx, 18, 18, 392, 138);
  ctx.stroke();
  // Lantern icon.
  ctx.fillStyle = "#ffc45c";
  panel(ctx, 36, 38, 26, 34, 10);
  ctx.fill();
  ctx.fillStyle = "rgba(255,196,92,0.35)";
  ctx.beginPath(); ctx.arc(49, 55, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5a33";
  panel(ctx, 33, 31, 32, 9, 4);
  ctx.fill();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText(`TASK ${Math.min(state.taskIndex + 1, 5)} OF 5 · ${state.placeName.toUpperCase()}`, 78, 44);
  ctx.fillStyle = "#fff4dc";
  ctx.font = "700 25px Georgia, serif";
  ctx.fillText(task ? task.title : "Festival Complete!", 78, 74);
  ctx.font = "16.5px Georgia, serif";
  ctx.fillStyle = "#e8dcc0";
  const brief = task ? task.brief : "Every lantern in the vale is lit. Roam free, driver.";
  wrapText(ctx, brief, 36, 102, 356, 21);
  if (task && task.count) {
    ctx.fillStyle = "#ffc45c";
    ctx.font = "700 17px Georgia, serif";
    ctx.fillText(`◆ shards ${state.shardsCollected} / ${task.count}`, 300, 44);
  }
}

export function drawCompassRibbon(ctx, state) {
  const cx = VIEW.w / 2;
  ctx.fillStyle = "rgba(16,42,44,0.8)";
  panel(ctx, cx - 190, 16, 380, 40, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,196,92,0.6)";
  ctx.lineWidth = 2;
  panel(ctx, cx - 190, 16, 380, 40, 20);
  ctx.stroke();
  const points = [["W", -Math.PI], ["NW", -Math.PI * 0.75], ["N", -Math.PI / 2], ["NE", -Math.PI / 4],
    ["E", 0], ["SE", Math.PI / 4], ["S", Math.PI / 2], ["SW", Math.PI * 0.75]];
  ctx.textAlign = "center";
  for (const [label, angle] of points) {
    let delta = angle - state.heading;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    if (Math.abs(delta) > 1.15) continue;
    const x = cx + delta * 150;
    ctx.fillStyle = label === "N" ? "#ffc45c" : "#e8dcc0";
    ctx.font = label.length === 1 ? "700 19px Georgia, serif" : "600 14px Georgia, serif";
    ctx.fillText(label, x, 43);
  }
  // Objective diamond riding the ribbon.
  if (state.objective) {
    let delta = Math.atan2(state.objective.y - state.player.y, state.objective.x - state.player.x) - state.heading;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    const clamped = Math.max(-1.15, Math.min(1.15, delta));
    const x = cx + clamped * 150;
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    ctx.moveTo(x, 22); ctx.lineTo(x + 8, 36); ctx.lineTo(x, 50); ctx.lineTo(x - 8, 36);
    ctx.closePath(); ctx.fill();
    const metres = Math.round(Math.hypot(state.objective.x - state.player.x, state.objective.y - state.player.y) / 10);
    ctx.fillStyle = "#fff4dc";
    ctx.font = "700 15px Georgia, serif";
    ctx.fillText(`${state.objective.label} · ${metres} m`, cx, 76);
  }
  ctx.fillStyle = "#ffc45c";
  ctx.beginPath();
  ctx.moveTo(cx - 7, 14); ctx.lineTo(cx + 7, 14); ctx.lineTo(cx, 26);
  ctx.closePath(); ctx.fill();
}

export function drawSatchelAndStatus(ctx, state) {
  // Inventory satchel, bottom-left.
  ctx.fillStyle = "rgba(16,42,44,0.86)";
  panel(ctx, 18, VIEW.h - 96, 330, 78);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,196,92,0.65)";
  ctx.lineWidth = 2.5;
  panel(ctx, 18, VIEW.h - 96, 330, 78);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 14px Georgia, serif";
  ctx.fillText("SATCHEL", 36, VIEW.h - 70);
  ctx.font = "17px Georgia, serif";
  ctx.fillStyle = "#fff4dc";
  const items = [];
  if (state.shardsCollected > 0) items.push(`◆ ${state.shardsCollected} shards`);
  if (state.carryingOil) items.push("▣ oil can");
  if (state.carryingEmber) items.push("♨ ember");
  if (state.ribbon) items.push("✿ festival ribbon");
  ctx.fillText(items.length ? items.join("   ") : "empty — the vale awaits", 36, VIEW.h - 42);
  ctx.fillStyle = "#f2c94c";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText(`● ${state.coinsCollected} festival coins`, 218, VIEW.h - 70);
  // Hearts and stamina, top of the satchel row.
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "#e86a5a";
  ctx.fillText("♥♥♥", 36, VIEW.h - 112);
  ctx.fillStyle = "rgba(16,42,44,0.7)";
  panel(ctx, 104, VIEW.h - 128, 150, 14, 7);
  ctx.fill();
  ctx.fillStyle = "#8fd07a";
  panel(ctx, 106, VIEW.h - 126, 146 * state.stamina, 10, 5);
  ctx.fill();
  // Controls hint, bottom-centre.
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(16,42,44,0.78)";
  panel(ctx, VIEW.w / 2 - 330, VIEW.h - 52, 660, 38, 19);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "600 16px Georgia, serif";
  ctx.fillText(state.driving
    ? "W A S D drive · Space brake · F step out · M map · click to steer"
    : "W A S D walk · Shift sprint · E talk / use · F ride cart · M map · click to walk", VIEW.w / 2, VIEW.h - 27);
  if (state.driving) {
    // Speedometer, bottom-right.
    const sx = VIEW.w - 100, sy = VIEW.h - 122;
    ctx.fillStyle = "rgba(16,42,44,0.88)";
    ctx.beginPath(); ctx.arc(sx, sy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,196,92,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sx, sy, 62, 0, Math.PI * 2); ctx.stroke();
    const ratio = Math.min(1, Math.abs(state.cart.speed) / 560);
    ctx.strokeStyle = "#ffc45c"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(sx, sy, 48, Math.PI * 0.75, Math.PI * 0.75 + ratio * Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = "#fff4dc";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText(String(Math.round(Math.abs(state.cart.speed) / 9)), sx, sy + 6);
    ctx.font = "600 13px Georgia, serif";
    ctx.fillStyle = "#e8dcc0";
    ctx.fillText("km/h", sx, sy + 28);
  }
}

function drawMapLand(ctx, x, y, w, h, detailed) {
  const sx = (wx) => x + (wx / WORLD.w) * w;
  const sy = (wy) => y + (wy / WORLD.h) * h;
  ctx.fillStyle = "#9cc47c";
  panel(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.save();
  panel(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = "#86b864";
  ctx.beginPath(); ctx.ellipse(sx(700), sy(600), w * 0.3, h * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(sx(2500), sy(1700), w * 0.28, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  // Mountains north.
  ctx.fillStyle = "#7d99a6";
  for (let i = 0; i < 8; i++) {
    const mx = sx(240 + i * 400), my = sy(120);
    ctx.beginPath();
    ctx.moveTo(mx - w * 0.055, my + h * 0.05);
    ctx.lineTo(mx, my - h * 0.055);
    ctx.lineTo(mx + w * 0.055, my + h * 0.05);
    ctx.closePath(); ctx.fill();
  }
  // Lake and river.
  ctx.fillStyle = "#4d9db8";
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.w) * w, (LAKE.ry / WORLD.h) * h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4d9db8";
  ctx.lineWidth = Math.max(4, w * 0.022);
  ctx.lineCap = "round";
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => { if (i === 0) ctx.moveTo(sx(rx), sy(ry)); else ctx.lineTo(sx(rx), sy(ry)); });
  ctx.stroke();
  // Roads.
  ctx.strokeStyle = "#e8cd97";
  ctx.lineWidth = Math.max(2.5, w * 0.009);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => { if (i === 0) ctx.moveTo(sx(rx), sy(ry)); else ctx.lineTo(sx(rx), sy(ry)); });
    ctx.stroke();
  }
  ctx.restore();
  return { sx, sy };
}

export function drawMinimap(ctx, state, time) {
  const w = 252, h = 189, x = VIEW.w - w - 18, y = 18;
  ctx.fillStyle = "rgba(16,42,44,0.88)";
  panel(ctx, x - 8, y - 8, w + 16, h + 38, 18);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,196,92,0.75)";
  ctx.lineWidth = 2.5;
  panel(ctx, x - 8, y - 8, w + 16, h + 38, 18);
  ctx.stroke();
  const { sx, sy } = drawMapLand(ctx, x, y, w, h, false);
  for (const place of LANDMARKS) {
    ctx.fillStyle = place.kind === "town" ? "#d64545" : "#fff4dc";
    ctx.beginPath(); ctx.arc(sx(place.x), sy(place.y), place.kind === "town" ? 5 : 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(58,44,24,0.8)"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  if (state.objective) {
    const ox = sx(state.objective.x), oy = sy(state.objective.y);
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = (i % 2 ? 5 : 11) + Math.sin(time * 4) * 1.4;
      if (i === 0) ctx.moveTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r);
      else ctx.lineTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  }
  // Cart marker and player arrow.
  ctx.fillStyle = "#3f7a5e";
  panel(ctx, sx(state.cart.x) - 6, sy(state.cart.y) - 4.5, 12, 9, 3);
  ctx.fill();
  ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 1.6;
  panel(ctx, sx(state.cart.x) - 6, sy(state.cart.y) - 4.5, 12, 9, 3);
  ctx.stroke();
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.heading);
  ctx.fillStyle = "#d64545";
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "700 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("LANTERN VALE · PRESS M FOR MAP", x + 2, y + h + 22);
}

export function drawFullMap(ctx, state, time) {
  ctx.fillStyle = "rgba(10,28,30,0.72)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 880, h = 548, x = (VIEW.w - w) / 2, y = 40;
  // Parchment sheet.
  ctx.fillStyle = "#f3e5c8";
  panel(ctx, x - 26, y - 26, w + 52, h + 112, 22);
  ctx.fill();
  ctx.strokeStyle = "#b08d57";
  ctx.lineWidth = 3;
  panel(ctx, x - 26, y - 26, w + 52, h + 112, 22);
  ctx.stroke();
  const { sx, sy } = drawMapLand(ctx, x, y, w, h, true);
  // Planned route line through the task waypoints.
  if (state.routeWaypoints && state.routeWaypoints.length) {
    ctx.strokeStyle = "#d64545";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    for (const point of state.routeWaypoints) ctx.lineTo(sx(point.x), sy(point.y));
    if (state.objective) ctx.lineTo(sx(state.objective.x), sy(state.objective.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const icons = { town: "⌂", windmill: "✿", shrine: "♨", arch: "∩", bridge: "≋", lighthouse: "☀", harbor: "⚓", farm: "❀", camp: "▲", lake: "≈" };
  ctx.textAlign = "center";
  for (const place of LANDMARKS) {
    const px = sx(place.x), py = sy(place.y);
    ctx.fillStyle = place.kind === "town" ? "#d64545" : "#31424e";
    ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fff4dc";
    ctx.font = "700 16px Georgia, serif";
    ctx.fillText(icons[place.kind] || "•", px, py + 6);
    ctx.font = "700 17px Georgia, serif";
    const labelW = ctx.measureText(place.name).width + 18;
    ctx.fillStyle = "rgba(58,44,24,0.85)";
    panel(ctx, px - labelW / 2, py + 19, labelW, 25, 12);
    ctx.fill();
    ctx.fillStyle = "#ffe9bd";
    ctx.fillText(place.name, px, py + 37);
  }
  if (state.objective) {
    const ox = sx(state.objective.x), oy = sy(state.objective.y);
    ctx.strokeStyle = "#e0a32e";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ox, oy, 26 + Math.sin(time * 4) * 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#b97e1e";
    ctx.font = "700 17px Georgia, serif";
    ctx.fillText(`★ ${state.objective.label}`, ox - 46, oy - 42);
  }
  // Player and cart.
  ctx.fillStyle = "#3f7a5e";
  panel(ctx, sx(state.cart.x) - 11, sy(state.cart.y) - 8, 22, 16, 5);
  ctx.fill();
  ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 2;
  panel(ctx, sx(state.cart.x) - 11, sy(state.cart.y) - 8, 22, 16, 5);
  ctx.stroke();
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.heading);
  ctx.fillStyle = "#d64545";
  ctx.beginPath();
  ctx.moveTo(17, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff4dc"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#5a4020";
  ctx.font = "700 30px Georgia, serif";
  ctx.fillText("Map of Lantern Vale", VIEW.w / 2, y + h + 42);
  ctx.font = "600 16px Georgia, serif";
  ctx.fillStyle = "#7a5c33";
  ctx.fillText(state.task
    ? `Route: ${state.routeWaypoints.map((p) => p.name).join(" → ")} → ${state.objective.label}   ·   M or click to close`
    : "Festival complete — the whole vale is yours to roam   ·   M or click to close", VIEW.w / 2, y + h + 68);
  // Compass rose.
  const rx = x + w - 44, ry = y + 52;
  ctx.strokeStyle = "#7a5c33"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(rx, ry, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#b5502e";
  ctx.beginPath();
  ctx.moveTo(rx, ry - 30); ctx.lineTo(rx + 8, ry); ctx.lineTo(rx, ry + 30); ctx.lineTo(rx - 8, ry);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5a4020";
  ctx.font = "700 18px Georgia, serif";
  ctx.fillText("N", rx, ry - 38);
}

export function drawPromptAndToast(ctx, state) {
  if (state.prompt) {
    ctx.font = "700 19px Georgia, serif";
    const w = ctx.measureText(state.prompt).width + 48;
    ctx.fillStyle = "rgba(16,42,44,0.92)";
    panel(ctx, VIEW.w / 2 - w / 2, VIEW.h - 150, w, 44, 22);
    ctx.fill();
    ctx.strokeStyle = "#ffc45c"; ctx.lineWidth = 2.5;
    panel(ctx, VIEW.w / 2 - w / 2, VIEW.h - 150, w, 44, 22);
    ctx.stroke();
    ctx.fillStyle = "#fff4dc";
    ctx.textAlign = "center";
    ctx.fillText(state.prompt, VIEW.w / 2, VIEW.h - 121);
  }
  if (state.toast && state.toastTimer > 0) {
    const alpha = Math.min(1, state.toastTimer / 0.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "600 19px Georgia, serif";
    const w = Math.min(880, ctx.measureText(state.toast).width + 64);
    ctx.fillStyle = "rgba(58,38,20,0.94)";
    panel(ctx, VIEW.w / 2 - w / 2, 96, w, 52, 16);
    ctx.fill();
    ctx.strokeStyle = "#ffc45c"; ctx.lineWidth = 2.5;
    panel(ctx, VIEW.w / 2 - w / 2, 96, w, 52, 16);
    ctx.stroke();
    ctx.fillStyle = "#ffe9bd";
    ctx.textAlign = "center";
    wrapText(ctx, state.toast, VIEW.w / 2, 129, w - 44, 22);
    ctx.restore();
  }
  if (state.banner && state.bannerTimer > 0) {
    const alpha = Math.min(1, state.bannerTimer / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(16,42,44,0.82)";
    panel(ctx, VIEW.w / 2 - 330, 168, 660, 104, 20);
    ctx.fill();
    ctx.strokeStyle = "#ffc45c"; ctx.lineWidth = 3;
    panel(ctx, VIEW.w / 2 - 330, 168, 660, 104, 20);
    ctx.stroke();
    ctx.fillStyle = "#ffc45c";
    ctx.font = "700 20px Georgia, serif";
    ctx.fillText("✦ TASK COMPLETE ✦", VIEW.w / 2, 204);
    ctx.fillStyle = "#fff4dc";
    ctx.font = "700 34px Georgia, serif";
    ctx.fillText(state.banner, VIEW.w / 2, 246);
    ctx.restore();
  }
}

export function drawTitleCard(ctx, state, time) {
  // A storybook title ribbon over the living world — the vale stays visible.
  const cx = VIEW.w / 2;
  ctx.fillStyle = "rgba(16,42,44,0.84)";
  panel(ctx, cx - 400, 82, 800, 178, 24);
  ctx.fill();
  ctx.strokeStyle = "#ffc45c";
  ctx.lineWidth = 3;
  panel(ctx, cx - 400, 82, 800, 178, 24);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 20px Georgia, serif";
  ctx.fillText("✦  AN OPEN-WORLD FESTIVAL ERRAND  ✦", cx, 120);
  ctx.fillStyle = "#fff4dc";
  ctx.font = "700 64px Georgia, serif";
  ctx.fillText("Lantern Vale", cx, 184);
  ctx.font = "600 19px Georgia, serif";
  ctx.fillStyle = "#e8dcc0";
  ctx.fillText("Cross the valley on foot or by moss-cart · 10 landmarks · 5 tasks · one lighting", cx, 218);
  const pulse = 0.72 + Math.sin(time * 3.4) * 0.28;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText("Press Enter or click to begin", cx, 248);
  ctx.restore();
  void state;
}

export function drawWinCard(ctx, state, time) {
  ctx.fillStyle = "rgba(10,28,30,0.55)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const cx = VIEW.w / 2;
  ctx.fillStyle = "rgba(16,42,44,0.94)";
  panel(ctx, cx - 380, 150, 760, 360, 26);
  ctx.fill();
  ctx.strokeStyle = "#ffc45c"; ctx.lineWidth = 3.5;
  panel(ctx, cx - 380, 150, 760, 360, 26);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 22px Georgia, serif";
  ctx.fillText("✦  THE FIRST STAR RISES  ✦", cx, 208);
  ctx.fillStyle = "#fff4dc";
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText("Festival Complete!", cx, 274);
  ctx.font = "600 21px Georgia, serif";
  ctx.fillStyle = "#e8dcc0";
  const minutes = Math.floor(state.elapsed / 60);
  const seconds = Math.floor(state.elapsed % 60);
  ctx.fillText(`Every lantern lit in ${minutes}:${String(seconds).padStart(2, "0")} · ${state.coinsCollected} festival coins gathered`, cx, 322);
  ctx.fillText("Emberwick · Pinewood · Tern Bridge · Lighthouse · Shrine — one vale, crossed.", cx, 356);
  // Rising paper lanterns.
  for (let i = 0; i < 14; i++) {
    const lx = cx - 320 + i * 50 + Math.sin(time * 1.4 + i * 2.1) * 12;
    const ly = 470 - ((time * 26 + i * 37) % 190);
    ctx.fillStyle = "rgba(255,196,92,0.35)";
    ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ["#ffc45c", "#f2a7c3", "#8fd0c9"][i % 3];
    panel(ctx, lx - 11, ly - 15, 22, 30, 10);
    ctx.fill();
  }
  ctx.fillStyle = "#ffc45c";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText("Press R to play again · or keep roaming the vale", cx, 478);
}
