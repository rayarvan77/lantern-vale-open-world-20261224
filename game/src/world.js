// Lantern Vale world data: one hand-placed valley, 3200 x 2400 world units.
// Everything here is original and deterministic — a seeded scatter fills the
// meadows, while towns, roads, the river and every landmark are placed by
// hand so the route across the vale always reads clearly on the map.

export const WORLD = { w: 3200, h: 2400 };

// Named places the map, minimap and quest chain all refer to.
export const LANDMARKS = [
  { id: "town",    name: "Emberwick Town",    x: 920,  y: 1320, kind: "town",       blurb: "Market square, clock tower, festival stage" },
  { id: "windmill",name: "Windmill Hill",     x: 620,  y: 470,  kind: "windmill",   blurb: "Old grain mill above the wheat terraces" },
  { id: "shrine",  name: "Ember Shrine",      x: 1620, y: 380,  kind: "shrine",     blurb: "Stone braziers lit for the first lantern" },
  { id: "arch",    name: "Pilgrim Arch",      x: 1900, y: 920,  kind: "arch",       blurb: "Mossy gate where the east road bends" },
  { id: "bridge",  name: "Tern Bridge",       x: 2160, y: 1240, kind: "bridge",     blurb: "Plank bridge over the River Tern" },
  { id: "lighthouse", name: "Lantern Lighthouse", x: 2860, y: 520, kind: "lighthouse", blurb: "Guides river boats home at dusk" },
  { id: "harbor",  name: "Reed Harbor",       x: 2720, y: 1760, kind: "harbor",     blurb: "Fishing boats, crates and gulls" },
  { id: "farm",    name: "Sunpetal Farm",     x: 1480, y: 1920, kind: "farm",       blurb: "Sunflowers taller than the fence" },
  { id: "camp",    name: "Pinewood Camp",     x: 460,  y: 1960, kind: "camp",       blurb: "Woodcutters, tents and a warm fire" },
  { id: "lake",    name: "Mirror Lake",       x: 1050, y: 2080, kind: "lake",       blurb: "Still water under the south pines" },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}

// Road network as polylines; the quest route dots follow these same roads.
export const ROADS = [
  [[460, 1960], [700, 1700], [920, 1400], [920, 1320]],                       // camp -> town
  [[920, 1320], [820, 980], [700, 700], [620, 500]],                          // town -> windmill
  [[920, 1320], [1250, 1080], [1620, 760], [1620, 430]],                      // town -> shrine
  [[1620, 430], [1800, 680], [1900, 920], [2050, 1120], [2160, 1240]],        // shrine -> arch -> bridge
  [[2160, 1240], [2380, 1080], [2620, 820], [2840, 580]],                     // bridge -> lighthouse
  [[2160, 1240], [2400, 1420], [2620, 1620], [2700, 1740]],                   // bridge -> harbor
  [[920, 1400], [1180, 1680], [1420, 1880], [1480, 1920]],                    // town -> farm
  [[2700, 1740], [2640, 2000], [2420, 2140]],                                 // harbor south loop (east bank)
  [[920, 1320], [1300, 1260], [1720, 1250], [2160, 1240]],                    // town -> bridge (main east road)
];

// The River Tern: a vertical ribbon; the bridge span is the dry crossing.
export const RIVER = [
  [2280, -60], [2200, 320], [2260, 700], [2140, 1020], [2160, 1240],
  [2240, 1560], [2320, 1960], [2260, 2460],
];
export const RIVER_HALF = 78;
export const BRIDGE = { x: 2160, y: 1240, halfW: 150, halfH: 62 };

export const LAKE = { x: 1050, y: 2120, rx: 330, ry: 170 };

