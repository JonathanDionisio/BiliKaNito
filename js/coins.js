// coins.js: random pesos lying on the street. Walk over one to pick it up.
import { scene, makeSprite } from './engine.js';
import { coinTexture } from './sprites.js';
import { randomRoadPoint, isFree } from './world.js';
import { player } from './entities.js';
import { state } from './state.js';
import { toast, updateHud } from './ui.js';
import { endGame } from './timer.js';
import { COIN_TYPES, COIN_MAX, COIN_SPAWN_EVERY, COIN_LIFETIME, GOAL } from './config.js';
import { rand } from './utils.js';

const coins = [];              // every coin currently on the ground
const textures = new Map();    // one texture per coin type, made once and reused
let spawnTimer = 0.5;          // seconds until the next spawn

// Choose a coin type; bigger weight = more common
function weightedType() {
  let r = Math.random() * COIN_TYPES.reduce((sum, t) => sum + t.weight, 0);
  for (const t of COIN_TYPES) if ((r -= t.weight) < 0) return t;
  return COIN_TYPES[0];
}

function spawnCoin() {
  for (let tries = 0; tries < 30; tries++) {              // try a few spots until one is good
    const [x, z] = randomRoadPoint();
    const d = Math.hypot(x - player.x, z - player.z);
    if (d < 5 || d > 30 || !isFree(x, z)) continue;        // not too close, not too far, not inside a wall
    const type = weightedType();
    if (!textures.has(type.value)) textures.set(type.value, coinTexture(type));
    const w = type.bill ? 1.5 : 1, h = type.bill ? 0.95 : 1;
    coins.push({ x, z, type, w, age: 0, phase: rand(0, 6.28), sprite: makeSprite(textures.get(type.value), w, h) });
    return;
  }
}

function removeCoin(i) {
  scene.remove(coins[i].sprite);
  coins.splice(i, 1);
}

function collect(coin) {
  state.score += coin.type.value;
  updateHud();
  toast('+₱' + coin.type.value, 900);
  if (state.score >= GOAL && !state.over) endGame(true);   // coins can finish the goal too
}

// Called every frame while the game is not paused
export function updateCoins(dt, time) {
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnTimer = rand(...COIN_SPAWN_EVERY);
    if (coins.length < COIN_MAX) spawnCoin();
  }
  for (let i = coins.length - 1; i >= 0; i--) {            // loop backwards so removing is safe
    const c = coins[i];
    c.age += dt;
    if (Math.hypot(player.x - c.x, player.z - c.z) < 1) { collect(c); removeCoin(i); continue; }
    if (c.age > COIN_LIFETIME) { removeCoin(i); continue; }
    c.sprite.visible = !(c.age > COIN_LIFETIME - 5 && Math.floor(time * 8) % 2);   // blink before vanishing
    c.sprite.position.set(c.x, 0.7 + Math.sin(time * 4 + c.phase) * 0.12, c.z);    // gentle float
    c.sprite.scale.x = c.w * (0.35 + 0.65 * Math.abs(Math.cos(time * 3 + c.phase))); // fake spin: squash the width
  }
}
