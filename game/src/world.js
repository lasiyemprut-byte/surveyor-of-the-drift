// Surveyor of the Drift — world state: ship physics, sites, resources, log.
// One module owns the rules; rendering lives in render.js, input in input.js.

import { SHIP, SITES, HOME, MISSION, WORLD_W, WORLD_H, ASTEROID_COUNT, STAR_COUNT } from './config.js';
import { mulberry32, range } from './random.js';

export const PHASE = {
  TITLE: 'title',
  FLYING: 'flying',
  OVER: 'over', // mission clock ran out or fuel hit zero far from home
  DONE: 'done', // every site surveyed and cargo delivered
};

export function createWorld() {
  const rand = mulberry32(20261204);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: range(rand, 0, WORLD_W),
      y: range(rand, 0, WORLD_H),
      r: range(rand, 0.6, 2.2),
      tw: range(rand, 0, Math.PI * 2),
    });
  }
  // Nebula blobs: soft coloured clouds that make the chart read as places.
  const nebulae = [
    { x: 800, y: 500, r: 420, color: '78, 120, 200' },
    { x: 2400, y: 1400, r: 520, color: '150, 80, 160' },
    { x: 1500, y: 300, r: 380, color: '40, 140, 120' },
  ];
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    // Keep the belt out of the home lane and off the sites.
    const x = range(rand, 0, WORLD_W);
    const y = range(rand, 0, WORLD_H);
    asteroids.push({ x, y, r: range(rand, 4, 14), rot: range(rand, 0, Math.PI * 2), spin: range(rand, -0.4, 0.4) });
  }

  const sites = SITES.map((s) => ({ ...s, scanned: false, harvested: false, pulse: range(rand, 0, Math.PI * 2) }));

  return {
    phase: PHASE.TITLE,
    time: 0, // seconds since launch
    clock: MISSION.durationSec,
    ship: {
      x: HOME.x + 120, y: HOME.y, vx: 0, vy: 0,
      angle: -Math.PI / 2, thrusting: false,
    },
    fuel: MISSION.startFuel,
    minerals: 0, // cargo aboard
    delivered: 0, // minerals banked at home
    score: 0,
    discoveries: 0,
    sites,
    stars,
    nebulae,
    asteroids,
    home: { ...HOME },
    log: [],
    message: '',
    messageAt: -10,
    scanFlash: 0, // 0..1 ring animation after a scan
    scanTarget: null,
    docked: false,
    endReason: '',
  };
}

export function log(world, text) {
  world.log.unshift(text);
  if (world.log.length > 7) world.log.length = 7;
}

export function announce(world, text) {
  world.message = text;
  world.messageAt = world.time;
  log(world, text);
}

export function nearestSite(world, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const s of world.sites) {
    const d = Math.hypot(s.x - world.ship.x, s.y - world.ship.y);
    if (d < bestD) { best = s; bestD = d; }
  }
  return best ? { site: best, dist: bestD } : null;
}

export function homeDistance(world) {
  return Math.hypot(world.home.x - world.ship.x, world.home.y - world.ship.y);
}

// --- actions ---------------------------------------------------------------

export function scan(world) {
  if (world.phase !== PHASE.FLYING) return;
  const found = nearestSite(world, SHIP.scanRange + 40);
  world.scanFlash = 1;
  if (!found) {
    announce(world, 'Scan: nothing but dust in range.');
    return;
  }
  const { site } = found;
  if (site.scanned) {
    announce(world, `Scan: ${site.name} already charted — ${site.blurb}`);
    return;
  }
  site.scanned = true;
  world.discoveries += 1;
  world.score += 10;
  announce(world, `Discovered: ${site.name} — ${site.blurb}`);
}

export function harvest(world) {
  if (world.phase !== PHASE.FLYING) return;
  const found = nearestSite(world, SHIP.collectRange + 40);
  if (!found) {
    announce(world, 'No site in harvest range. Fly closer.');
    return;
  }
  const { site } = found;
  if (!site.scanned) {
    announce(world, `${site.name} must be scanned first (Space).`);
    return;
  }
  if (site.harvested) {
    announce(world, `${site.name} is already stripped bare.`);
    return;
  }
  site.harvested = true;
  world.minerals += site.yield;
  world.score += site.yield;
  announce(world, `Harvested ${site.name}: +${site.yield} minerals aboard.`);
}

// --- per-frame update ------------------------------------------------------

export function update(world, input, dt) {
  if (world.phase === PHASE.TITLE || world.phase === PHASE.OVER || world.phase === PHASE.DONE) return;
  world.time += dt;
  world.clock -= dt;
  const ship = world.ship;

  // Steering: left/right rotate, up thrusts along the nose. Drift persists:
  // velocity is only damped a little, so routes are commitments.
  if (input.left) ship.angle -= SHIP.turnRate * dt;
  if (input.right) ship.angle += SHIP.turnRate * dt;
  ship.thrusting = false;
  if (input.thrust && world.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    world.fuel = Math.max(0, world.fuel - SHIP.fuelBurn * dt);
    ship.thrusting = true;
  }
  const damp = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(WORLD_W - 20, ship.x));
  ship.y = Math.max(20, Math.min(WORLD_H - 20, ship.y));

  for (const s of world.sites) s.pulse += dt;
  if (world.scanFlash > 0) world.scanFlash = Math.max(0, world.scanFlash - dt * 1.5);
  for (const a of world.asteroids) a.rot += a.spin * dt;

  // Docking at home: refuel, and bank cargo for score.
  const hd = homeDistance(world);
  world.docked = hd < world.home.radius + 30;
  if (world.docked) {
    if (world.fuel < SHIP.fuelMax) {
      world.fuel = Math.min(SHIP.fuelMax, world.fuel + HOME.refuelRate * dt);
    }
    if (world.minerals > 0) {
      world.delivered += world.minerals;
      world.score += MISSION.deliverBonus;
      announce(world, `Docked at Beacon Home: delivered ${world.minerals} minerals (+${MISSION.deliverBonus} bonus). Fuel topped up.`);
      world.minerals = 0;
    }
  }

  // End conditions.
  const allDone = world.sites.every((s) => s.harvested);
  if (allDone && world.minerals === 0) {
    world.phase = PHASE.DONE;
    world.endReason = 'Every site charted and every cargo delivered. The drift is mapped.';
    return;
  }
  if (world.clock <= 0) {
    world.phase = PHASE.OVER;
    world.endReason = 'Mission clock expired. The survey window has closed.';
    return;
  }
  if (world.fuel <= 0 && !world.docked && speed < 5) {
    world.phase = PHASE.OVER;
    world.endReason = 'Out of fuel, adrift far from Beacon Home.';
    return;
  }
  // Low-fuel warning, once per 20 seconds.
  if (world.fuel < 20 && world.fuel > 0 && Math.floor(world.time) % 20 === 0 && Math.floor(world.time) !== Math.floor(world.time - dt)) {
    log(world, 'Warning: fuel low — plot a course home.');
  }
}

export function startMission(world) {
  world.phase = PHASE.FLYING;
  world.time = 0;
  world.clock = MISSION.durationSec;
  log(world, 'Launched from Beacon Home. Chart the drift, bring the minerals home.');
  log(world, 'Fly: W / arrows. Scan: Space. Harvest: E. Dock at Home to refuel.');
}
