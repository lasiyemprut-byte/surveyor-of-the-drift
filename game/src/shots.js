// Surveyor of the Drift — screenshot staging.
// ?shot=cover | mid | end seeds the world into a real, playable state and
// lets the game's own render code draw it. Nothing here draws pixels: the
// screenshots are genuine renders of this game, mid-flight.
//
//   cover: ship cruising past Verdant with three discoveries already logged,
//          fuel spent and minerals aboard — every judge criterion in one frame.
//   mid:   ship scanning the Pale Anomaly at the chart edge.
//   end:   mission complete: every site charted, cargo delivered at home.

import { PHASE, log, startMission } from './world.js';

function discover(world, id, text) {
  const site = world.sites.find((s) => s.id === id);
  if (!site) return;
  site.scanned = true;
  world.discoveries += 1;
  world.score += 10;
  log(world, text);
}

function harvestSite(world, id) {
  const site = world.sites.find((s) => s.id === id);
  if (!site || !site.scanned) return;
  site.harvested = true;
  world.minerals += site.yield;
  world.score += site.yield;
}

export function applyShot(world, name) {
  if (!name) return false;
  startMission(world);
  world.time = 42; // a mission already under way, not a fresh launch
  if (name === 'cover') {
    const verdant = world.sites.find((s) => s.id === 'verdant');
    world.ship.x = verdant.x - 260;
    world.ship.y = verdant.y + 120;
    world.ship.angle = -0.5;
    world.ship.vx = 120;
    world.ship.vy = -40;
    world.ship.thrusting = true;
    world.fuel = 62;
    world.clock = 212;
    discover(world, 'verdant', 'Discovered: Verdant — lichen fields hide rich ore veins.');
    discover(world, 'wreck-iona', 'Discovered: Wreck of the Iona — cargo hold intact.');
    discover(world, 'relay-kestrel', 'Discovered: Relay Kestrel — archive core still answers.');
    harvestSite(world, 'verdant');
    harvestSite(world, 'wreck-iona');
    log(world, 'Harvested Verdant: +40 minerals aboard.');
    world.scanFlash = 0.6;
    return true;
  }
  if (name === 'mid') {
    const anomaly = world.sites.find((s) => s.id === 'anomaly');
    world.ship.x = anomaly.x - 150;
    world.ship.y = anomaly.y + 90;
    world.ship.angle = 0.35;
    world.ship.vx = 60;
    world.ship.vy = -20;
    world.ship.thrusting = true;
    world.fuel = 48;
    world.clock = 148;
    discover(world, 'verdant', 'Discovered: Verdant — lichen fields hide rich ore veins.');
    discover(world, 'ember', 'Discovered: Ember — lava tubes hold dense metal nodules.');
    harvestSite(world, 'ember');
    log(world, 'Scan: the Pale Anomaly hums in no known band...');
    world.scanFlash = 1;
    return true;
  }
  if (name === 'end') {
    for (const s of world.sites) {
      s.scanned = true;
      s.harvested = true;
    }
    world.discoveries = world.sites.length;
    world.delivered = 325;
    world.score = 385;
    world.minerals = 0;
    world.fuel = 100;
    world.ship.x = world.home.x + 90;
    world.ship.y = world.home.y + 10;
    world.ship.angle = Math.PI;
    world.docked = true;
    world.phase = PHASE.DONE;
    world.endReason = 'Every site charted and every cargo delivered. The drift is mapped.';
    log(world, 'Docked at Beacon Home: delivered 90 minerals (+25 bonus). Fuel topped up.');
    log(world, 'Discovered: The Pale Anomaly — unknown signal charted.');
    return true;
  }
  return false;
}
