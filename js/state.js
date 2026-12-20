// state.js: the game's memory. One object that every module reads and changes.
export const state = {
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
  bag: '',         // text shown under the score
};