// Houses of Emberwick and the outlying farms (x, y = centre, w/h footprint).
export const HOUSES = [
  { x: 760, y: 1180, w: 130, h: 96, roof: "#b5502e", wall: "#f6e3c2", label: "Bakery" },
  { x: 1200, y: 1085, w: 140, h: 100, roof: "#8c4a6b", wall: "#f9ecd4", label: "Inn" },
  { x: 740, y: 1480, w: 120, h: 92, roof: "#2e6f6a", wall: "#f3e5c8", label: "Smithy" },
  { x: 1100, y: 1490, w: 128, h: 96, roof: "#c97b2d", wall: "#fbeed3", label: "Tailor" },
  { x: 920, y: 1080, w: 110, h: 150, roof: "#5b4a8a", wall: "#efe0c0", label: "Clock Tower", tower: true },
  { x: 560, y: 1300, w: 104, h: 84, roof: "#a03d2d", wall: "#f6e3c2", label: "Cottage" },
  { x: 1340, y: 1440, w: 108, h: 86, roof: "#2e6f6a", wall: "#f9ecd4", label: "Stable" },
  { x: 1430, y: 1820, w: 150, h: 104, roof: "#b5502e", wall: "#fbeed3", label: "Farmhouse" },
  { x: 2520, y: 1520, w: 120, h: 90, roof: "#31556e", wall: "#eef0da", label: "Fish Shed" },
  { x: 2820, y: 830, w: 104, h: 84, roof: "#8c4a6b", wall: "#f6e3c2", label: "Keeper's Hut" },
  { x: 780, y: 530, w: 96, h: 78, roof: "#c97b2d", wall: "#f3e5c8", label: "Miller's Cottage" },
];

// Market stalls around the square.
export const STALLS = [
  { x: 830, y: 1244, awning: "#d64545", goods: "apples" },
  { x: 1010, y: 1244, awning: "#2e8b8b", goods: "lanterns" },
  { x: 830, y: 1420, awning: "#e0a32e", goods: "bread" },
  { x: 1010, y: 1420, awning: "#7a4a9e", goods: "ribbons" },
];

// Deterministic scatter so every visit (and every screenshot) matches.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function distanceToRoads(x, y) {
  let best = Infinity;
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      best = Math.min(best, distanceToSegment(x, y, road[i][0], road[i][1], road[i + 1][0], road[i + 1][1]));
    }
  }
  return best;
}

export function distanceToRiver(x, y) {
  let best = Infinity;
  for (let i = 0; i + 1 < RIVER.length; i++) {
    best = Math.min(best, distanceToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]));
  }
  return best;
}

function clearOfBuildings(x, y, pad) {
  for (const house of HOUSES) {
    if (Math.abs(x - house.x) < house.w / 2 + pad && Math.abs(y - house.y) < house.h / 2 + pad) return false;
  }
  for (const place of LANDMARKS) {
    if (Math.hypot(x - place.x, y - place.y) < 120 + pad) return false;
  }
  return true;
}

function scatter(count, seed, accept) {
  const rand = seededRandom(seed);
  const items = [];
  let guard = 0;
  while (items.length < count && guard++ < count * 60) {
    const x = 70 + rand() * (WORLD.w - 140);
    const y = 70 + rand() * (WORLD.h - 140);
    if (!accept(x, y, rand)) continue;
    items.push({ x, y, r: rand(), lean: rand() * 0.14 - 0.07 });
  }
  return items;
}

// Pine forests cluster west and north; round trees dot the meadows.
export const PINES = scatter(240, 20261224, (x, y, rand) => {
  const forestBias = (x < 900 || y < 650 || (x > 2350 && y < 900)) ? 0.95 : 0.3;
  return rand() < forestBias && distanceToRoads(x, y) > 66 && distanceToRiver(x, y) > RIVER_HALF + 34
    && clearOfBuildings(x, y, 26) && Math.hypot((x - LAKE.x) / LAKE.rx, (y - LAKE.y) / LAKE.ry) > 1.12;
});
export const ROUND_TREES = scatter(120, 987654, (x, y) =>
  distanceToRoads(x, y) > 78 && distanceToRiver(x, y) > RIVER_HALF + 44
  && clearOfBuildings(x, y, 34) && Math.hypot((x - LAKE.x) / LAKE.rx, (y - LAKE.y) / LAKE.ry) > 1.18);
export const FLOWERS = scatter(420, 13579, (x, y) =>
  distanceToRoads(x, y) > 44 && distanceToRiver(x, y) > RIVER_HALF + 12
  && Math.hypot((x - LAKE.x) / LAKE.rx, (y - LAKE.y) / LAKE.ry) > 1.05);
export const ROCKS = scatter(70, 24680, (x, y) =>
  distanceToRoads(x, y) > 60 && distanceToRiver(x, y) > RIVER_HALF + 20 && clearOfBuildings(x, y, 20));
