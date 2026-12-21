// state.js: the game's memory. One object that every module reads and changes.
import { TIME_LIMIT } from './config.js';

export const state = {
  following: [],   // names of children currently walking with you
  score: 0,        // pesos
  done: 0,         // chores finished (makes the game harder)
  task: null,      // current chore, or null when idle
  stepIndex: 0,    // which step of the chore you are on
  mistakes: 0,     // wrong purchases (reduce the reward)
  repeats: 0,      // times the giver repeated the instruction
  giver: null,     // building of the person with the "!"
  paused: true,    // true while a dialog, shop or the start screen is open
  stun: 0,         // seconds left of being slowed after a bite or a bully
  won: false,
  timeLeft: TIME_LIMIT, // seconds left on the clock
  elapsed: 0,      // seconds used so far (for the star rating)
  running: false,  // true after the player presses Simulan
  over: false,     // true once the end screen is shown
  bag: '',         // text shown under the score
};
