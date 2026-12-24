// Lantern Vale renderer: every pixel is drawn in canvas code — golden-hour
// meadows, the River Tern, terracotta rooftops, glowing lantern posts and a
// hand-drawn cast. No images, no fonts to load, no libraries.

import {
  WORLD, ROADS, RIVER, RIVER_HALF, BRIDGE, LAKE, HOUSES, STALLS,
  PINES, ROUND_TREES, FLOWERS, ROCKS, LANTERN_POSTS, LANDMARKS,
} from "./world.js";

export const VIEW = { w: 1280, h: 720 };

function inView(cam, x, y, pad = 90) {
  return x > cam.x - pad && x < cam.x + VIEW.w + pad && y > cam.y - pad && y < cam.y + VIEW.h + pad;
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawMeadowBase(ctx, cam, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, "#8fbf6a");
  grad.addColorStop(0.55, "#79ad5c");
  grad.addColorStop(1, "#63944e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Mown patches and meadow quilts, clipped to the camera window.
  const patches = [
    [300, 300, 700, 420, "#86b864"], [1500, 200, 800, 480, "#7fb45f"],
    [2400, 900, 760, 560, "#8ab967"], [200, 1500, 820, 620, "#74a857"],
    [1250, 1500, 900, 640, "#82b361"], [2350, 1750, 780, 560, "#77ab59"],
    [250, 850, 640, 420, "#8fbf6a"], [1650, 950, 620, 420, "#86b864"],
  ];
  for (const [x, y, w, h, color] of patches) {
    if (!inView(cam, x + w / 2, y + h / 2, 620)) continue;
    ctx.fillStyle = color;
    roundedRect(ctx, x - cam.x, y - cam.y, w, h, 90);
    ctx.fill();
  }
  // Wheat terraces under Windmill Hill and the sunpetal field rows.
  ctx.fillStyle = "#e3c26a";
  for (let i = 0; i < 5; i++) {
    const x = 330 - cam.x, y = 640 + i * 46 - cam.y;
    if (y > -60 && y < VIEW.h + 60) { roundedRect(ctx, x, y, 560 - i * 40, 34, 16); ctx.fill(); }
  }
  ctx.fillStyle = "#6f9e4f";
  roundedRect(ctx, 1560 - cam.x, 1960 - cam.y, 460, 300, 30); ctx.fill();
  ctx.strokeStyle = "rgba(90,130,60,0.7)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(1580 - cam.x, 1990 + i * 40 - cam.y);
    ctx.lineTo(2000 - cam.x, 1990 + i * 40 - cam.y);
    ctx.stroke();
  }
  // North mountains rimming the vale.
  for (let i = 0; i < 9; i++) {
    const mx = 120 + i * 380 - cam.x, my = 118 - cam.y;
    if (mx < -340 || mx > VIEW.w + 340 || my < -320) continue;
    ctx.fillStyle = "#5d7d8c";
    ctx.beginPath();
    ctx.moveTo(mx - 240, my + 120); ctx.lineTo(mx, my - 170); ctx.lineTo(mx + 240, my + 120);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#eef4f2";
    ctx.beginPath();
    ctx.moveTo(mx - 52, my - 108); ctx.lineTo(mx, my - 170); ctx.lineTo(mx + 52, my - 108);
    ctx.lineTo(mx + 18, my - 88); ctx.lineTo(mx - 14, my - 96); ctx.closePath(); ctx.fill();
  }
  // Drifting cloud shadows.
  ctx.fillStyle = "rgba(46,84,52,0.13)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 760 + time * 14) % (WORLD.w + 600)) - 300 - cam.x;
    const cy = 260 + i * 430 - cam.y;
    if (cx < -360 || cx > VIEW.w + 360 || cy < -200 || cy > VIEW.h + 200) continue;
    ctx.beginPath(); ctx.ellipse(cx, cy, 300, 84, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawRiverAndLake(ctx, cam, time) {
  const traceRiver = (width, style) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x - cam.x, y - cam.y); else ctx.lineTo(x - cam.x, y - cam.y);
    });
    ctx.stroke();
  };
  traceRiver(RIVER_HALF * 2 + 34, "#d9c48d");        // sandy banks
  traceRiver(RIVER_HALF * 2, "#3d8fa8");             // water
  traceRiver(RIVER_HALF * 1.25, "#55a9c2");          // shallows
  // Sparkle dashes drifting downstream.
  ctx.strokeStyle = "rgba(230,250,255,0.75)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) {
    const seg = i % (RIVER.length - 1);
    const t = ((i * 0.37 + time * 0.02) % 1);
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * t - cam.x + Math.sin(i * 7.3) * 30;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * t - cam.y;
    if (x < -60 || x > VIEW.w + 60 || y < -60 || y > VIEW.h + 60) continue;
    ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.stroke();
  }
  // Mirror Lake with reed fringe.
  const lx = LAKE.x - cam.x, ly = LAKE.y - cam.y;
  if (inView(cam, LAKE.x, LAKE.y, 420)) {
    ctx.fillStyle = "#d9c48d";
    ctx.beginPath(); ctx.ellipse(lx, ly, LAKE.rx + 22, LAKE.ry + 20, 0, 0, Math.PI * 2); ctx.fill();
    const lakeGrad = ctx.createRadialGradient(lx - 80, ly - 40, 40, lx, ly, LAKE.rx);
    lakeGrad.addColorStop(0, "#6fc3d4");
    lakeGrad.addColorStop(1, "#357d99");
    ctx.fillStyle = lakeGrad;
    ctx.beginPath(); ctx.ellipse(lx, ly, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const wy = ly - 90 + i * 36 + Math.sin(time * 1.4 + i) * 4;
      ctx.beginPath(); ctx.moveTo(lx - 200 + i * 26, wy); ctx.lineTo(lx - 90 + i * 26, wy); ctx.stroke();
    }
    ctx.strokeStyle = "#4d7a3d";
    ctx.lineWidth = 5;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const rx = lx + Math.cos(a) * (LAKE.rx + 12), ry = ly + Math.sin(a) * (LAKE.ry + 10);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.sin(a * 9) * 5, ry - 26); ctx.stroke();
    }
  }
}

