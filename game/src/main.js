// Surveyor of the Drift — game loop and screen flow.
// Wires world + render + input + audio together; owns no game rules itself.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, update, scan, harvest, startMission, PHASE } from './world.js';
import { render } from './render.js';
import { createInput, bindInput } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const world = createWorld();
const input = createInput();

function handleAction(action) {
  if (action === 'mute') {
    toggleMute();
    return;
  }
  if (world.phase === PHASE.TITLE || world.phase === PHASE.OVER || world.phase === PHASE.DONE) {
    if (action === 'confirm') {
      const fresh = createWorld();
      Object.assign(world, fresh);
      startMission(world);
      sfx.launch();
    }
    return;
  }
  if (action === 'scan') {
    scan(world);
    sfx.scan();
  } else if (action === 'harvest') {
    const before = world.minerals;
    harvest(world);
    if (world.minerals > before) sfx.harvest();
  } else if (action === 'brake') {
    world.ship.vx *= 0.25;
    world.ship.vy *= 0.25;
  }
}

bindInput(input, handleAction);

// Screenshot staging: ?shot=cover|mid|end renders a real mid-game state.
const params = new URLSearchParams(window.location.search);
applyShot(world, params.get('shot'));

// Click the canvas to start too (mouse counts as a control, per the bounty).
canvas.addEventListener('click', () => {
  if (world.phase === PHASE.TITLE) handleAction('confirm');
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const wasDocked = world.docked;
  update(world, input, dt);
  if (world.docked && !wasDocked) sfx.dock();
  if (world.fuel < 20 && world.phase === PHASE.FLYING && Math.floor(world.time) !== Math.floor(world.time - dt)) {
    // soft warning blip handled by the log; no sound spam
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
