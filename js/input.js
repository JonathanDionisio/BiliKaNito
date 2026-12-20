// input.js: turns keyboard and touch into one simple movement vector. It never moves the player itself.
import { $ } from './utils.js';

const keys = {};
const joy = { x: 0, y: 0 };

export function initInput(onInteract) {
  addEventListener('keydown', e => {
    keys[e.code] = true;
    if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) { e.preventDefault(); onInteract(); }
  });
  addEventListener('keyup', e => keys[e.code] = false);

  // On-screen joystick (for phones)
  const stick = $('stick'), knob = $('knob');
  let pointerId = null;
  function moveKnob(e) {
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - r.left - 55, dy = e.clientY - r.top - 55;
    const d = Math.hypot(dx, dy), m = Math.min(d, 45);
    if (d > 0) { dx = dx / d * m; dy = dy / d * m; }
    joy.x = dx / 45; joy.y = dy / 45;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  stick.onpointerdown = e => { pointerId = e.pointerId; stick.setPointerCapture(pointerId); moveKnob(e); };
  stick.onpointermove = e => { if (e.pointerId === pointerId) moveKnob(e); };
  stick.onpointerup = stick.onpointercancel = () => { pointerId = null; joy.x = joy.y = 0; knob.style.transform = ''; };
}

// x: -1 left … +1 right,  z: -1 up (away from camera) … +1 down
export function getMoveVector() {
  return {
    x: (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x,
    z: (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y,
  };
}
