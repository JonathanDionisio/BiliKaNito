// world.js: the 3D neighborhood: ground, buildings, barricades, and collision.
import { scene, mat, addPlane, makeSprite } from './engine.js';
import { signTexture, personTexture } from './sprites.js';
import { STORES, HOUSE_NAMES, HOUSE_COLORS, BARRICADE_SPOTS } from './config.js';
import { pick, rand, clamp } from './utils.js';

export const colliders = [];  // invisible rectangles {x0,x1,z0,z1} that block walking
export const buildings = [];  // data about each building: {name, store, x, doorZ}

const ground = addPlane(220, 220, 0x5b5b63, 0, 0, 0);   // the road (gray)
ground.rotation.x = -Math.PI / 2;                        // planes start vertical, so lay it flat

let houseIndex = 0;

function buildBuilding(p, n) {
  const isStore = n < STORES.length;                // the first 5 shuffled slots become stores
  const def = isStore ? STORES[n] : null;
  const width = 6.8, depth = 12, height = isStore ? 4.6 : 3.6 + Math.random() * 0.6;
  const name = isStore ? def.name : HOUSE_NAMES[houseIndex++];
  const color = isStore ? def.color : pick(HOUSE_COLORS);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat(color));
  body.position.set(p.x, height / 2, p.z);
  scene.add(body);

  // Roof: a 4-sided cone is a pyramid; scale it to cover the box
  const roofGeo = new THREE.ConeGeometry(1, 1.8, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, mat(isStore ? 0x7a3b2e : 0xb5523b));
  roof.scale.set((width / 2 + 0.3) / 0.707, 1, (depth / 2 + 0.3) / 0.707);
  roof.position.set(p.x, height + 0.9, p.z);
  scene.add(roof);

  // Door and windows on the front (+z) side, which the camera sees
  const frontZ = p.z + 6.03;
  addPlane(1.5, 2.3, 0x5a3825, p.x, 1.15, frontZ);
  addPlane(1.1, 1.1, 0xbfe6ff, p.x - 2.3, 2.3, frontZ);
  addPlane(1.1, 1.1, 0xbfe6ff, p.x + 2.3, 2.3, frontZ);
  if (isStore) {
    const awning = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.25, 1.6), mat(0xd62828));
    awning.position.set(p.x, 2.5, p.z + 6.8);
    scene.add(awning);
  }

  // 2D sign and a 2D person standing by the door
  const signColor = '#' + (isStore ? def.color : 0x888888).toString(16).padStart(6, '0');
  makeSprite(signTexture(name, signColor), 6.2, 1.03).position.set(p.x, 3.2, frontZ + 0.1);
  const shirt = pick(['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#9d4edd', '#ffb703']);
  const skin = pick(['#c68b59', '#d9a066', '#a8693a']);
  makeSprite(personTexture(shirt, pick(['#222', '#3b2a1a', '#555']), { pants: '#444', skin }), 1.5, 2.25)
    .position.set(p.x + 1.9, 1.12, p.z + 7.5);

  colliders.push({ x0: p.x - width / 2, x1: p.x + width / 2, z0: p.z - depth / 2, z1: p.z + depth / 2 });
  return { name, store: def, x: p.x, doorZ: p.z + 7.2 };  // doorZ = where the player stands to interact
}

// 3x3 city blocks, each with two buildings side by side, in random order
const slots = [];
for (let i = -1; i < 2; i++) {
  for (let j = -1; j < 2; j++) {
    addPlane(15, 15, 0xcfc8b6, i * 20, 0.05, j * 20).rotation.x = -Math.PI / 2;  // sidewalk
    for (const side of [-1, 1]) slots.push({ x: i * 20 + side * 3.5, z: j * 20 });
  }
}
slots.sort(() => Math.random() - 0.5);
slots.forEach((p, n) => buildings.push(buildBuilding(p, n)));

export const stores = buildings.filter(b => b.store);
export const houses = buildings.filter(b => !b.store);

// ---------- barricades (blocked streets) ----------
let barricades = [];
export function clearBarricades() {
  barricades.forEach(o => { scene.remove(o.mesh); colliders.splice(colliders.indexOf(o.box), 1); });
  barricades = [];
}
export function setBarricades(count) {
  clearBarricades();
  BARRICADE_SPOTS.slice().sort(() => Math.random() - 0.5).slice(0, count).forEach(([x, z]) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 0.5), mat(0xff7b00)));
    [-2, 0, 2].forEach(dx => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.12, 0.52), mat(0xffffff));
      stripe.position.x = dx;
      group.add(stripe);
    });
    group.position.set(x, 0.8, z);
    scene.add(group);
    const box = { x0: x - 2.9, x1: x + 2.9, z0: z - 0.5, z1: z + 0.5 };
    colliders.push(box);                 // being in `colliders` is what makes it solid
    barricades.push({ mesh: group, box });
  });
}

// ---------- collision ----------
// Treat `obj` as a circle (radius r) and push it out of any rectangle it overlaps.
export function collide(obj, r) {
  for (const b of colliders) {
    const cx = clamp(obj.x, b.x0, b.x1), cz = clamp(obj.z, b.z0, b.z1); // closest point on the rectangle
    const dx = obj.x - cx, dz = obj.z - cz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d > 1e-4) { obj.x += dx / d * (r - d); obj.z += dz / d * (r - d); }
      else obj.z = b.z1 + r;
    }
  }
  obj.x = clamp(obj.x, -32, 32);         // world boundary
  obj.z = clamp(obj.z, -32, 32);
}

// Which building door is close enough to interact with?
export function findNearby(x, z, range = 3.3) {
  let best = null, bestDist = range;
  for (const b of buildings) {
    const d = Math.hypot(x - b.x, z - b.doorZ);
    if (d < bestDist) { bestDist = d; best = b; }
  }
  return best;
}

// A random point on a street (streets are at x or z = -10 and 10)
export function randomRoadPoint() {
  return Math.random() < 0.5
    ? [pick([-10, 10]) + rand(-2, 2), rand(-30, 30)]
    : [rand(-30, 30), pick([-10, 10]) + rand(-2, 2)];
}

// Is (x, z) clear of every building and barricade, with a safety margin?
export function isFree(x, z, margin = 0.8) {
  return colliders.every(b => x < b.x0 - margin || x > b.x1 + margin || z < b.z0 - margin || z > b.z1 + margin);
}
