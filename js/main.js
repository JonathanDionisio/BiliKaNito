// main.js: the entry point. It connects the modules and runs the game loop.
import { scene, camera, renderer } from './engine.js';
import { state } from './state.js';
import { player, movePlayer, updateEnemies } from './entities.js';
import { findNearby } from './world.js';
import { initInput, getMoveVector } from './input.js';
import { newGiver, handleInteract, updateMark } from './tasks.js';
import { updateTimer } from './timer.js';
import { toast, updateHud } from './ui.js';
import { $ } from './utils.js';

let nearby = null;                       // the building whose door the player is standing at
const actionButton = $('act');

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
  toast(type === 'dog' ? `Kinagat ka ng aso! -₱${loss}` : `Kinuha ng bully ang barya mo! -₱${loss}`);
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
    nearby = findNearby(player.x, player.z);
    actionButton.hidden = !nearby;
    if (nearby) actionButton.textContent = nearby.store ? 'Bumili 🛒 (E)' : 'Kausapin 💬 (E)';
  } else actionButton.hidden = true;

  updateMark(time);
  // Camera glides toward a spot behind and above the player
  camera.position.lerp(new THREE.Vector3(player.x, 15, player.z + 12), 0.12);
  camera.lookAt(camera.position.x, 0, camera.position.z - 12.5);
  renderer.render(scene, camera);
}
updateHud();
requestAnimationFrame(loop);