export const LANTERN_POSTS = (() => {
  const posts = [];
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.floor(len / 300);
      for (let s = 1; s <= steps; s++) {
        const t = s / (steps + 1);
        const side = (s % 2 === 0) ? 1 : -1;
        const nx = -(by - ay) / len, ny = (bx - ax) / len;
        posts.push({ x: ax + (bx - ax) * t + nx * 52 * side, y: ay + (by - ay) * t + ny * 52 * side });
      }
    }
  }
  return posts;
})();

// Lantern shards for the second task, glowing in Pinewood and by the lake.
export const SHARD_SPOTS = [
  { x: 380, y: 1840 }, { x: 540, y: 2050 }, { x: 330, y: 2130 },
  { x: 620, y: 1880 }, { x: 820, y: 1990 },
];

// Optional festival coins strung along the roads for drivers to scoop up.
export const COIN_SPOTS = (() => {
  const coins = [];
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      for (let d = 190; d < len; d += 380) {
        coins.push({ x: ax + (bx - ax) * (d / len), y: ay + (by - ay) * (d / len) });
      }
    }
  }
  return coins;
})();

// Villagers with names, home spots and a wander radius.
export const VILLAGERS = [
  { name: "Mayor Mira", role: "festival mayor", x: 920, y: 1360, coat: "#8c4a6b", hat: "#e0a32e", home: [920, 1360], roam: 46, quest: true },
  { name: "Bram", role: "baker", x: 800, y: 1260, coat: "#b5502e", hat: "#f6e3c2", home: [800, 1260], roam: 70 },
  { name: "Sella", role: "lantern seller", x: 1010, y: 1352, coat: "#2e8b8b", hat: "#d64545", home: [1010, 1352], roam: 36 },
  { name: "Old Fen", role: "lighthouse keeper", x: 2884, y: 684, coat: "#31556e", hat: "#e8e3d0", home: [2884, 684], roam: 52, quest: true },
  { name: "Pippa", role: "woodcutter", x: 500, y: 1910, coat: "#3f7a3a", hat: "#8a5a33", home: [500, 1910], roam: 90 },
  { name: "Tomas", role: "miller", x: 660, y: 540, coat: "#c97b2d", hat: "#5b4a8a", home: [660, 540], roam: 80 },
  { name: "Wren", role: "fisher", x: 2660, y: 1760, coat: "#2e6f6a", hat: "#e0a32e", home: [2660, 1760], roam: 90 },
  { name: "Juno", role: "sunpetal farmer", x: 1520, y: 1860, coat: "#d64545", hat: "#f2d16b", home: [1520, 1860], roam: 110 },
  { name: "Cas", role: "shrine tender", x: 1580, y: 450, coat: "#5b4a8a", hat: "#f6e3c2", home: [1580, 450], roam: 70 },
];

// Sheep grazing near the farm and the windmill terraces.
export const SHEEP = [
  { x: 1330, y: 2050 }, { x: 1400, y: 2100 }, { x: 1260, y: 2120 },
  { x: 480, y: 760 }, { x: 560, y: 820 }, { x: 420, y: 840 },
  { x: 2450, y: 1500 }, { x: 2520, y: 1560 },
];

// Solid circles the walker and the cart bump into (tree trunks, posts, rocks).
export function isBlocked(x, y, radius) {
  if (x < 46 + radius || y < 46 + radius || x > WORLD.w - 46 - radius || y > WORLD.h - 46 - radius) return true;
  const onBridge = Math.abs(x - BRIDGE.x) < BRIDGE.halfW && Math.abs(y - BRIDGE.y) < BRIDGE.halfH;
  if (!onBridge && distanceToRiver(x, y) < RIVER_HALF - 6 + radius * 0.4) return true;
  if (Math.hypot((x - LAKE.x) / (LAKE.rx - 8), (y - LAKE.y) / (LAKE.ry - 8)) < 1) return true;
  for (const house of HOUSES) {
    if (Math.abs(x - house.x) < house.w / 2 + radius && Math.abs(y - house.y) < house.h / 2 + radius - 8) return true;
  }
  for (const stall of STALLS) {
    if (Math.abs(x - stall.x) < 44 + radius && Math.abs(y - stall.y) < 26 + radius) return true;
  }
  return false;
}
