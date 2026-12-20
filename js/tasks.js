// tasks.js: the rules of the game: creating chores, repeating, buying, delivering, finishing.
// A chore is plain data: { text, bag, steps: [ {kind:'buy', building, items} | {kind:'give', building} ] }
import { makeSprite } from './engine.js';
import { bangTexture } from './sprites.js';
import { stores, houses, setBarricades, clearBarricades } from './world.js';
import { spawnEnemy, clearEnemies } from './entities.js';
import { state } from './state.js';
import { showDialog, showShop, closeShop, setShopMessage, toast, updateHud } from './ui.js';
import { endGame } from './timer.js';
import { GOAL, MAX_REPEATS, REPEAT_LINES, PACKAGES } from './config.js';
import { pick, rand } from './utils.js';

// ---------- the "!" marker ----------
const mark = makeSprite(bangTexture, 1.8, 1.8);
mark.visible = false;
export function updateMark(time) { if (mark.visible) mark.position.y = 7.6 + Math.sin(time * 4) * 0.35; }

export function newGiver() {
  let g;
  do g = pick(houses); while (g === state.giver);   // never the same house twice in a row
  state.giver = g;
  mark.visible = true;
  mark.position.set(g.x, 7.6, g.doorZ - 1);
  updateHud();
}

// ---------- creating a chore ----------
const sentence = items => Object.entries(items).map(([name, q]) => `${q} ${name.toLowerCase()}`).join(' at ');

function pickItems(store) {
  const count = pick([2, 2, 3]), items = {};
  store.stock.slice().sort(() => Math.random() - 0.5).slice(0, count).forEach(n => items[n] = 1 + Math.floor(Math.random() * 3));
  return items;
}

function generateTask(giver) {
  // Harder chore types unlock as you finish more chores
  const kinds = state.done < 1 ? ['A', 'B'] : state.done < 3 ? ['A', 'B', 'D'] : ['A', 'B', 'C', 'D'];
  const kind = pick(kinds);
  const s1 = pick(stores), s2 = pick(stores.filter(s => s !== s1)), target = pick(houses.filter(h => h !== giver));
  const i1 = pickItems(s1.store), i2 = pickItems(s2.store), pack = pick(PACKAGES);

  if (kind === 'A') return { steps: [{ kind: 'buy', building: s1, items: i1 }, { kind: 'give', building: giver }],
    text: `Anak, heto ang pera. Pabili nga ng ${sentence(i1)} sa ${s1.name}. Dalhin mo agad dito pagkabili ha!` };
  if (kind === 'B') return { steps: [{ kind: 'give', building: target }], bag: pack,
    text: `Pakihatid mo itong ${pack} kay ${target.name}. Huwag mong ibabagsak at huwag kang magpapagabi!` };
  if (kind === 'C') return { steps: [{ kind: 'buy', building: s1, items: i1 }, { kind: 'buy', building: s2, items: i2 }, { kind: 'give', building: giver }],
    text: `Una, bumili ka ng ${sentence(i1)} sa ${s1.name}. Tapos ${sentence(i2)} naman sa ${s2.name}. Pagkatapos, dito mo dalhin sa akin.` };
  return { steps: [{ kind: 'buy', building: s1, items: i1 }, { kind: 'give', building: target }],
    text: `Bumili ka ng ${sentence(i1)} sa ${s1.name}, tapos ihatid mo kay ${target.name}. Heto ang pamasahe at pambili.` };
}

// ---------- chore lifecycle ----------
function startTask(giver) {
  const task = generateTask(giver);
  state.task = task; state.stepIndex = 0; state.mistakes = 0; state.repeats = 0; state.bag = task.bag || '';
  mark.visible = false;
  showDialog(giver.name, task.text, 'Sige po! (Aalis na)', () => {
    // Obstacles only start after the player closes the dialog
    setBarricades(2);
    for (let i = 0; i < 1 + Math.min(2, Math.floor(state.done / 2)); i++) spawnEnemy('dog');
    if (state.done >= 1 && Math.random() < 0.7) spawnEnemy('bully');
    if (state.done >= 4) spawnEnemy('bully');
    updateHud();
    toast('May ilang kalsadang sarado. Mag-ingat sa aso at bully!');
  });
}

function finishTask(building) {
  const reward = Math.max(8, 25 + 10 * state.task.steps.length - 3 * state.mistakes - 2 * state.repeats) + Math.floor(rand(0, 6));
  state.score += reward; state.done++; state.task = null; state.bag = '';
  clearBarricades(); clearEnemies();
  const reachedGoal = state.score >= GOAL;
  if (reachedGoal) state.won = true;      // freezes the clock right away
  showDialog(building.name, `Salamat, iho! Heto ang barya mo.${state.mistakes ? ' (Medyo nagkamali ka, kaya bawas.)' : ' Ang galing mo!'} +₱${reward}`, 'Salamat po!',
    reachedGoal ? () => endGame(true) : undefined);   // show the win screen after the dialog closes
  newGiver();
  updateHud();
}

function repeatInstruction(giver) {
  if (state.repeats >= MAX_REPEATS) { cancelTask(giver); return; }   // too many questions
  const opening = pick(REPEAT_LINES[state.repeats]);                 // angrier lines for later repeats
  state.repeats++;
  showDialog(giver.name, opening + state.task.text, state.repeats >= MAX_REPEATS ? 'Opo, hindi na po ako makakalimot!' : 'Sige po!');
}

function cancelTask(giver) {
  state.task = null; state.bag = '';
  clearBarricades(); clearEnemies();
  showDialog(giver.name, 'Naku, ang kulit-kulit mo na! Ako na lang ang gagawa. Sa susunod, makinig kang mabuti!', 'Sorry po…');
  newGiver();
  updateHud();
}

// ---------- shopping ----------
function tryBuy(store, chosen) {
  const step = state.task && state.task.steps[state.stepIndex];
  const wanted = step && step.kind === 'buy' && step.building === store ? step.items : null;
  if (!wanted) { state.mistakes++; setShopMessage('Hmm, parang hindi dito ang bilin sa iyo… (-₱3)'); return; }
  const same = Object.keys(wanted).length === Object.keys(chosen).length && Object.keys(wanted).every(k => chosen[k] === wanted[k]);
  if (!same) { state.mistakes++; setShopMessage('Sigurado ka bang ito ang pinabili sa iyo? (-₱3)'); return; }
  state.stepIndex++; state.bag = 'mga pinamili';
  closeShop(); updateHud();
  toast('Nabili mo na! Ano na ang susunod na bilin?');
}

// ---------- what pressing E does ----------
export function handleInteract(b) {
  if (state.paused || !b) return;
  if (b.store) { showShop(b, tryBuy); return; }
  if (!state.task) {
    if (b === state.giver) startTask(b);
    else showDialog(b.name, 'Magandang araw! Wala akong ipapabili ngayon.', 'Sige po');
    return;
  }
  const step = state.task.steps[state.stepIndex];
  if (step && step.kind === 'give' && step.building === b) finishTask(b);
  else if (b === state.giver) repeatInstruction(b);
  else showDialog(b.name, 'Ha? Wala naman akong inaasahang padala. Baka ibang bahay ang pinunta mo.', 'Sorry po');
}
