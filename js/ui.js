// ui.js: everything that touches the HTML panels (HUD, toast, dialog, shop).
// It only displays things; the rules of the game live in tasks.js.
import { $ } from './utils.js';
import { state } from './state.js';

let toastTimer;
export function toast(text, ms = 2600) {
  const el = $('toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.hidden = true, ms);
}

// Redraw the HUD from the current state
export function updateHud() {
  $('sc').textContent = '₱' + state.score;
  $('bag').textContent = state.bag ? 'Bitbit: ' + state.bag : '';
  $('stat').textContent = state.task ? '💭 Inuulit-ulit mo ang bilin sa isip…' : 'Hanapin ang may “!” sa itaas ng bahay';
}

// Show a conversation. The game pauses until the button is pressed, then `onClose` runs.
export function showDialog(who, text, buttonLabel, onClose) {
  state.paused = true;
  $('who').textContent = who; $('txt').textContent = text; $('ok').textContent = buttonLabel;
  $('dlg').hidden = false;
  $('ok').onclick = () => { $('dlg').hidden = true; state.paused = false; if (onClose) onClose(); };
}

// Show a shop. `onPay(building, chosen)` is called with {itemName: quantity}.
export function showShop(building, onPay) {
  state.paused = true;
  const qty = {};
  $('shn').textContent = building.name;
  $('shm').textContent = '';
  const list = $('lst');
  list.innerHTML = '';
  building.store.stock.forEach(item => {
    qty[item] = 0;
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${item}</span><span><button class="alt">−</button><span class="q">0</span><button class="alt">+</button></span>`;
    const label = row.querySelector('.q');
    const [minus, plus] = row.querySelectorAll('button');
    minus.onclick = () => label.textContent = qty[item] = Math.max(0, qty[item] - 1);
    plus.onclick = () => label.textContent = qty[item] = Math.min(9, qty[item] + 1);
    list.appendChild(row);
  });
  $('pay').onclick = () => onPay(building, Object.fromEntries(Object.entries(qty).filter(([, q]) => q > 0)));
  $('shop').hidden = false;
}
export const setShopMessage = text => $('shm').textContent = text;
export function closeShop() { $('shop').hidden = true; state.paused = false; }
$('out').onclick = closeShop;
