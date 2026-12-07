// Surveyor of the Drift — all drawing: chart, ship, HUD, screens.
// The cover screenshot must read at a glance: ship + star map + planet +
// resource figures + discovery log. The HUD is drawn on the canvas so the
// screenshot always carries it.


function camera(world) {
  const x = Math.max(0, Math.min(WORLD_W - VIEW_W, world.ship.x - VIEW_W / 2));
  const y = Math.max(0, Math.min(WORLD_H - VIEW_H, world.ship.y - VIEW_H / 2));
  return { x, y };
}

function drawStars(ctx, world, cam) {
  for (const s of world.stars) {
    const sx = s.x - cam.x;
    const sy = s.y - cam.y;
    if (sx < -4 || sx > VIEW_W + 4 || sy < -4 || sy > VIEW_H + 4) continue;
    const a = 0.45 + 0.4 * Math.sin(world.time * 1.4 + s.tw);
    ctx.fillStyle = `rgba(230, 238, 255, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNebulae(ctx, world, cam) {
  for (const n of world.nebulae) {
    const sx = n.x - cam.x;
    const sy = n.y - cam.y;
    const g = ctx.createRadialGradient(sx, sy, 10, sx, sy, n.r);
    g.addColorStop(0, `rgba(${n.color}, 0.20)`);
    g.addColorStop(1, `rgba(${n.color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAsteroids(ctx, world, cam) {
  ctx.fillStyle = '#8a7f72';
  for (const a of world.asteroids) {
    const sx = a.x - cam.x;
    const sy = a.y - cam.y;
    if (sx < -20 || sx > VIEW_W + 20 || sy < -20 || sy > VIEW_H + 20) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a.rot);
    ctx.beginPath();
    ctx.moveTo(-a.r, -a.r * 0.4);
    ctx.lineTo(-a.r * 0.3, -a.r);
    ctx.lineTo(a.r, -a.r * 0.5);
    ctx.lineTo(a.r * 0.8, a.r * 0.7);
    ctx.lineTo(-a.r * 0.6, a.r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawPlanet(ctx, site, cam, time) {
  const sx = site.x - cam.x;
  const sy = site.y - cam.y;
  if (sx < -160 || sx > VIEW_W + 160 || sy < -160 || sy > VIEW_H + 160) return;
  const pulse = 1 + 0.06 * Math.sin(site.pulse * 2);
  const r = site.radius * pulse;

  // Halo for unscanned sites: a pulsing ring says "worth reaching".
  if (!site.scanned) {
    ctx.strokeStyle = `rgba(255, 215, 94, ${0.35 + 0.25 * Math.sin(site.pulse * 3)})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(sx, sy, r + 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const g = ctx.createRadialGradient(sx - r * 0.35, sy - r * 0.35, r * 0.1, sx, sy, r);
  g.addColorStop(0, site.accent);
  g.addColorStop(0.55, site.color);
  g.addColorStop(1, '#0a0a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();

  // Surface marks differ by kind, so each place reads as its own place.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 3;
  if (site.kind === 'planet') {
    ctx.beginPath();
    ctx.arc(sx, sy - r * 0.2, r * 0.7, 0.2, Math.PI - 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy + r * 0.35, r * 0.5, Math.PI + 0.3, Math.PI * 2 - 0.2);
    ctx.stroke();
    if (site.id === 'ember') {
      ctx.strokeStyle = 'rgba(255, 220, 120, 0.7)';
      ctx.beginPath();
      ctx.moveTo(sx - r * 0.4, sy + r * 0.1);
      ctx.lineTo(sx, sy - r * 0.3);
      ctx.lineTo(sx + r * 0.45, sy + r * 0.2);
      ctx.stroke();
    }
  } else if (site.kind === 'wreck' || site.kind === 'station') {
    ctx.strokeStyle = site.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - r * 0.55, sy - r * 0.25, r * 1.1, r * 0.5);
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.8, sy);
    ctx.lineTo(sx + r * 0.8, sy);
    ctx.stroke();
  } else if (site.kind === 'anomaly') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(sx, sy, r * (0.45 + i * 0.28), time * 0.6 + i, time * 0.6 + i + 2.1);
      ctx.stroke();
    }
  }

  // Name label + state.
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(site.name, sx, sy + r + 22);
  ctx.font = '12px monospace';
  ctx.fillStyle = site.harvested ? '#8fe388' : site.scanned ? '#ffd75e' : '#9fb4d8';
  const state = site.harvested ? 'harvested' : site.scanned ? 'charted — harvest (E)' : 'unscanned — scan (Space)';
  ctx.fillText(state, sx, sy + r + 40);
}

function drawHome(ctx, world, cam) {
  const h = world.home;
  const sx = h.x - cam.x;
  const sy = h.y - cam.y;
  const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, h.radius + 26);
  g.addColorStop(0, 'rgba(255, 215, 94, 0.5)');
  g.addColorStop(1, 'rgba(255, 215, 94, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, h.radius + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = h.color;
  ctx.beginPath();
  ctx.arc(sx, sy, h.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, h.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Beacon Home', sx, sy + h.radius + 22);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#ffd75e';
  ctx.fillText('dock to refuel + deliver', sx, sy + h.radius + 40);
}

function drawShip(ctx, world, cam) {
  const s = world.ship;
  const sx = s.x - cam.x;
  const sy = s.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(s.angle + Math.PI / 2);
  if (s.thrusting) {
    const flick = 14 + Math.random() * 10;
    const g = ctx.createLinearGradient(0, 10, 0, 10 + flick + 14);
    g.addColorStop(0, '#ffd75e');
    g.addColorStop(1, 'rgba(232, 99, 44, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(0, 10 + flick + 12);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.strokeStyle = '#7ec8f2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8632c';
  ctx.beginPath();
  ctx.arc(0, -4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scan ring.
  if (world.scanFlash > 0) {
    ctx.strokeStyle = `rgba(126, 200, 242, ${world.scanFlash})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, (1 - world.scanFlash) * 220 + 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Docked ring.
  if (world.docked) {
    ctx.strokeStyle = 'rgba(255, 215, 94, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function bar(ctx, x, y, w, h, frac, color, label, text) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, frac)), h - 4);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x + 6, y + h / 2 + 5);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w - 6, y + h / 2 + 5);
  ctx.textAlign = 'left';
}

function drawHud(ctx, world) {
  ctx.textAlign = 'left';
  // Top strip.
  ctx.fillStyle = 'rgba(4, 8, 20, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#ffd75e';
  ctx.fillText('SURVEYOR OF THE DRIFT', 16, 28);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(`discoveries ${world.discoveries}/${world.sites.length}   delivered ${world.delivered}`, 16, 50);

  const mins = Math.max(0, Math.floor(world.clock / 60));
  const secs = Math.max(0, Math.floor(world.clock % 60));
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = world.clock < 60 ? '#ff7a6e' : '#ffffff';
  ctx.fillText(`T-${mins}:${String(secs).padStart(2, '0')}`, VIEW_W - 16, 28);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(`score ${world.score}`, VIEW_W - 16, 50);
  ctx.textAlign = 'left';

  bar(ctx, 560, 12, 220, 20, world.fuel / 100, world.fuel < 20 ? '#ff7a6e' : '#e8632c', 'FUEL', `${Math.round(world.fuel)}`);
  bar(ctx, 560, 38, 220, 20, Math.min(1, world.minerals / 200), '#4ecb71', 'MINERALS', `${world.minerals} aboard`);

  // Minimap, bottom-left: the whole chart at a glance.
  const mw = 200;
  const mh = 125;
  const mx = 16;
  const my = VIEW_H - mh - 16;
  const kx = mw / WORLD_W;
  const ky = mh / WORLD_H;
  ctx.fillStyle = 'rgba(4, 8, 20, 0.78)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#33507a';
  ctx.strokeRect(mx, my, mw, mh);
  for (const s of world.sites) {
    ctx.fillStyle = s.harvested ? '#8fe388' : s.scanned ? '#ffd75e' : s.color;
    ctx.beginPath();
    ctx.arc(mx + s.x * kx, my + s.y * ky, s.scanned ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd75e';
  ctx.beginPath();
  ctx.arc(mx + world.home.x * kx, my + world.home.y * ky, 4, 0, Math.PI * 2);
  ctx.fill();
  const px = mx + world.ship.x * kx;
  const py = my + world.ship.y * ky;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.strokeRect(px - 6, py - 6, 12, 12);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('CHART', mx, my - 6);

  // Discovery log, bottom-right.
  const lw = 460;
  const lh = 24 + world.log.length * 18 + 8;
  const lx = VIEW_W - lw - 16;
  const ly = VIEW_H - lh - 16;
  ctx.fillStyle = 'rgba(4, 8, 20, 0.78)';
  ctx.fillRect(lx, ly, lw, lh);
  ctx.strokeStyle = '#33507a';
  ctx.strokeRect(lx, ly, lw, lh);
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#ffd75e';
  ctx.fillText('DISCOVERY LOG', lx + 10, ly + 18);
  ctx.font = '12px monospace';
  world.log.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#ffffff' : '#b9c8e4';
    // Truncate by measured width: the headless font may be wider than monospace.
    let shown = line;
    while (shown.length > 4 && ctx.measureText(shown).width > lw - 24) {
      shown = shown.slice(0, -1);
    }
    ctx.fillText(shown, lx + 10, ly + 18 + (i + 1) * 18);
  });

  // Transient announcement, centre-top under the strip.
  if (world.message && world.time - world.messageAt < 6) {
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(4, 8, 20, 0.8)';
    const w = ctx.measureText(world.message).width + 28;
    ctx.fillRect((VIEW_W - w) / 2, 76, w, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(world.message.slice(0, 90), VIEW_W / 2, 96);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 52px monospace';
  ctx.fillText('SURVEYOR OF THE DRIFT', VIEW_W / 2, 260);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px monospace';
  ctx.fillText('Chart the drift. Bring the minerals home before the clock runs out.', VIEW_W / 2, 305);
  ctx.font = '16px monospace';
  ctx.fillStyle = '#b9c8e4';
  ctx.fillText('W / ↑ thrust    A D / ← → steer    Space scan    E harvest', VIEW_W / 2, 360);
  ctx.fillText('Dock at Beacon Home to refuel and deliver cargo. 6 sites. 5 minutes.', VIEW_W / 2, 390);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('Press ENTER to launch', VIEW_W / 2, 460);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  const done = world.phase === PHASE.DONE;
  ctx.fillStyle = done ? '#8fe388' : '#ff7a6e';
  ctx.font = 'bold 44px monospace';
  ctx.fillText(done ? 'DRIFT FULLY CHARTED' : 'MISSION OVER', VIEW_W / 2, 280);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px monospace';
  ctx.fillText(world.endReason, VIEW_W / 2, 330);
  ctx.fillText(`Score ${world.score}   Discoveries ${world.discoveries}/${world.sites.length}   Delivered ${world.delivered} minerals`, VIEW_W / 2, 370);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('Press ENTER to fly again', VIEW_W / 2, 430);
  ctx.textAlign = 'left';
}

function render(ctx, world) {
  ctx.fillStyle = '#04061a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cam = camera(world);
  drawNebulae(ctx, world, cam);
  drawStars(ctx, world, cam);
  drawAsteroids(ctx, world, cam);
  for (const s of world.sites) drawPlanet(ctx, s, cam, world.time);
  drawHome(ctx, world, cam);
  drawShip(ctx, world, cam);
  if (world.phase !== PHASE.TITLE) drawHud(ctx, world);
  if (world.phase === PHASE.TITLE) drawTitle(ctx, world);
  if (world.phase === PHASE.OVER || world.phase === PHASE.DONE) drawEnd(ctx, world);
}
