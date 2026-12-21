// main.js: the entry point. It connects the modules and runs the game loop.
import { releaseChildren, updateChildren } from './children.js';
import { updateCoins } from './coins.js';
import { camera, renderer, scene } from './engine.js';
import { movePlayer, player, updateEnemies } from './entities.js';
import { getMoveVector, initInput } from './input.js';
import { state } from './state.js';
import { handleInteract, newGiver, updateMark } from './tasks.js';
import { updateTimer } from './timer.js';
import { toast, updateHud } from './ui.js';
import { $ } from './utils.js';
import { findNearby } from './world.js';

let nearby = null;                       // the building whose door the player is standing at
const actionButton = $('act');
actionButton.textContent = 'E';          // just the key letter; it floats above the player

initInput(() => handleInteract(nearby)); // E / Space
actionButton.onclick = () => handleInteract(nearby);

$('go').onclick = () => {
  $('start').hidden = true;
  state.paused = false;
  state.running = true;                  // the clock starts now
  newGiver();
  toast('Maghanap ng bahay na may “!” at kausapin ito.', 4000);
};

// Called when a dog or bully catches the player
function onBite(type) {
  state.stun = 0.8;
  const loss = Math.min(state.score, type === 'dog' ? 3 : 5);
  state.score -= loss;
  updateHud();
  const lost = releaseChildren();                       // a bite makes the kids run away
  toast((type === 'dog' ? `Kinagat ka ng aso! -₱${loss}` : `Kinuha ng bully ang barya mo! -₱${loss}`) + (lost ? ' Nakawala ang bata!' : ''));
}

// ---------- the game loop: runs about 60 times a second ----------
let last = performance.now(), time = 0;
function loop(now) {
  requestAnimationFrame(loop);                          // schedule the next frame first
  const dt = Math.min(0.05, (now - last) / 1000);       // seconds since last frame (capped)
  last = now; time += dt;

  updateTimer(dt);                                      // the clock keeps running during dialogs

  if (!state.paused) {
    state.stun = Math.max(0, state.stun - dt);
    movePlayer(dt, time, getMoveVector(), state.stun);
    updateEnemies(dt, time, state.stun > 0, onBite);
    updateCoins(dt, time);
    updateChildren(dt, time);
    nearby = findNearby(player.x, player.z);
    actionButton.hidden = !nearby;
  } else actionButton.hidden = true;

  updateMark(time);
  // Camera glides toward a spot behind and above the player
  camera.position.lerp(new THREE.Vector3(player.x, 15, player.z + 12), 0.12);
  camera.lookAt(camera.position.x, 0, camera.position.z - 12.5);

  // Float the "E" prompt above the player's head: project a 3D point to screen pixels
  if (!actionButton.hidden) {
    camera.updateMatrixWorld();
    const p = new THREE.Vector3(player.x, 2.7, player.z).project(camera);   // -1..1 on each axis
    actionButton.style.left = (p.x * 0.5 + 0.5) * innerWidth + 'px';        // convert to pixels
    actionButton.style.top = (-p.y * 0.5 + 0.5) * innerHeight + 'px';
  }
  renderer.render(scene, camera);
}
updateHud();
requestAnimationFrame(loop);
