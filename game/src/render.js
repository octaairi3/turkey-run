// Everything the player sees, drawn on one canvas: the farm, the kitchen,
// the turkey, the farmer, the hazards and the HUD. No images — every sprite
// is vector art drawn here, in a coherent autumn palette.
import { GROUND_Y, TURKEY, VIEW } from './config.js';
import { FARMER_LUNGE, FARMER_SEARCH, KIND_BUSH, KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 7, 1, 0, 5, 1);
  ctx.bezierCurveTo(7, 1.5, 8, 3, 8, 4);
  ctx.bezierCurveTo(8, 3, 9, 1.5, 11, 1);
  ctx.bezierCurveTo(15, 0, 16, 7, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e63946' : '#5a4632';
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, x, y, size, bob) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + Math.sin(bob) * 3);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(-12, -8, 0, -14);
  ctx.quadraticCurveTo(12, -8, 0, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ellipse(ctx, 0, 2, 7, 10);
  ctx.fillStyle = '#f4a259';
  for (let row = -1; row <= 1; row += 1) {
    ctx.fillRect(-5, row * 6, 10, 1.5);
  }
  ctx.restore();
}

function drawPumpkin(ctx, x, y, size, bob) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + Math.sin(bob) * 3);
  ctx.fillStyle = '#e76f1a';
  ellipse(ctx, 0, 0, size * 0.42, size * 0.36);
  ctx.fillStyle = '#d45d0e';
  ctx.fillRect(-2, -size * 0.36, 4, size * 0.72);
  ctx.fillStyle = '#386641';
  ctx.fillRect(-2, -size * 0.48, 5, 8);
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-4, 2);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  ctx.moveTo(8, -2);
  ctx.lineTo(4, 2);
  ctx.lineTo(8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, x, y, size, bob) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + Math.sin(bob) * 3);
  ctx.rotate(0.5);
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.moveTo(0, -size / 2);
  ctx.quadraticCurveTo(size / 2, 0, 0, size / 2);
  ctx.quadraticCurveTo(-size / 2, 0, 0, -size / 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -size / 2);
  ctx.lineTo(0, size / 2);
  ctx.stroke();
  ctx.restore();
}

function drawTurkey(ctx, player, invulnerable, time) {
  const height = player.ducking ? TURKEY.duckHeight : TURKEY.height;
  const x = player.x;
  const y = player.y + (TURKEY.height - height);
  const blink = invulnerable && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = player.grounded ? Math.sin(player.runPhase) * 9 : 4;
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 24, y + height - 6);
  ctx.lineTo(x + 24 + legSwing, y + height + 8);
  ctx.moveTo(x + 40, y + height - 6);
  ctx.lineTo(x + 40 - legSwing, y + height + 8);
  ctx.stroke();
  // Fanned tail feathers.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x + 12, y + height * 0.55);
    ctx.rotate(i * 0.38);
    ctx.fillStyle = ['#8d5a2b', '#a9713f', '#6d4520', '#a9713f', '#8d5a2b'][i + 2];
    ellipse(ctx, -16, 0, 17, 7);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7b4b26';
  ellipse(ctx, x + 32, y + height * 0.55, 26, height * 0.42);
  ctx.fillStyle = '#96603a';
  ellipse(ctx, x + 32, y + height * 0.62, 18, height * 0.3);
  // Neck and head.
  ctx.fillStyle = '#8d5a2b';
  ctx.fillRect(x + 48, y - 6, 9, 22);
  ctx.fillStyle = '#c08552';
  ellipse(ctx, x + 54, y - 8, 11, 10);
  // Beak, wattle and eye.
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(x + 63, y - 10);
  ctx.lineTo(x + 74, y - 6);
  ctx.lineTo(x + 63, y - 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d62828';
  ellipse(ctx, x + 58, y + 2, 3, 5);
  ctx.fillStyle = '#1b1b1b';
  ellipse(ctx, x + 57, y - 11, 2, 2.5);
  ctx.restore();
}

