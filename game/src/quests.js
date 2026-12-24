// The festival task chain: five errands that pull the player across the whole
// vale — town square, pinewood, the east road to the lighthouse, the shrine
// braziers, and home again for the lantern lighting. Each task names its
// objective spot so the HUD, route dots, minimap star and map line agree.

import { landmarkById, SHARD_SPOTS } from "./world.js";

export const TASKS = [
  {
    id: "meet-mira",
    title: "The Festival Errand",
    brief: "Talk to Mayor Mira in Emberwick Town square (press E).",
    target: { x: 920, y: 1360, label: "Mayor Mira" },
    done: "Mira: \"Five lantern shards went dark in Pinewood. Bring them home!\"",
  },
  {
    id: "gather-shards",
    title: "Shards in the Pinewood",
    brief: "Collect the 5 glowing lantern shards around Pinewood Camp.",
    target: { x: 460, y: 1960, label: "Pinewood Camp" },
    count: SHARD_SPOTS.length,
    done: "The shards hum warmly. Mira will want these — and she has oil for the lighthouse.",
  },
  {
    id: "deliver-oil",
    title: "Oil for the Lighthouse",
    brief: "Take Mira's oil can east over Tern Bridge to Old Fen at the Lantern Lighthouse. The moss-cart is faster!",
    target: { x: 2884, y: 684, label: "Old Fen" },
    done: "Fen: \"Oil at last! The lighthouse will guide every boat home tonight.\"",
  },
  {
    id: "light-shrine",
    title: "Light the Ember Shrine",
    brief: "Carry Fen's ember north-west and light the shrine braziers (press E).",
    target: { x: 1620, y: 400, label: "Ember Shrine" },
    done: "The braziers bloom with fire. One road left: home to Emberwick.",
  },
  {
    id: "festival",
    title: "Home for the Lighting",
    brief: "Return to Emberwick Town square before the first star.",
    target: { x: 920, y: 1340, label: "Festival Stage" },
    done: "Every lantern in the vale answers the shrine fire. Festival complete!",
  },
];

export function taskRouteWaypoints(taskIndex) {
  // A readable route: objective-ward road towns in visit order per task.
  const routes = [
    ["town"],
    ["town", "camp"],
    ["town", "bridge", "lighthouse"],
    ["lighthouse", "bridge", "arch", "shrine"],
    ["shrine", "town"],
  ];
  return (routes[taskIndex] || ["town"]).map((id) => {
    const place = landmarkById(id);
    return { x: place.x, y: place.y, name: place.name };
  });
}

export function nearestLandmarkName(x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const id of ["town", "windmill", "shrine", "arch", "bridge", "lighthouse", "harbor", "farm", "camp", "lake"]) {
    const place = landmarkById(id);
    const d = Math.hypot(x - place.x, y - place.y);
    if (d < bestDist) { bestDist = d; best = place; }
  }
  return bestDist < 420 ? best.name : "Lantern Vale wilds";
}
