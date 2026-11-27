// Turkey Run: Escape the Farm — entry point. Runs the fixed-step loop,
// owns the title / play / caught / escaped screens, wires input and sound,
// and stages deterministic screenshot scenes behind ?shot=.
import { STEP, VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { World, EVENT_ALARM, EVENT_ESCAPED, EVENT_GOLDEN, EVENT_HIDE, EVENT_HURT, EVENT_OVER, EVENT_PICKUP } from './world.js';
import { render, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = new Input(canvas);
const sounds = new SoundBank();
const world = new World(20261127);

let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('turkey-run-best') ?? 0) || 0;
} catch {
  best = 0;
}

function saveBest() {
  if (world.score > best) {
    best = world.score;
    try {
      window.localStorage.setItem('turkey-run-best', String(best));
    } catch {
      // Private mode: the score still shows for this session.
    }
  }
}

function announce(text) {
  if (status) status.textContent = text;
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  sounds.ensure();
  announce(`Running! Score ${world.score}, distance 0 metres, 3 lives. The farmer is behind you.`);
}

function endRun(escaped) {
  saveBest();
  screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  if (escaped) sounds.escaped();
  else sounds.caught();
  announce(
    escaped
      ? `Escaped! Score ${world.score}, distance ${Math.floor(world.distanceM)} metres.`
      : `Caught! Score ${world.score}, distance ${Math.floor(world.distanceM)} metres. Press R to run again.`,
  );
}

function handleEvents(events) {
  if (events & EVENT_PICKUP) sounds.pickup();
  if (events & EVENT_GOLDEN) sounds.golden();
  if (events & EVENT_HIDE) sounds.hide();
  if (events & EVENT_HURT) {
    sounds.hurt();
    announce(`Ouch! ${world.lives} ${world.lives === 1 ? 'life' : 'lives'} left, the farmer is closing in.`);
  }
  if (events & EVENT_ALARM) sounds.alarm();
  if (events & EVENT_ESCAPED) endRun(true);
  else if (events & EVENT_OVER) endRun(false);
}

// A screenshot scene renders one deterministic frame and stops.
if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = Math.max(best, staged.best);
  render(ctx, world, screen, best, 12);
  announce(`Screenshot scene: ${shotName}.`);
} else {
  let accumulator = 0;
  let last = performance.now();
  let lastAlarmAt = 0;

  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += elapsed;

    if (screen === SCREEN_TITLE) {
      if (input.jumpPressed || input.anyPressed || input.clicks.length > 0) startRun();
      // The title idles over a slow farmyard scroll; restart the scroll
      // quietly if the idling turkey ever gets caught.
      while (accumulator >= STEP) {
        if (world.over || world.escaped) world.reset();
        world.step(STEP, 0, false, false);
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_PLAY) {
      if (input.mutePressed) {
        const muted = sounds.toggleMute();
        announce(muted ? 'Sound muted.' : 'Sound on.');
      }
      if (input.restartPressed) {
        startRun();
      } else {
        const wantJump = input.jumpPressed && world.player.grounded && !world.player.ducking;
        if (wantJump) {
          sounds.ensure();
          sounds.gobble();
          sounds.jump();
        }
        while (accumulator >= STEP) {
          const events = world.step(
            STEP,
            input.slowHeld ? -1 : input.fastHeld ? 1 : 0,
            input.duckHeld,
            input.jumpPressed,
          );
          if (world.farmer.state === 'lunge' && now - lastAlarmAt > 900) {
            lastAlarmAt = now;
            sounds.alarm();
          }
          handleEvents(events);
          accumulator -= STEP;
          if (screen !== SCREEN_PLAY) break;
        }
      }
    } else if (input.restartPressed || input.jumpPressed || input.clicks.length > 0) {
      startRun();
    }

    render(ctx, world, screen, best, now / 1000);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