function drawFarmer(ctx, world, time) {
  const gap = world.farmer.gap;
  const x = world.player.x - gap - 46;
  const y = GROUND_Y - 96;
  const stride = Math.sin(world.farmer.stride) * 10;
  const lunging = world.farmer.state === FARMER_LUNGE;
  ctx.save();
  // Legs.
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 62);
  ctx.lineTo(x + 20 + stride, y + 92);
  ctx.moveTo(x + 30, y + 62);
  ctx.lineTo(x + 30 - stride, y + 92);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#2b5d8a';
  ctx.fillRect(x + 12, y + 40, 28, 26);
  ctx.fillStyle = '#c44536';
  ctx.fillRect(x + 12, y + 22, 28, 20);
  ctx.fillStyle = '#2b5d8a';
  ctx.fillRect(x + 16, y + 22, 6, 20);
  ctx.fillRect(x + 30, y + 22, 6, 20);
  // Reaching arms.
  ctx.strokeStyle = '#c44536';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 30);
  ctx.lineTo(x + 52 + (lunging ? 12 : 0), y + 26 + (lunging ? 6 : 0));
  ctx.moveTo(x + 38, y + 38);
  ctx.lineTo(x + 52 + (lunging ? 12 : 0), y + 44 + (lunging ? 4 : 0));
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#f2c094';
  ellipse(ctx, x + 26, y + 12, 11, 12);
  ctx.fillStyle = '#e9c46a';
  ellipse(ctx, x + 26, y + 4, 18, 5);
  ctx.fillRect(x + 16, y - 8, 20, 10);
  ctx.fillStyle = '#1b1b1b';
  ellipse(ctx, x + 31, y + 10, 1.8, 2.2);
  // Angry brows when searching, wide eyes when lunging.
  ctx.strokeStyle = '#1b1b1b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 5);
  ctx.lineTo(x + 34, y + (world.farmer.state === FARMER_SEARCH ? 8 : 6));
  ctx.stroke();
  if (world.farmer.state === FARMER_SEARCH) {
    ctx.fillStyle = '#1b1b1b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('?', x + 40, y - 12);
  }
  if (world.farmer.state === 'stumble') {
    ctx.fillStyle = '#ffd97d';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('* *', x + 8, y - 12);
  }
  ctx.restore();
}

