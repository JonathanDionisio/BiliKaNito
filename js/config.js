// config.js: all the numbers and text you might want to tweak. No logic here.
export const GOAL = 300;          // pesos needed to "win"
export const MAX_REPEATS = 2;     // how many times a giver will repeat the instruction
export const PLAYER_SPEED = 6;
export const TIME_LIMIT = 300;        // seconds the player has to reach GOAL (5 minutes)
export const STAR_TIMES = [150, 240];  // finish under these seconds for 3 stars / 2 stars (else 1)

export const STORES = [
  { name: "Tindahan ni Aling Dely", color: 0xe9c46a, stock: ["Asin", "Suka", "Toyo", "Sabon", "Kandila", "Posporo"] },
  { name: "Panaderya ni Mang Ben", color: 0xf4a261, stock: ["Pandesal", "Ensaymada", "Monay", "Pan de coco", "Hopia", "Spanish bread"] },
  { name: "Gulayan ni Aling Pining", color: 0x6a994e, stock: ["Kamatis", "Sibuyas", "Bawang", "Talong", "Okra", "Kangkong"] },
  { name: "Botika ni Doc Liza", color: 0x4cc9f0, stock: ["Paracetamol", "Alcohol", "Band-aid", "Bulak", "Bitamina", "Efficascent"] },
  { name: "Tindahan ni Mang Kiko", color: 0xe76f51, stock: ["Itlog", "Sardinas", "Kape", "Asukal", "Mantika", "Instant noodles"] },
];
export const HOUSE_NAMES = ["Aling Nena", "Mang Tonyo", "Lola Rosa", "Kuya Jun", "Ate Mara", "Mang Ruben", "Aling Susan", "Tita Baby", "Mang Eddie", "Lolo Pedro", "Aling Cora", "Kuya Boy", "Ate Gina"];
export const HOUSE_COLORS = [0xf2cc8f, 0xa8dadc, 0xcdb4db, 0xffafcc, 0xb7e4c7, 0xffd6a5, 0xbde0fe];
export const PACKAGES = ["sulat", "supot ng mangga", "lutong ulam", "plantsadong damit", "tupperware ng kakanin"];

// Spots (x, z) in the middle of vertical streets where a barricade can appear
export const BARRICADE_SPOTS = [[-10, -20], [-10, 0], [-10, 20], [10, -20], [10, 0], [10, 20]];

// Index 0 = first repeat, index 1 = last repeat. Add more lines for more personality.
export const REPEAT_LINES = [
  ["Ay, nakalimutan mo na agad? Sige, uulitin ko: ", "Ha? Kakasabi ko lang a! Pakinggan mo ulit: "],
  ["Naku, ito na ang huling beses ha! ", "Ano ba naman iyan, huli ko na itong sasabihin: "],
];

// ---------- coins lying on the street ----------
export const COIN_TYPES = [            // weight = how often it appears compared to the others
  { value: 1,  weight: 65, color: '#d9dde2' },               // piso coin (silver)
  { value: 5,  weight: 28, color: '#f2c14e' },               // 5-peso coin (gold)
  { value: 20, weight: 7,  color: '#e8822c', bill: true },   // 20-peso bill (rare)
];
export const COIN_MAX = 6;                // most coins lying around at once
export const COIN_SPAWN_EVERY = [4, 6];   // seconds between new coins (random in this range)
export const COIN_LIFETIME = 25;          // seconds before a coin disappears (blinks for the last 5)

// Names of the children you can be sent to fetch
export const CHILD_NAMES = ["Junjun", "Bebang", "Tonton", "Ning-ning", "Botchok", "Bading"];
