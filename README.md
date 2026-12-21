# Pabili Po!

A 3D/2D errand game for the browser.

## Run it
Browsers block ES modules from `file://`, so serve the folder:

    cd pabili-po
    python3 -m http.server 8000      # then open http://localhost:8000

(or use the VS Code "Live Server" extension, or `npx vite`).

## Where things are
| File | Job |
|---|---|
| index.html | Page structure: HUD, dialog, shop, start screen |
| css/style.css | Look of the HTML panels |
| js/config.js | Data to tweak: stores, names, limits, dialogue lines |
| js/utils.js | Small helpers (random, clamp, getElementById) |
| js/state.js | The game's memory (score, current chore...) |
| js/engine.js | Three.js scene, camera, lights, sprite/texture helpers |
| js/sprites.js | 2D art drawn with canvas code |
| js/world.js | Buildings, barricades, collision |
| js/entities.js | Player, dogs, bullies: movement and chasing |
| js/children.js | Children you must fetch: they flee, follow, and escape |
| js/coins.js | Random coins and bills on the street |
| js/timer.js | Countdown clock and win/lose decision |
| js/ui.js | Shows dialogs, shop, HUD, toasts |
| js/tasks.js | Game rules: chores, repeat/cancel, buying, rewards |
| js/input.js | Keyboard + joystick to a movement vector |
| js/main.js | Wires everything and runs the game loop |

Import order (no circles): utils, config, state > engine > sprites > world > entities > ui > timer > tasks > main