function drawHazard(ctx, entity, time) {
  const { x, y, width, height } = entity;
  if (entity.kind === KIND_FENCE) {
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(x, y + 6, 5, height - 6);
    ctx.fillRect(x + width - 5, y + 6, 5, height - 6);
    ctx.fillRect(x - 4, y + 12, width + 8, 7);
    ctx.fillRect(x - 4, y + 32, width + 8, 7);
  } else if (entity.kind === KIND_HAY) {
    ctx.fillStyle = '#e9c46a';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.strokeStyle = '#b0893a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 6, height / 2 - 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 10);
    ctx.lineTo(x + width - 8, y + height - 10);
    ctx.moveTo(x + width - 8, y + 10);
    ctx.lineTo(x + 8, y + height - 10);
    ctx.stroke();
  } else if (entity.kind === KIND_OVEN) {
    const flicker = 0.75 + Math.sin(time * 9 + entity.bob) * 0.25;
    ctx.fillStyle = `rgba(255, 110, 30, ${0.35 * flicker})`;
    ellipse(ctx, x + width / 2, y + height / 2, width * 0.75, height * 0.8);
    ctx.fillStyle = '#3d3d3d';
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 160, 40, ${flicker})`;
    roundRect(ctx, x + 10, y + 12, width - 20, height - 24, 5);
    ctx.fill();
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + height / 2);
    ctx.lineTo(x + width - 14, y + height / 2);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + width / 2, y - 8);
    ctx.textAlign = 'left';
  } else if (entity.kind === KIND_KNIFE) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(Math.sin(entity.bob) * 0.12);
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(-3, -height / 2, 6, 18);
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.moveTo(-8, -height / 2 + 16);
    ctx.lineTo(8, -height / 2 + 16);
    ctx.lineTo(0, height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.moveTo(-8, -height / 2 + 16);
    ctx.lineTo(8, -height / 2 + 16);
    ctx.lineTo(0, -height / 2 + 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (entity.kind === KIND_BUSH) {
    ctx.fillStyle = '#386641';
    ellipse(ctx, x + width / 2, y + height / 2 + 6, width / 2, height / 2);
    ctx.fillStyle = '#4c956c';
    ellipse(ctx, x + width * 0.3, y + height / 2, width / 4, height / 3);
    ellipse(ctx, x + width * 0.7, y + height / 2 - 4, width / 4, height / 3);
    ctx.fillStyle = '#e63946';
    ellipse(ctx, x + width * 0.32, y + height * 0.4, 4, 4);
    ellipse(ctx, x + width * 0.66, y + height * 0.55, 4, 4);
  }
}

function drawWorld(ctx, world, time) {
  const stage = world.stage();
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun.
  ctx.fillStyle = '#ffd97d';
  ellipse(ctx, 830, 70, 34, 34);
  ctx.fillStyle = 'rgba(255, 217, 125, 0.35)';
  ellipse(ctx, 830, 70, 48, 48);
  // Clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const cloud of world.clouds) {
    ellipse(ctx, cloud.x, cloud.y, cloud.size, cloud.size * 0.42);
    ellipse(ctx, cloud.x + cloud.size * 0.6, cloud.y + 6, cloud.size * 0.7, cloud.size * 0.36);
  }
  // Rolling hills and a barn silhouette on the horizon.
  ctx.fillStyle = stage.grass;
  for (const hill of world.hills) {
    ctx.beginPath();
    ctx.ellipse(hill.x, GROUND_Y, hill.size, 46, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(700, GROUND_Y - 74, 110, 74);
  ctx.beginPath();
  ctx.moveTo(690, GROUND_Y - 74);
  ctx.lineTo(755, GROUND_Y - 108);
  ctx.lineTo(820, GROUND_Y - 74);
  ctx.closePath();
  ctx.fillStyle = '#5c1212';
  ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(742, GROUND_Y - 44, 26, 44);
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let x = 0; x < VIEW.width; x += 46) {
    ctx.fillRect(x, GROUND_Y + 26, 24, 4);
  }
  // Kitchen stage: a tiled floor line and a distant stove glow.
  if (stage.name === 'Kitchen') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let x = 0; x < VIEW.width; x += 60) ctx.fillRect(x, GROUND_Y + 8, 2, VIEW.height - GROUND_Y - 8);
    ctx.fillStyle = 'rgba(255, 120, 40, 0.25)';
    ctx.fillRect(60, GROUND_Y - 120, 90, 120);
  }
  // Telegraph where each falling knife will land, so the player can slow
  // down and let it drop ahead instead of on the turkey.
  for (const entity of world.entities) {
    if (!entity.active || entity.kind !== KIND_KNIFE || entity.y > GROUND_Y - 160) continue;
    const fallSeconds = Math.max(0, (GROUND_Y + 40 - entity.y) / entity.fallSpeed);
    const landingX = entity.x - world.speed() * fallSeconds;
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(landingX + entity.width / 2, GROUND_Y + 12, 22, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', landingX + entity.width / 2, GROUND_Y - 6);
    ctx.textAlign = 'left';
  }
  // Entities, back to front.
  for (const entity of world.entities) {
    if (entity.kind === KIND_CORN) drawCorn(ctx, entity.x, entity.y, entity.width, entity.bob);
    else if (entity.kind === KIND_PUMPKIN) drawPumpkin(ctx, entity.x, entity.y, entity.width, entity.bob);
    else if (entity.kind === KIND_FEATHER) drawFeather(ctx, entity.x, entity.y, entity.width, entity.bob);
    else drawHazard(ctx, entity, time);
  }
  drawFarmer(ctx, world, time);
  drawTurkey(ctx, world.player, world.player.invulnerableSeconds > 0, time);
}

function drawHud(ctx, world) {
  const stage = world.stage();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 12, 10, 300, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 24, 34);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Distance ${Math.floor(world.distanceM)} m / ${1500} m`, 24, 58);
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 324, 10, 260, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd97d';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(stage.name, 338, 34);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('Lives', 338, 58);
  for (let i = 0; i < TURKEY.maxLives; i += 1) drawHeart(ctx, 388 + i * 26, 46, 20, i < world.lives);
  // Farmer proximity: the closer he is, the redder the bar.
  const closeness = 1 - Math.min(1, Math.max(0, world.farmer.gap / 330));
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 596, 10, 180, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(world.farmer.state === FARMER_SEARCH ? 'Farmer searching…' : world.farmer.state === 'stumble' ? 'Farmer stumbled!' : 'FARMER', 608, 32);
  ctx.fillStyle = '#5a4632';
  roundRect(ctx, 608, 40, 156, 14, 7);
  ctx.fill();
  ctx.fillStyle = closeness > 0.75 ? '#e63946' : closeness > 0.45 ? '#f4a259' : '#7fb069';
  roundRect(ctx, 608, 40, Math.max(8, 156 * closeness), 14, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 788, 10, 160, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText('M mute', 800, 34);
  ctx.fillText('R restart', 800, 54);
  if (world.farmer.state === FARMER_LUNGE) {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS RIGHT BEHIND YOU — RUN!', VIEW.width / 2, 110);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffd97d';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Escape the Farm', VIEW.width / 2, 196);
  ctx.font = '20px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is hungry.', VIEW.width / 2, 240);
  ctx.fillText('Dodge the fences, hay bales, ovens and carving knives.', VIEW.width / 2, 272);
  ctx.fillText('Duck into a bush to lose him. Reach the woods, 1500 m away.', VIEW.width / 2, 304);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd97d';
  ctx.fillText('SPACE / ↑ jump      ↓ duck & hide      ← → pace', VIEW.width / 2, 356);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press SPACE or click to run!', VIEW.width / 2, 408);
  if (best > 0) {
    ctx.font = '18px sans-serif';
    ctx.fillText(`Best score: ${Math.floor(best)}`, VIEW.width / 2, 446);
  }
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, escaped) {
  ctx.fillStyle = escaped ? 'rgba(24, 60, 24, 0.6)' : 'rgba(60, 12, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#b7e4c7' : '#ffb3a7';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 170);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText(
    escaped
      ? 'The turkey made it to the woods — no Thanksgiving dinner today.'
      : 'The farmer got his Thanksgiving dinner after all.',
    VIEW.width / 2, 220,
  );
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Score ${Math.floor(world.score)}   •   Distance ${Math.floor(world.distanceM)} m`, VIEW.width / 2, 280);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 340);
  ctx.textAlign = 'left';
}

export function render(ctx, world, screen, best, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, world, time);
  if (screen === SCREEN_PLAY) drawHud(ctx, world);
  else if (screen === SCREEN_TITLE) drawTitle(ctx, best);
  else if (screen === SCREEN_CAUGHT) drawEnd(ctx, world, false);
  else if (screen === SCREEN_ESCAPED) drawEnd(ctx, world, true);
}
