// engine.js: Three.js setup (scene, camera, renderer, lights) and small helpers.
// THREE is a global because index.html loads it with a normal <script> tag.
export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd4f5);
scene.fog = new THREE.Fog(0x9bd4f5, 35, 80);

export const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
export const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const sun = new THREE.DirectionalLight(0xfff1d0, 0.7);
sun.position.set(20, 40, 10);
scene.add(sun);

// A simple colored material that reacts to light
export const mat = color => new THREE.MeshLambertMaterial({ color });

// A flat rectangle placed in the world (roads, doors, windows)
export function addPlane(w, h, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(color));
  m.position.set(x, y, z);
  scene.add(m);
  return m;
}

// Draw on a hidden 2D canvas and turn the picture into a texture.
// This is how every 2D character and sign is made.
export function makeTexture(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  drawFn(canvas.getContext('2d'));
  return new THREE.CanvasTexture(canvas);
}

// A Sprite is a flat picture that always faces the camera (the 2D-in-3D trick)
export function makeSprite(texture, sx, sy) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  s.scale.set(sx, sy, 1);
  scene.add(s);
  return s;
}
