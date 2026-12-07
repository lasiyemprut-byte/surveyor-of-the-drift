// Surveyor of the Drift — tuning constants and site catalogue.
// Every number here is a design decision of this game, not a copy.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The charted region is bigger than one screen; the camera follows the ship.
export const WORLD_W = 3200;
export const WORLD_H = 2000;

export const SHIP = {
  radius: 14,
  thrust: 260, // px/s^2 while thrusting
  turnRate: 3.4, // rad/s
  drag: 0.12, // gentle velocity damping per second
  maxSpeed: 420,
  fuelBurn: 6.5, // fuel per second of thrust
  fuelMax: 100,
  scanRange: 190, // px: must be close to scan a site
  collectRange: 120, // px: must be close to harvest a site
  cargoMax: 999,
};

export const MISSION = {
  durationSec: 300, // mission clock; reaching 0 ends the run
  startFuel: 100,
  deliverBonus: 25, // score bonus per delivery trip home
};

// Sites worth reaching. x/y are world coordinates; yield is minerals on
// first harvest; rarity grows with distance from Home Beacon (0,0 is home).
export const SITES = [
  {
    id: 'verdant',
    name: 'Verdant',
    kind: 'planet',
    x: 620, y: 520, radius: 64,
    color: '#4ecb71', accent: '#9be8b0',
    yield: 40,
    blurb: 'A green world under thin cloud. Lichen fields hide rich ore veins.',
    find: 'Verdant surveyed: lichen fields, +40 minerals',
  },
  {
    id: 'ember',
    name: 'Ember',
    kind: 'planet',
    x: 2350, y: 480, radius: 58,
    color: '#e8632c', accent: '#ffb27a',
    yield: 55,
    blurb: 'A scorched world. Lava tubes hold dense metal nodules.',
    find: 'Ember surveyed: lava tubes, +55 minerals',
  },
  {
    id: 'frost',
    name: 'Frost',
    kind: 'planet',
    x: 2680, y: 1560, radius: 70,
    color: '#7ec8f2', accent: '#d6efff',
    yield: 60,
    blurb: 'An ice world. Frozen seas conceal rare crystal seams.',
    find: 'Frost surveyed: crystal seams, +60 minerals',
  },
  {
    id: 'wreck-iona',
    name: 'Wreck of the Iona',
    kind: 'wreck',
    x: 1450, y: 1150, radius: 34,
    color: '#c9a86a', accent: '#f2ddab',
    yield: 45,
    blurb: 'A derelict survey ship, split open. Its cargo hold is intact.',
    find: 'Wreck of the Iona salvaged: cargo hold, +45 minerals',
  },
  {
    id: 'relay-kestrel',
    name: 'Relay Kestrel',
    kind: 'station',
    x: 900, y: 1650, radius: 30,
    color: '#b48ce8', accent: '#e3ccff',
    yield: 35,
    blurb: 'A silent relay station. Its archive core still answers a ping.',
    find: 'Relay Kestrel archive recovered: star charts, +35 minerals',
  },
  {
    id: 'anomaly',
    name: 'The Pale Anomaly',
    kind: 'anomaly',
    x: 2950, y: 1000, radius: 44,
    color: '#f2f2f2', accent: '#ffffff',
    yield: 90,
    blurb: 'Something pale drifts at the chart edge. It hums in no known band.',
    find: 'Pale Anomaly charted: unknown signal, +90 minerals',
  },
];

export const HOME = {
  name: 'Beacon Home',
  x: 320, y: 1000, radius: 46,
  color: '#ffd75e', accent: '#fff3c4',
  refuelRate: 40, // fuel per second while docked
};

export const ASTEROID_COUNT = 90;
export const STAR_COUNT = 260;
