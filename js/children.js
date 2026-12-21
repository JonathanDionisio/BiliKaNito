// children.js: the child (or children) you are sent to fetch.
// Each child is a tiny state machine with two modes:
//   'free'      -> wanders, and runs away when you get close; touch it to catch it
//   'following' -> walks behind you; a bite from a dog/bully sets it back to 'free'
import { makeSprite, scene } from './engine.js';
import { player } from './entities.js';
import { personTexture } from './sprites.js';
import { state } from './state.js';
import { toast, updateHud } from './ui.js';
import { pick, rand } from './utils.js';
import { collide, isFree, randomRoadPoint } from './world.js';

const kids = [];

export function spawnChildren(names) {
  names.forEach(name => {
    let p;
    for (let i = 0; i < 30; i++) {                      // find a free street spot, far from the player
      p = randomRoadPoint();
      const d = Math.hypot(p[0] - player.x, p[1] - player.z);
      if (d > 14 && d < 30 && isFree(p[0], p[1])) break;
    }
    const shirt = pick(['#ffb703', '#8ecae6', '#ff70a6', '#90be6d']);
    kids.push({
      name, x: p[0], z: p[1], mode: 'free', dir: 1,
      angle: rand(0, 6.28), timer: 0,      // wandering direction + time until it changes
      immune: 0,                           // seconds after escaping when it can't be caught yet
      turn: 0, turnT: 0,                   // sidestep when blocked while running away
      sprite: makeSprite(personTexture(shirt, '#1b1b1b', { pants: '#556' }), 1.15, 1.72),   // smaller than adults
    });
  });
}

export function clearChildren() {
  kids.forEach(k => scene.remove(k.sprite));
  kids.length = 0;
  state.following = [];
}

// Are all the children with the player right now? (needed to finish the chore)
export const allFollowing = () => kids.length > 0 && kids.every(k => k.mode === 'following');

function syncFollowing() {
  state.following = kids.filter(k => k.mode === 'following').map(k => k.name);
  updateHud();
}

// Called when a dog or bully bites the player. Returns true if a child got away.
export function releaseChildren() {
  const lost = kids.filter(k => k.mode === 'following');
  lost.forEach(k => { k.mode = 'free'; k.immune = 2; k.angle = rand(0, 6.28); });
  syncFollowing();
  return lost.length > 0;
}

export function updateChildren(dt, time) {
  let order = 0;                                        // 1st follower walks closest, 2nd behind it
  for (const k of kids) {
    const dx = player.x - k.x, dz = player.z - k.z, d = Math.hypot(dx, dz);
    k.immune = Math.max(0, k.immune - dt);
    let moving = true;

    if (k.mode === 'following') {
      const tx = player.x - player.dir * 1.4 * (++order), tz = player.z + 0.4;   // a spot behind the player
      k.x += (tx - k.x) * Math.min(1, dt * 6);          // glide toward that spot
      k.z += (tz - k.z) * Math.min(1, dt * 6);
      collide(k, 0.5);
      moving = Math.hypot(tx - k.x, tz - k.z) > 0.15;
      k.dir = player.dir;
    } else {
      let vx, vz, speed;
      if (d < 9) {                                      // run away from the player
        vx = -dx / d; vz = -dz / d; speed = 4.8;        // slower than the player (6), so you can catch up
        if (k.turnT > 0) {                              // blocked recently: rotate the escape direction
          k.turnT -= dt;
          const c = Math.cos(k.turn), s = Math.sin(k.turn);
          [vx, vz] = [vx * c - vz * s, vx * s + vz * c];
        }
      } else {                                          // wander slowly
        k.timer -= dt;
        if (k.timer <= 0) { k.timer = rand(1.5, 3.5); k.angle = rand(0, 6.28); }
        vx = Math.cos(k.angle); vz = Math.sin(k.angle); speed = 1.4;
      }
      const px = k.x, pz = k.z;
      k.x += vx * speed * dt; k.z += vz * speed * dt;
      collide(k, 0.5);
      if (Math.hypot(k.x - px, k.z - pz) < speed * dt * 0.2) { k.turn = (Math.random() < 0.5 ? 1 : -1) * 1.3; k.turnT = 0.8; k.angle += 2; }  // stuck on a wall
      if (Math.abs(vx) > 0.1) k.dir = vx > 0 ? 1 : -1;
      if (d < 1.1 && k.immune <= 0) {                   // caught!
        k.mode = 'following';
        syncFollowing();
        toast(`Nahuli mo si ${k.name}! Iuwi mo na siya.`);
      }
    }
    k.sprite.position.set(k.x, 0.86 + (moving ? Math.abs(Math.sin(time * 13)) * 0.12 : 0), k.z);
    k.sprite.scale.x = 1.15 * k.dir;
  }
}
