// Turkey Run: Escape the Farm — tuning and stage table.
// A side-view escape runner: the turkey flees the farmer across the farmyard,
// through the barn and into the kitchen, and must reach the woods.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470;
export const TURKEY_X = 220;
export const STEP = 1 / 60;
export const GOAL_DISTANCE_M = 1500;
export const METERS_PER_PIXEL = 0.045;

// The turkey's body and movement. The jump is floaty on purpose: the arc
// keeps the turkey above a hazard for the whole time it passes underneath.
export const TURKEY = {
  width: 64,
  height: 52,
  duckHeight: 30,
  runSpeed: 300,
  jumpVelocity: -640,
  gravity: 1400,
  maxLives: 3,
};

// The farmer chases from behind. `gap` is the pixel distance between the
// farmer's hands and the turkey's tail; it grows while the turkey runs clean
// and shrinks on every mistake. At zero the turkey is caught. A lunge lasts
// only a moment: the farmer overreaches, stumbles, and falls back.
export const FARMER = {
  startGap: 260,
  maxGap: 330,
  catchGap: 0,
  cleanGainPerSecond: 10,
  cornerDistance: 70,
  lungePerSecond: 30,
  lungeSeconds: 1.6,
  stumbleSeconds: 1.2,
  stumbleGainPerSecond: 80,
  searchSeconds: 2.2,
  hurtGapLoss: 70,
};

// How far ahead the world spawns and how dense it gets.
export const SPAWN = {
  aheadPixels: 1100,
  minGapPixels: 150,
  maxGapPixels: 330,
};

// One stage per stretch of the escape. Speed and hazard density rise as the
// turkey gets closer to the kitchen — and to freedom.
export const STAGES = [
  {
    name: 'Farmyard',
    fromM: 0,
    toM: 500,
    speed: 300,
    skyTop: '#f7b267',
    skyBottom: '#f4845f',
    ground: '#8a5a2b',
    grass: '#7fb069',
    hazardEveryM: 55,
    knifeEveryM: 120,
  },
  {
    name: 'Barn',
    fromM: 500,
    toM: 1000,
    speed: 340,
    skyTop: '#e07a5f',
    skyBottom: '#6d597a',
    ground: '#6b4423',
    grass: '#5d7d4f',
    hazardEveryM: 46,
    knifeEveryM: 95,
  },
  {
    name: 'Kitchen',
    fromM: 1000,
    toM: 1500,
    speed: 385,
    skyTop: '#355070',
    skyBottom: '#b56576',
    ground: '#4a3226',
    grass: '#4c6a4a',
    hazardEveryM: 38,
    knifeEveryM: 75,
  },
];

// Points for what the turkey grabs on the way out.
export const PICKUP_POINTS = { corn: 10, pumpkin: 25, feather: 50 };
