// The escape itself: the turkey, the farmer, the hazards and the pickups.
// The world scrolls left past a turkey that mostly holds its ground; distance
// is what the run is measured in, and the farmer's gap is what ends it.
import { FARMER, GOAL_DISTANCE_M, GROUND_Y, METERS_PER_PIXEL, PICKUP_POINTS, SPAWN, STAGES, TURKEY, TURKEY_X, VIEW } from './config.js';
import { makeRandom, pick } from './random.js';

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_BUSH = 'bush';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_FEATHER = 'feather';

export const EVENT_NONE = 0;
export const EVENT_HURT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_GOLDEN = 4;
export const EVENT_HIDE = 8;
export const EVENT_ALARM = 16;
export const EVENT_OVER = 32;
export const EVENT_ESCAPED = 64;

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_LUNGE = 'lunge';
export const FARMER_STUMBLE = 'stumble';

const HAZARD_WIDTHS = { [KIND_FENCE]: 26, [KIND_HAY]: 70, [KIND_OVEN]: 96 };
const HAZARD_HEIGHTS = { [KIND_FENCE]: 62, [KIND_HAY]: 54, [KIND_OVEN]: 58 };

function stageFor(distanceM) {
  for (const stage of STAGES) {
    if (distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export class World {
  constructor(seed = 20261127) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.random = makeRandom(this.seed);
    this.distanceM = 0;
    this.score = 0;
    this.lives = TURKEY.maxLives;
    this.player = {
      x: 220,
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      grounded: true,
      ducking: false,
      invulnerableSeconds: 0,
      runPhase: 0,
    };
    this.farmer = { gap: FARMER.startGap, state: FARMER_CHASE, searchSeconds: 0, lungeSeconds: 0, stumbleSeconds: 0, stride: 0 };
    this.entities = [];
    this.nextHazardM = 40;
    this.nextKnifeM = 90;
    this.nextPickupM = 25;
    this.time = 0;
    this.over = false;
    this.escaped = false;
    this.alarmRaised = false;
    this.clouds = Array.from({ length: 6 }, (_, i) => ({ x: this.random() * VIEW.width, y: 30 + this.random() * 90, speed: 6 + i * 2, size: 34 + this.random() * 40 }));
    this.hills = Array.from({ length: 4 }, (_, i) => ({ x: i * 300, size: 120 + this.random() * 90 }));
  }

  stage() {
    return stageFor(this.distanceM);
  }

  speed() {
    return this.stage().speed;
  }

  spawnAhead(kind, x) {
    const width = HAZARD_WIDTHS[kind] ?? 60;
    const height = HAZARD_HEIGHTS[kind] ?? 50;
    this.entities.push({ kind, x, y: GROUND_Y - height, width, height, active: true, bob: this.random() * Math.PI * 2 });
  }

  spawnKnife() {
    // Knives are thrown to land just ahead of the turkey, so the player must
    // slow down and let one land, or time a pass — they are telegraphed by
    // the red landing marker the renderer draws.
    this.entities.push({
      kind: KIND_KNIFE,
      x: TURKEY_X + 300 + this.random() * 80,
      y: -90,
      width: 22,
      height: 92,
      active: true,
      fallSpeed: 720 + this.random() * 160,
      sway: this.random() * Math.PI * 2,
    });
  }

  spawnPickup(kind, x, y) {
    const sizes = { [KIND_CORN]: 30, [KIND_PUMPKIN]: 40, [KIND_FEATHER]: 30 };
    this.entities.push({ kind, x, y, width: sizes[kind], height: sizes[kind], active: true, bob: this.random() * Math.PI * 2 });
  }

  spawnBush() {
    this.entities.push({ kind: KIND_BUSH, x: VIEW.width + 60, y: GROUND_Y - 46, width: 84, height: 46, active: true, bob: 0 });
  }

  // One fixed step. `move` is -1/0/1 (slow down, hold pace, hurry), `duck`
  // hides the turkey, `jump` is a jump request. Returns an event bitmask.
  step(dt, move, duck, jump) {
    if (this.over || this.escaped) return EVENT_NONE;
    this.time += dt;
    const stage = this.stage();
    const speed = stage.speed * (move < 0 ? 0.62 : move > 0 ? 1.18 : 1);
    this.distanceM += (speed * dt) * METERS_PER_PIXEL;
    this.score += speed * dt * METERS_PER_PIXEL;
    const player = this.player;
    let events = EVENT_NONE;

    if (jump && player.grounded && !player.ducking) {
      player.vy = TURKEY.jumpVelocity;
      player.grounded = false;
    }
    player.ducking = duck && player.grounded;
    if (!player.grounded) {
      player.vy += TURKEY.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= GROUND_Y - TURKEY.height) {
        player.y = GROUND_Y - TURKEY.height;
        player.vy = 0;
        player.grounded = true;
      }
    }
    player.runPhase += dt * (player.grounded ? speed / 26 : 4);
    if (player.invulnerableSeconds > 0) player.invulnerableSeconds -= dt;

    // The farmer: he chases, he searches when the turkey vanishes into a
    // bush, and he lunges when he is close enough to grab — but a lunge
    // overreaches, and he stumbles and falls back.
    const farmer = this.farmer;
    if (farmer.state === FARMER_SEARCH) {
      farmer.searchSeconds -= dt;
      farmer.gap += 55 * dt;
      if (farmer.searchSeconds <= 0) farmer.state = FARMER_CHASE;
    } else if (farmer.state === FARMER_STUMBLE) {
      farmer.stumbleSeconds -= dt;
      farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.stumbleGainPerSecond * dt);
      if (farmer.stumbleSeconds <= 0) farmer.state = FARMER_CHASE;
    } else if (farmer.state === FARMER_LUNGE) {
      farmer.lungeSeconds -= dt;
      farmer.gap -= FARMER.lungePerSecond * dt;
      if (farmer.lungeSeconds <= 0) {
        farmer.state = FARMER_STUMBLE;
        farmer.stumbleSeconds = FARMER.stumbleSeconds;
      }
    } else if (farmer.gap <= FARMER.cornerDistance) {
      farmer.state = FARMER_LUNGE;
      farmer.lungeSeconds = FARMER.lungeSeconds;
      if (!this.alarmRaised) {
        this.alarmRaised = true;
        events |= EVENT_ALARM;
      }
    } else {
      farmer.state = FARMER_CHASE;
      this.alarmRaised = false;
      farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.cleanGainPerSecond * dt);
    }
    farmer.stride += dt * (farmer.state === FARMER_LUNGE ? 14 : 9);
    if (farmer.gap <= FARMER.catchGap) {
      this.over = true;
      return events | EVENT_OVER;
    }

    // Spawn hazards, knives, bushes and pickups ahead of the run.
    while (this.distanceM >= this.nextHazardM) {
      this.nextHazardM += stage.hazardEveryM * (0.7 + this.random() * 0.6);
      const kind = pick(this.random, [KIND_FENCE, KIND_HAY, KIND_OVEN, KIND_FENCE, KIND_HAY]);
      this.spawnAhead(kind, VIEW.width + 60 + this.random() * 120);
    }
    while (this.distanceM >= this.nextKnifeM) {
      this.nextKnifeM += stage.knifeEveryM * (0.8 + this.random() * 0.5);
      this.spawnKnife();
    }
    while (this.distanceM >= this.nextPickupM) {
      this.nextPickupM += 30 + this.random() * 45;
      const roll = this.random();
      const kind = roll < 0.62 ? KIND_CORN : roll < 0.9 ? KIND_PUMPKIN : KIND_FEATHER;
      const high = this.random() < 0.35;
      this.spawnPickup(kind, VIEW.width + 80 + this.random() * 140, high ? GROUND_Y - 150 : GROUND_Y - 46);
    }
    if (this.random() < dt * 0.22) this.spawnBush();

    // Move everything with the scroll; knives fall as they cross.
    const playerHeight = player.ducking ? TURKEY.duckHeight : TURKEY.height;
    const playerBox = { x: player.x + 8, y: player.y + (TURKEY.height - playerHeight), width: TURKEY.width - 16, height: playerHeight };
    for (const entity of this.entities) {
      if (!entity.active) continue;
      entity.x -= speed * dt;
      entity.bob += dt * 3;
      if (entity.kind === KIND_KNIFE) {
        entity.y += entity.fallSpeed * dt;
        entity.x += Math.sin(entity.bob) * 22 * dt;
        if (entity.y > GROUND_Y + 40) entity.active = false;
      }
      if (entity.x + entity.width < -40) {
        entity.active = false;
        continue;
      }
      const overlap =
        entity.x < playerBox.x + playerBox.width &&
        entity.x + entity.width > playerBox.x &&
        entity.y < playerBox.y + playerBox.height &&
        entity.y + entity.height > playerBox.y;
      if (!overlap) continue;
      if (entity.kind === KIND_CORN || entity.kind === KIND_PUMPKIN || entity.kind === KIND_FEATHER) {
        entity.active = false;
        this.score += PICKUP_POINTS[entity.kind];
        events |= entity.kind === KIND_FEATHER ? EVENT_GOLDEN : EVENT_PICKUP;
        continue;
      }
      if (entity.kind === KIND_BUSH) {
        if (player.ducking && farmer.state !== FARMER_SEARCH) {
          farmer.state = FARMER_SEARCH;
          farmer.searchSeconds = FARMER.searchSeconds;
          events |= EVENT_HIDE;
        }
        continue;
      }
      if (player.invulnerableSeconds <= 0) {
        entity.active = false;
        this.lives -= 1;
        player.invulnerableSeconds = 1.4;
        farmer.gap = Math.max(30, farmer.gap - FARMER.hurtGapLoss);
        events |= EVENT_HURT;
        if (this.lives <= 0) {
          this.over = true;
          return events | EVENT_OVER;
        }
      }
    }
    this.entities = this.entities.filter((entity) => entity.active);

    for (const cloud of this.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -90) {
        cloud.x = VIEW.width + 40;
        cloud.y = 30 + this.random() * 90;
      }
    }
    for (const hill of this.hills) {
      hill.x -= speed * 0.25 * dt;
      if (hill.x < -260) hill.x = VIEW.width + 40;
    }

    if (this.distanceM >= GOAL_DISTANCE_M) {
      this.escaped = true;
      return events | EVENT_ESCAPED;
    }
    return events;
  }
}
