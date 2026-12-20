// timer.js: the countdown clock and the win/lose decision.
// Other features (time bonuses, rush-hour events...) can plug in here later.
import { state } from './state.js';
import { setTimerText, showEndScreen } from './ui.js';
import { formatTime } from './utils.js';
import { STAR_TIMES } from './config.js';

// Called every frame from main.js with dt = seconds since the last frame
export function updateTimer(dt) {
  if (!state.running || state.over || state.won) return;   // not started, finished, or goal reached
  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  setTimerText(formatTime(Math.ceil(state.timeLeft)), state.timeLeft <= 30);
  if (state.timeLeft === 0) endGame(false);                 // time is up: lose
}

export function endGame(won) {
  if (state.over) return;                                   // only end once
  state.over = true;
  state.won = won;
  // 3 stars under 2:30, 2 stars under 4:00, otherwise 1
  const stars = won ? 1 + STAR_TIMES.filter(t => state.elapsed <= t).length : 0;
  showEndScreen(won, { score: state.score, elapsed: state.elapsed, stars });
}