export function drawRoadsAndBridge(ctx, cam) {
  for (const road of ROADS) {
    for (const [width, style] of [[64, "#c8a96f"], [52, "#dec08a"], [40, "#e8cd97"]]) {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      road.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x - cam.x, y - cam.y); else ctx.lineTo(x - cam.x, y - cam.y);
      });
      ctx.stroke();
    }
  }
  // Emberwick plaza cobbles.
  const px = 920 - cam.x, py = 1360 - cam.y;
  if (inView(cam, 920, 1360, 340)) {
    ctx.fillStyle = "#e6d3a3";
    ctx.beginPath(); ctx.ellipse(px, py, 250, 190, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(160,128,78,0.55)";
    ctx.lineWidth = 3;
    for (const r of [70, 130, 190, 245]) {
      ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.76, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Festival stage with bunting.
    ctx.fillStyle = "#8a5a33";
    roundedRect(ctx, px - 92, py + 96, 184, 44, 8); ctx.fill();
    ctx.fillStyle = "#a8743f";
    roundedRect(ctx, px - 92, py + 96, 184, 14, 8); ctx.fill();
    const flagColors = ["#d64545", "#e0a32e", "#2e8b8b", "#7a4a9e", "#3f7a3a"];
    for (let s = 0; s < 3; s++) {
      const y0 = py - 120 + s * 8;
      ctx.strokeStyle = "rgba(90,60,30,0.8)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px - 230, y0);
      ctx.quadraticCurveTo(px, y0 + 64, px + 230, y0);
      ctx.stroke();
      for (let i = 0; i < 11; i++) {
        const t = (i + 0.5) / 11;
        const fx = px - 230 + t * 460;
        const fy = y0 + Math.sin(t * Math.PI) * 52;
        ctx.fillStyle = flagColors[(i + s) % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 24);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  // Tern Bridge planks and rails.
  const bx = BRIDGE.x - cam.x, by = BRIDGE.y - cam.y;
  if (inView(cam, BRIDGE.x, BRIDGE.y, 320)) {
    ctx.fillStyle = "#9a6a3d";
    roundedRect(ctx, bx - BRIDGE.halfW, by - BRIDGE.halfH, BRIDGE.halfW * 2, BRIDGE.halfH * 2, 18); ctx.fill();
    ctx.strokeStyle = "rgba(70,42,18,0.65)";
    ctx.lineWidth = 3;
    for (let x = -BRIDGE.halfW + 16; x < BRIDGE.halfW; x += 30) {
      ctx.beginPath(); ctx.moveTo(bx + x, by - BRIDGE.halfH + 4); ctx.lineTo(bx + x, by + BRIDGE.halfH - 4); ctx.stroke();
    }
    ctx.fillStyle = "#7a4f28";
    roundedRect(ctx, bx - BRIDGE.halfW, by - BRIDGE.halfH - 12, BRIDGE.halfW * 2, 14, 7); ctx.fill();
    roundedRect(ctx, bx - BRIDGE.halfW, by + BRIDGE.halfH - 2, BRIDGE.halfW * 2, 14, 7); ctx.fill();
    for (let x = -BRIDGE.halfW + 10; x < BRIDGE.halfW; x += 44) {
      ctx.fillStyle = "#6b4423";
      ctx.fillRect(bx + x, by - BRIDGE.halfH - 26, 9, 26);
      ctx.fillRect(bx + x, by + BRIDGE.halfH, 9, 26);
    }
  }
}

export function drawHouse(ctx, cam, house) {
  const x = house.x - cam.x, y = house.y - cam.y;
  if (!inView(cam, house.x, house.y, 220)) return;
  ctx.fillStyle = "rgba(40,60,30,0.28)";
  ctx.beginPath(); ctx.ellipse(x + 10, y + house.h / 2 + 8, house.w * 0.62, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = house.wall;
  roundedRect(ctx, x - house.w / 2, y - house.h / 2 + 16, house.w, house.h - 16, 8); ctx.fill();
  ctx.strokeStyle = "rgba(120,84,44,0.5)";
  ctx.lineWidth = 3;
  roundedRect(ctx, x - house.w / 2, y - house.h / 2 + 16, house.w, house.h - 16, 8); ctx.stroke();
  // Roof with ridge shading and chimney smoke puff anchor.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - house.w / 2 - 14, y - house.h / 2 + 26);
  ctx.lineTo(x, y - house.h / 2 - (house.tower ? 66 : 40));
  ctx.lineTo(x + house.w / 2 + 14, y - house.h / 2 + 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.moveTo(x, y - house.h / 2 - (house.tower ? 66 : 40));
  ctx.lineTo(x + house.w / 2 + 14, y - house.h / 2 + 26);
  ctx.lineTo(x + 12, y - house.h / 2 + 26);
  ctx.closePath(); ctx.fill();
  if (house.tower) {
    ctx.fillStyle = "#fff7e0";
    ctx.beginPath(); ctx.arc(x, y - 18, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5b4a8a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y - 18, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#33302a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x, y - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 17, y - 8); ctx.stroke();
    ctx.fillStyle = "#e0a32e";
    ctx.beginPath(); ctx.moveTo(x, y - house.h / 2 - 96); ctx.lineTo(x + 34, y - house.h / 2 - 84);
    ctx.lineTo(x, y - house.h / 2 - 72); ctx.closePath(); ctx.fill();
  }
  // Door and warm windows.
  ctx.fillStyle = "#6b4423";
  roundedRect(ctx, x - 14, y + house.h / 2 - 52, 28, 52, 12); ctx.fill();
  ctx.fillStyle = "#ffd977";
  for (const wx of [-house.w / 4 - 12, house.w / 4 - 8]) {
    roundedRect(ctx, x + wx, y - 6, 24, 28, 5); ctx.fill();
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3;
    roundedRect(ctx, x + wx, y - 6, 24, 28, 5); ctx.stroke();
  }
  // Hanging sign.
  ctx.fillStyle = "rgba(58,38,20,0.9)";
  roundedRect(ctx, x - 44, y + house.h / 2 + 12, 88, 22, 8); ctx.fill();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "600 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(house.label, x, y + house.h / 2 + 28);
}

export function drawMarketStall(ctx, cam, stall, time) {
  const x = stall.x - cam.x, y = stall.y - cam.y;
  if (!inView(cam, stall.x, stall.y, 160)) return;
  ctx.fillStyle = "rgba(40,60,30,0.25)";
  ctx.beginPath(); ctx.ellipse(x, y + 40, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5a33";
  roundedRect(ctx, x - 52, y + 6, 104, 34, 6); ctx.fill();
  ctx.fillStyle = "#6b4423";
  ctx.fillRect(x - 56, y - 34, 8, 48); ctx.fillRect(x + 48, y - 34, 8, 48);
  // Striped awning.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fff4dc" : stall.awning;
    ctx.beginPath();
    ctx.moveTo(x - 66 + i * 22, y - 22);
    ctx.lineTo(x - 44 + i * 22, y - 22);
    ctx.lineTo(x - 52 + i * 22, y - 52);
    ctx.lineTo(x - 74 + i * 22, y - 52);
    ctx.closePath(); ctx.fill();
  }
  // Goods: fruit dots, lantern globes, bread loaves or ribbon spools.
  const goodsColor = { apples: "#d64545", lanterns: "#ffc45c", bread: "#e0a32e", ribbons: "#7a4a9e" }[stall.goods];
  for (let i = 0; i < 8; i++) {
    const gx = x - 40 + (i % 4) * 26, gy = y + 14 + Math.floor(i / 4) * 16;
    ctx.fillStyle = goodsColor;
    ctx.beginPath(); ctx.arc(gx, gy, stall.goods === "lanterns" ? 9 : 7.5, 0, Math.PI * 2); ctx.fill();
    if (stall.goods === "lanterns") {
      ctx.fillStyle = `rgba(255,196,92,${0.25 + Math.sin(time * 3 + i) * 0.08})`;
      ctx.beginPath(); ctx.arc(gx, gy, 16, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawLandmarkStructures(ctx, cam, time, state) {
  for (const place of LANDMARKS) {
    const x = place.x - cam.x, y = place.y - cam.y;
    if (!inView(cam, place.x, place.y, 340)) continue;
    if (place.kind === "windmill") {
      ctx.fillStyle = "#f3e5c8";
      ctx.beginPath();
      ctx.moveTo(x - 44, y + 74); ctx.lineTo(x - 28, y - 78); ctx.lineTo(x + 28, y - 78); ctx.lineTo(x + 44, y + 74);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#b5502e";
      ctx.beginPath(); ctx.moveTo(x - 40, y - 74); ctx.lineTo(x, y - 122); ctx.lineTo(x + 40, y - 74); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(x, y - 62);
      ctx.rotate(time * 0.55);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = "#fff4dc";
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(16, -96); ctx.lineTo(38, -88); ctx.lineTo(10, -6);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#6b4423";
      ctx.beginPath(); ctx.arc(x, y - 62, 11, 0, Math.PI * 2); ctx.fill();
      roundedRect(ctx, x - 15, y + 26, 30, 48, 13); ctx.fill();
    }
    if (place.kind === "lighthouse") {
      // Rocky point, striped tower, sweeping light beam.
      ctx.fillStyle = "#7d8a8a";
      ctx.beginPath(); ctx.ellipse(x, y + 88, 128, 42, 0, 0, Math.PI * 2); ctx.fill();
      const beamAngle = Math.sin(time * 0.5) * 0.7 + 2.6;
      const beam = ctx.createLinearGradient(x, y - 128, x + Math.cos(beamAngle) * 460, y - 128 + Math.sin(beamAngle) * 460);
      beam.addColorStop(0, "rgba(255,224,140,0.5)");
      beam.addColorStop(1, "rgba(255,224,140,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x, y - 128);
      ctx.lineTo(x + Math.cos(beamAngle - 0.13) * 460, y - 128 + Math.sin(beamAngle - 0.13) * 460);
      ctx.lineTo(x + Math.cos(beamAngle + 0.13) * 460, y - 128 + Math.sin(beamAngle + 0.13) * 460);
      ctx.closePath(); ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? "#f6e3c2" : "#c94f3d";
        const wTop = 34 - i * 2, wBot = 40 - i * 2, yTop = y + 78 - (i + 1) * 42, yBot = y + 78 - i * 42;
        ctx.beginPath();
        ctx.moveTo(x - wBot, yBot); ctx.lineTo(x - wTop, yTop); ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yBot);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#31424e";
      roundedRect(ctx, x - 34, y - 158, 68, 34, 8); ctx.fill();
      ctx.fillStyle = "#ffe08c";
      ctx.beginPath(); ctx.arc(x, y - 141, 17 + Math.sin(time * 4) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,224,140,0.35)";
      ctx.beginPath(); ctx.arc(x, y - 141, 40, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c94f3d";
      ctx.beginPath(); ctx.moveTo(x - 42, y - 156); ctx.lineTo(x, y - 196); ctx.lineTo(x + 42, y - 156); ctx.closePath(); ctx.fill();
    }
    if (place.kind === "shrine") {
      ctx.fillStyle = "#cfc4a8";
      ctx.beginPath(); ctx.ellipse(x, y + 44, 150, 52, 0, 0, Math.PI * 2); ctx.fill();
      for (const dx of [-104, -52, 0, 52, 104]) {
        ctx.fillStyle = "#8d8271";
        roundedRect(ctx, x + dx - 13, y - 88 + Math.abs(dx) * 0.22, 26, 128 - Math.abs(dx) * 0.22, 9); ctx.fill();
        ctx.fillStyle = "#a89a80";
        roundedRect(ctx, x + dx - 18, y - 100 + Math.abs(dx) * 0.22, 36, 18, 7); ctx.fill();
      }
      ctx.fillStyle = "#8d8271";
      roundedRect(ctx, x - 126, y - 118, 252, 22, 9); ctx.fill();
      // Two braziers; flames appear once the shrine task is lit (or in shots).
      for (const dx of [-66, 66]) {
        ctx.fillStyle = "#5d5344";
        ctx.beginPath();
        ctx.moveTo(x + dx - 26, y + 34); ctx.lineTo(x + dx + 26, y + 34); ctx.lineTo(x + dx + 13, y + 62); ctx.lineTo(x + dx - 13, y + 62);
        ctx.closePath(); ctx.fill();
        if (state.shrineLit) {
          const flicker = Math.sin(time * 9 + dx) * 5;
          ctx.fillStyle = "#f2762e";
          ctx.beginPath();
          ctx.moveTo(x + dx - 17, y + 36);
          ctx.quadraticCurveTo(x + dx - 6, y - 16 + flicker, x + dx, y - 44 - flicker);
          ctx.quadraticCurveTo(x + dx + 8, y - 12 - flicker, x + dx + 17, y + 36);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#ffd977";
          ctx.beginPath(); ctx.ellipse(x + dx, y + 16, 9, 20, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,170,70,0.28)";
          ctx.beginPath(); ctx.arc(x + dx, y + 4, 56, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    if (place.kind === "arch") {
      ctx.fillStyle = "#8d8271";
      roundedRect(ctx, x - 92, y - 66, 34, 150, 12); ctx.fill();
      roundedRect(ctx, x + 58, y - 66, 34, 150, 12); ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - 62, 92, Math.PI, 0);
      ctx.lineTo(x + 58, y - 62);
      ctx.arc(x, y - 62, 58, 0, Math.PI, true);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5d8a4a";
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 84, y - 62 + Math.sin(a) * 84, 15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffc45c";
      ctx.beginPath(); ctx.arc(x, y - 96, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,196,92,0.35)";
      ctx.beginPath(); ctx.arc(x, y - 96, 30, 0, Math.PI * 2); ctx.fill();
    }
    if (place.kind === "harbor") {
      ctx.fillStyle = "#9a6a3d";
      roundedRect(ctx, x - 40, y - 16, 260, 44, 10); ctx.fill();
      ctx.strokeStyle = "rgba(70,42,18,0.6)"; ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath(); ctx.moveTo(x - 24 + i * 34, y - 14); ctx.lineTo(x - 24 + i * 34, y + 26); ctx.stroke();
      }
      for (const [boatX, boatY, hull] of [[x + 120, y + 96, "#c94f3d"], [x + 236, y + 62, "#2e8b8b"], [x + 60, y + 168, "#e0a32e"]]) {
        const bob = Math.sin(time * 1.6 + boatX) * 4;
        ctx.fillStyle = hull;
        ctx.beginPath();
        ctx.moveTo(boatX - 52, boatY + bob); ctx.lineTo(boatX + 52, boatY + bob);
        ctx.lineTo(boatX + 34, boatY + 30 + bob); ctx.lineTo(boatX - 34, boatY + 30 + bob);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(boatX, boatY + bob); ctx.lineTo(boatX, boatY - 74 + bob); ctx.stroke();
        ctx.fillStyle = "#fff4dc";
        ctx.beginPath();
        ctx.moveTo(boatX + 4, boatY - 70 + bob); ctx.lineTo(boatX + 4, boatY - 6 + bob); ctx.lineTo(boatX + 42, boatY - 8 + bob);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#b07a45";
      for (const [cx, cy] of [[x - 80, y + 30], [x - 44, y + 44], [x - 62, y + 2]]) {
        roundedRect(ctx, cx, cy, 34, 34, 5); ctx.fill();
        ctx.strokeStyle = "#7a4f28"; ctx.lineWidth = 3; roundedRect(ctx, cx, cy, 34, 34, 5); ctx.stroke();
      }
    }
    if (place.kind === "camp") {
      for (const [tx, ty, color] of [[x - 110, y - 30, "#c97b2d"], [x + 96, y - 52, "#2e6f6a"], [x + 30, y + 78, "#8c4a6b"]]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(tx - 56, ty + 44); ctx.lineTo(tx, ty - 52); ctx.lineTo(tx + 56, ty + 44);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.moveTo(tx - 18, ty + 44); ctx.lineTo(tx, ty - 6); ctx.lineTo(tx + 18, ty + 44);
        ctx.closePath(); ctx.fill();
      }
      // Campfire with logs and flame.
      ctx.fillStyle = "#8d8271";
      ctx.beginPath(); ctx.ellipse(x, y + 26, 44, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 30, y + 34); ctx.lineTo(x + 30, y + 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 28, y + 16); ctx.lineTo(x + 30, y + 36); ctx.stroke();
      const flicker = Math.sin(time * 8) * 4;
      ctx.fillStyle = "#f2762e";
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 28);
      ctx.quadraticCurveTo(x - 4, y - 14 + flicker, x, y - 40 - flicker);
      ctx.quadraticCurveTo(x + 8, y - 8 - flicker, x + 18, y + 28);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd977";
      ctx.beginPath(); ctx.ellipse(x, y + 12, 9, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (place.kind === "farm") {
      // Sunflower heads nodding over the field rows.
      for (let i = 0; i < 26; i++) {
        const fx = x + 110 + (i % 9) * 46 + Math.sin(i * 12.9) * 10 - cam.x * 0;
        const fy = y + 70 + Math.floor(i / 9) * 74;
        const sx = 1590 + (i % 9) * 46 + Math.sin(i * 12.9) * 10 - cam.x;
        const sy = 2010 + Math.floor(i / 9) * 74 - cam.y;
        void fx; void fy;
        if (sx < -50 || sx > VIEW.w + 50 || sy < -70 || sy > VIEW.h + 50) continue;
        ctx.strokeStyle = "#4d7a3d"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(sx, sy + 44); ctx.lineTo(sx + Math.sin(time + i) * 3, sy); ctx.stroke();
        ctx.fillStyle = "#f2b63c";
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(sx + Math.cos(a) * 15, sy + Math.sin(a) * 15, 10, 6, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#6b4423";
        ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Name plate under each landmark so screenshots teach the geography.
    if (place.kind !== "lake") {
      ctx.font = "700 17px Georgia, serif";
      const labelW = ctx.measureText(place.name).width + 26;
      const labelY = y + (place.kind === "lighthouse" ? 158 : place.kind === "town" ? 238 : 118);
      const labelX = x + (place.kind === "lighthouse" ? -196 : 0);
      ctx.fillStyle = "rgba(38,44,32,0.78)";
      roundedRect(ctx, labelX - labelW / 2, labelY, labelW, 28, 14); ctx.fill();
      ctx.fillStyle = "#ffe9bd";
      ctx.textAlign = "center";
      ctx.fillText(place.name, labelX, labelY + 20);
    }
  }
}

export function drawTreesAndScatter(ctx, cam, time) {
  for (const flower of FLOWERS) {
    if (!inView(cam, flower.x, flower.y, 30)) continue;
    const colors = ["#ffffff", "#ffd977", "#f2a7c3", "#c3a6e8"];
    ctx.fillStyle = colors[Math.floor(flower.r * 4) % 4];
    ctx.beginPath(); ctx.arc(flower.x - cam.x, flower.y - cam.y, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0a32e";
    ctx.beginPath(); ctx.arc(flower.x - cam.x, flower.y - cam.y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  for (const rock of ROCKS) {
    if (!inView(cam, rock.x, rock.y, 60)) continue;
    const x = rock.x - cam.x, y = rock.y - cam.y, s = 13 + rock.r * 17;
    ctx.fillStyle = "#8d9696";
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.5); ctx.lineTo(x - s * 0.4, y - s * 0.7);
    ctx.lineTo(x + s * 0.5, y - s * 0.5); ctx.lineTo(x + s, y + s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.moveTo(x - s * 0.4, y - s * 0.7); ctx.lineTo(x + s * 0.5, y - s * 0.5); ctx.lineTo(x, y + s * 0.1);
    ctx.closePath(); ctx.fill();
  }
  const drawPine = (tree) => {
    const x = tree.x - cam.x, y = tree.y - cam.y;
    const s = 0.82 + tree.r * 0.55;
    ctx.fillStyle = "rgba(40,60,30,0.3)";
    ctx.beginPath(); ctx.ellipse(x + 8, y + 6, 30 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(x - 5 * s, y - 16 * s, 10 * s, 24 * s);
    const tiers = [["#2e5d3a", 46, -6], ["#35704a", 37, -40], ["#3f8557", 27, -72]];
    for (const [color, halfW, topY] of tiers) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - halfW * s, y + (topY + 40) * s);
      ctx.lineTo(x + tree.lean * 60, y + topY * s);
      ctx.lineTo(x + halfW * s, y + (topY + 40) * s);
      ctx.closePath(); ctx.fill();
    }
  };
  const drawRoundTree = (tree) => {
    const x = tree.x - cam.x, y = tree.y - cam.y;
    const s = 0.85 + tree.r * 0.6;
    ctx.fillStyle = "rgba(40,60,30,0.3)";
    ctx.beginPath(); ctx.ellipse(x + 9, y + 8, 34 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6b4423";
    ctx.lineWidth = 11 * s;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + tree.lean * 50, y - 34 * s); ctx.stroke();
    const sway = Math.sin(time * 1.2 + tree.x * 0.01) * 2.5;
    for (const [dx, dy, r, color] of [[-26, -46, 30, "#4d8a45"], [24, -50, 32, "#57994d"], [0, -76, 36, "#65a857"], [-6, -52, 26, "#71b862"]]) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x + dx * s + sway, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#e86a5a";
    for (let i = 0; i < 5; i++) {
      const a = tree.r * 9 + i * 1.7;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 34 * s + sway, y - 58 * s + Math.sin(a) * 24 * s, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  // Back-to-front so canopies overlap naturally.
  const visible = [];
  for (const tree of PINES) if (inView(cam, tree.x, tree.y, 130)) visible.push([tree.y, drawPine, tree]);
  for (const tree of ROUND_TREES) if (inView(cam, tree.x, tree.y, 140)) visible.push([tree.y, drawRoundTree, tree]);
  visible.sort((a, b) => a[0] - b[0]);
  for (const [, draw, tree] of visible) draw(tree);
  // Lantern posts along every road, already glowing for the festival.
  for (const post of LANTERN_POSTS) {
    if (!inView(cam, post.x, post.y, 90)) continue;
    const x = post.x - cam.x, y = post.y - cam.y;
    ctx.strokeStyle = "#4a3826";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x, y - 38); ctx.stroke();
    const glow = 0.3 + Math.sin(time * 3 + post.x) * 0.07;
    ctx.fillStyle = `rgba(255,196,92,${glow})`;
    ctx.beginPath(); ctx.arc(x, y - 48, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffc45c";
    roundedRect(ctx, x - 10, y - 60, 20, 25, 8); ctx.fill();
    ctx.fillStyle = "#8a5a33";
    roundedRect(ctx, x - 13, y - 66, 26, 8, 4); ctx.fill();
  }
}

export function drawPerson(ctx, x, y, coat, hat, walkPhase, facing, scale = 1) {
  const bob = Math.abs(Math.sin(walkPhase)) * 4;
  const step = Math.sin(walkPhase) * 9;
  ctx.fillStyle = "rgba(40,60,30,0.32)";
  ctx.beginPath(); ctx.ellipse(x, y + 24 * scale, 17 * scale, 6.5 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4a3826";
  ctx.lineWidth = 7 * scale;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 4 * scale, y + 8 * scale); ctx.lineTo(x - 4 * scale + step * scale * facing, y + 23 * scale); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5 * scale, y + 8 * scale); ctx.lineTo(x + 5 * scale - step * scale * facing, y + 23 * scale); ctx.stroke();
  // Coat with belt and swinging arms.
  ctx.fillStyle = coat;
  roundedRect(ctx, x - 14 * scale, y - 22 * scale - bob, 28 * scale, 34 * scale, 11 * scale); ctx.fill();
  ctx.strokeStyle = coat;
  ctx.lineWidth = 8 * scale;
  ctx.beginPath(); ctx.moveTo(x - 13 * scale, y - 14 * scale - bob); ctx.lineTo(x - 20 * scale, y + 4 * scale - step * 0.5 * scale); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 13 * scale, y - 14 * scale - bob); ctx.lineTo(x + 20 * scale, y + 4 * scale + step * 0.5 * scale); ctx.stroke();
  ctx.fillStyle = "#e0a32e";
  ctx.fillRect(x - 14 * scale, y + 2 * scale - bob, 28 * scale, 5 * scale);
  // Head, hair, hat.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 34 * scale - bob, 12.5 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3d24";
  ctx.beginPath(); ctx.arc(x, y - 38 * scale - bob, 12.5 * scale, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 44 * scale - bob, 18 * scale, 6 * scale, 0, 0, Math.PI * 2); ctx.fill();
  roundedRect(ctx, x - 10 * scale, y - 58 * scale - bob, 20 * scale, 15 * scale, 7 * scale); ctx.fill();
  ctx.fillStyle = "#33302a";
  ctx.beginPath(); ctx.arc(x + 4.5 * scale * facing, y - 33 * scale - bob, 1.9 * scale, 0, Math.PI * 2); ctx.fill();
}

export function drawMossCart(ctx, cam, cart, time, driverInside) {
  const x = cart.x - cam.x, y = cart.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(cart.angle);
  ctx.fillStyle = "rgba(40,60,30,0.35)";
  ctx.beginPath(); ctx.ellipse(4, 10, 62, 30, 0, 0, Math.PI * 2); ctx.fill();
  // Wheels with spokes that roll with distance.
  for (const [wx, wy] of [[-36, -30], [36, -30], [-36, 30], [36, 30]]) {
    ctx.fillStyle = "#33302a";
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c8a96f";
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = cart.wheelSpin + i * (Math.PI * 2 / 3);
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * 12, wy + Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.fillStyle = "#e0a32e";
    ctx.beginPath(); ctx.arc(wx, wy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // Wooden bed, moss-green body, brass lanterns fore and aft.
  ctx.fillStyle = "#3f7a5e";
  roundedRect(ctx, -58, -30, 116, 60, 16); ctx.fill();
  ctx.fillStyle = "#4d8f6e";
  roundedRect(ctx, -58, -30, 116, 24, 16); ctx.fill();
  ctx.fillStyle = "#8a5a33";
  roundedRect(ctx, -52, -22, 44, 44, 8); ctx.fill();
  ctx.strokeStyle = "rgba(70,42,18,0.7)"; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-52, -12 + i * 12); ctx.lineTo(-8, -12 + i * 12); ctx.stroke();
  }
  // Cargo: oil can and a crate of lanterns ride in the back.
  ctx.fillStyle = "#b5502e";
  roundedRect(ctx, -44, -14, 20, 28, 6); ctx.fill();
  ctx.fillStyle = "#e0a32e";
  ctx.fillRect(-38, -20, 8, 8);
  for (const [lx, ly] of [[-30, -14], [-30, 8]]) {
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath(); ctx.arc(lx, ly, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,196,92,${0.3 + Math.sin(time * 4 + lx) * 0.08})`;
    ctx.beginPath(); ctx.arc(lx, ly, 17, 0, Math.PI * 2); ctx.fill();
  }
  // Seat, steering wheel and the driver.
  ctx.fillStyle = "#6b4423";
  roundedRect(ctx, 8, -20, 34, 40, 9); ctx.fill();
  ctx.strokeStyle = "#33302a";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(46, 0, 13, 0, Math.PI * 2); ctx.stroke();
  if (driverInside) {
    ctx.fillStyle = "#2e6f8e";
    roundedRect(ctx, 12, -15, 26, 30, 10); ctx.fill();
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath(); ctx.arc(26, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d64545";
    ctx.beginPath(); ctx.ellipse(26, 0, 17, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath(); ctx.arc(29, 0, 10.5, 0, Math.PI * 2); ctx.fill();
  }
  // Headlamps.
  for (const ly of [-20, 20]) {
    ctx.fillStyle = "#ffe08c";
    ctx.beginPath(); ctx.arc(60, ly, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,224,140,0.3)";
    ctx.beginPath(); ctx.arc(66, ly, 19, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPickupsAndCritters(ctx, cam, state, time) {
  for (const coin of state.coins) {
    if (coin.taken || !inView(cam, coin.x, coin.y, 60)) continue;
    const x = coin.x - cam.x, y = coin.y - cam.y + Math.sin(time * 3 + coin.x) * 3;
    const squash = Math.abs(Math.cos(time * 2.6 + coin.x * 0.02));
    ctx.fillStyle = "#f2c94c";
    ctx.beginPath(); ctx.ellipse(x, y, 5 + squash * 7, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9932b"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(x, y, 3 + squash * 4.5, 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const shard of state.shards) {
    if (shard.taken || !inView(cam, shard.x, shard.y, 90)) continue;
    const x = shard.x - cam.x, y = shard.y - cam.y + Math.sin(time * 2.4 + shard.x) * 6;
    ctx.fillStyle = "rgba(255,196,92,0.32)";
    ctx.beginPath(); ctx.arc(x, y, 36 + Math.sin(time * 3.4) * 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    ctx.moveTo(x, y - 26); ctx.lineTo(x + 15, y); ctx.lineTo(x, y + 26); ctx.lineTo(x - 15, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.moveTo(x, y - 15); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 15); ctx.lineTo(x - 8, y);
    ctx.closePath(); ctx.fill();
  }
  for (const sheep of state.sheep) {
    if (!inView(cam, sheep.x, sheep.y, 80)) continue;
    const x = sheep.x - cam.x, y = sheep.y - cam.y;
    const graze = Math.sin(time * 1.3 + sheep.phase) > 0.4 ? 7 : 0;
    ctx.fillStyle = "rgba(40,60,30,0.28)";
    ctx.beginPath(); ctx.ellipse(x, y + 16, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const lx of [-14, 12]) {
      ctx.beginPath(); ctx.moveTo(x + lx, y + 6); ctx.lineTo(x + lx, y + 18); ctx.stroke();
    }
    ctx.fillStyle = "#f7f2e2";
    for (const [dx, dy, r] of [[-16, -4, 15], [0, -10, 18], [16, -4, 15], [0, 2, 17]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#4a3a30";
    ctx.beginPath(); ctx.ellipse(x + 30, y - 2 + graze, 10, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f7f2e2";
    ctx.beginPath(); ctx.arc(x + 26, y - 10 + graze, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Birds crossing the evening sky.
  ctx.strokeStyle = "rgba(38,54,64,0.75)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 480 + time * 46) % (WORLD.w + 400)) - 200 - cam.x;
    const by = 180 + (i % 3) * 150 + Math.sin(time * 2 + i) * 12 - cam.y * 0.35;
    if (bx < -60 || bx > VIEW.w + 60 || by < -40 || by > VIEW.h) continue;
    const flap = Math.sin(time * 9 + i * 2) * 7;
    ctx.beginPath();
    ctx.moveTo(bx - 15, by + flap);
    ctx.quadraticCurveTo(bx - 5, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 5, by - 5, bx + 15, by + flap);
    ctx.stroke();
  }
}

export function drawRouteAndBeacon(ctx, cam, state, time) {
  const target = state.objective;
  if (!target) return;
  // Golden dotted route from the player toward the objective.
  const px = state.player.x, py = state.player.y;
  const dist = Math.hypot(target.x - px, target.y - py);
  const steps = Math.min(60, Math.floor(dist / 56));
  for (let i = 1; i <= steps; i++) {
    const t = i / (steps + 1);
    const x = px + (target.x - px) * t - cam.x;
    const y = py + (target.y - py) * t - cam.y + Math.sin(time * 4 - i * 0.7) * 3;
    if (x < -30 || x > VIEW.w + 30 || y < -30 || y > VIEW.h + 30) continue;
    ctx.fillStyle = `rgba(255,196,92,${0.55 + Math.sin(time * 5 - i) * 0.3})`;
    ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
  }
  // Beacon pillar of light over the objective, visible across the vale.
  const bx = target.x - cam.x, by = target.y - cam.y;
  if (bx > -140 && bx < VIEW.w + 140 && by > -420 && by < VIEW.h + 160) {
    const beamGrad = ctx.createLinearGradient(0, by - 340, 0, by);
    beamGrad.addColorStop(0, "rgba(255,214,110,0)");
    beamGrad.addColorStop(1, "rgba(255,214,110,0.5)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 15, by); ctx.lineTo(bx - 34, by - 340); ctx.lineTo(bx + 34, by - 340); ctx.lineTo(bx + 15, by);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,196,92,0.9)";
    ctx.lineWidth = 4;
    const ringR = 34 + Math.sin(time * 3.2) * 7;
    ctx.beginPath(); ctx.ellipse(bx, by + 16, ringR, ringR * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    // Bouncing star marker.
    const starY = by - 92 + Math.sin(time * 3.6) * 9;
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 11 : 24;
      const sx = bx + Math.cos(a) * r, sy = starY + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#b97e1e"; ctx.lineWidth = 3; ctx.stroke();
  }
}

export function drawGoldenHourVignette(ctx, time) {
  const warm = ctx.createRadialGradient(VIEW.w * 0.72, VIEW.h * 0.16, 120, VIEW.w * 0.5, VIEW.h * 0.5, 980);
  warm.addColorStop(0, "rgba(255,190,96,0.20)");
  warm.addColorStop(0.55, "rgba(255,170,90,0.05)");
  warm.addColorStop(1, "rgba(24,44,54,0.34)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Fireflies rising as dusk settles.
  for (let i = 0; i < 34; i++) {
    const fx = (i * 173 + Math.sin(time * 0.7 + i * 2.4) * 46) % VIEW.w;
    const fy = (i * 211 + Math.cos(time * 0.55 + i * 1.9) * 34) % VIEW.h;
    const twinkle = 0.25 + Math.abs(Math.sin(time * 2.2 + i * 1.7)) * 0.55;
    ctx.fillStyle = `rgba(255,230,150,${twinkle})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}
