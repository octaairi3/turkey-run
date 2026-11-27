// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot (jump when a hazard is close ahead,
// duck into a bush when the farmer is near), so every frame is what a real
// run looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_BUSH, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP_SECONDS = STEP;
const TITLE_STEPS = Math.floor(4 / STEP_SECONDS);
const PLAY_SECONDS = 24;
const ESCAPED_LIMIT_SECONDS = 900;

function hazardAhead(world) {
  const player = world.player;
  let nearest = null;
  for (const entity of world.entities) {
    if (!entity.active) continue;
    if (![KIND_FENCE, KIND_HAY, KIND_OVEN].includes(entity.kind)) continue;
    if (entity.x + entity.width < player.x) continue;
    if (nearest === null || entity.x < nearest.x) nearest = entity;
  }
  return nearest;
}

function bushAhead(world) {
  const player = world.player;
  for (const entity of world.entities) {
    if (!entity.active || entity.kind !== KIND_BUSH) continue;
    if (entity.x > player.x - 20 && entity.x < player.x + 130) return entity;
  }
  return null;
}

/** Jump for a close hazard, slow down for a falling knife, duck into a bush when the farmer is close. */
function autopilot(world) {
  const player = world.player;
  // A knife still high above the path: ease off so it lands ahead of the
  // turkey instead of on it.
  for (const entity of world.entities) {
    if (!entity.active || entity.kind !== KIND_KNIFE) continue;
    if (entity.y < GROUND_Y - 120 && entity.x > player.x + 30 && entity.x < player.x + 340) {
      return { move: -1, duck: false, jump: false };
    }
  }
  const hazard = hazardAhead(world);
  // The jump arc keeps the turkey above a hazard for the whole pass, so the
  // jump starts late — about 110 px ahead — and never early.
  if (hazard && hazard.x - (player.x + TURKEY.width) < 110 && player.grounded) {
    return { move: 0, duck: false, jump: true };
  }
  if (world.farmer.gap < 130 && bushAhead(world) && player.grounded) {
    return { move: 0, duck: true, jump: false };
  }
  return { move: 0, duck: false, jump: false };
}

/**
 * Set `world` to the named scene (title, play, caught or escaped) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'caught' && name !== 'escaped') {
    for (let index = 0; index < TITLE_STEPS; index += 1) world.step(STEP_SECONDS, 0, false, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'caught') {
    // A hurried turkey that never jumps: the farmer catches it.
    for (let index = 0; index < Math.floor(600 / STEP_SECONDS); index += 1) {
      if (world.step(STEP_SECONDS, 0, false, false) & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    return { screen: world.escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT, best: world.score };
  }
  const limit = name === 'escaped' ? ESCAPED_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < Math.floor(limit / STEP_SECONDS); index += 1) {
    const control = autopilot(world);
    const events = world.step(STEP_SECONDS, control.move, control.duck, control.jump);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  if (world.escaped) return { screen: SCREEN_ESCAPED, best: world.score };
  return { screen: world.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: world.score };
}

// Keep the ground line import used: the play scene starts the turkey on it.
export const SHOT_GROUND_Y = GROUND_Y;
