// sprites.js: the 2D artwork, drawn with canvas code instead of image files.
import { makeTexture } from './engine.js';

export function personTexture(shirt, hair, o = {}) {
  return makeTexture(64, 96, g => {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(32, 90, 18, 5, 0, 0, 7); g.fill();   // shadow
    g.fillStyle = o.pants || '#33415c'; g.fillRect(20, 62, 10, 26); g.fillRect(34, 62, 10, 26);   // legs
    g.fillStyle = '#d9c7a0'; g.fillRect(19, 85, 12, 4); g.fillRect(33, 85, 12, 4);                // tsinelas
    g.fillStyle = shirt; g.fillRect(16, 34, 32, 32); g.fillRect(8, 36, 9, 24); g.fillRect(47, 36, 9, 24); // body + arms
    g.fillStyle = o.skin || '#c68b59'; g.fillRect(8, 58, 9, 6); g.fillRect(47, 58, 9, 6);         // hands
    g.beginPath(); g.arc(32, 22, 15, 0, 7); g.fill();                                              // head
    g.fillStyle = hair; g.beginPath(); g.arc(32, 19, 15, Math.PI, 0); g.fill();                    // hair
    if (o.cap) { g.fillStyle = o.cap; g.beginPath(); g.arc(32, 17, 15, Math.PI, 0); g.fill(); g.fillRect(30, 14, 22, 4); }
    g.fillStyle = '#111'; g.fillRect(26, 23, 3, 4); g.fillRect(36, 23, 3, 4);                      // eyes
    if (o.angry) { g.fillRect(23, 18, 8, 2.5); g.fillRect(35, 18, 8, 2.5); g.fillRect(27, 31, 10, 2); } // frown + eyebrows
    else g.fillRect(28, 30, 8, 2);                                                                  // mouth
    if (o.big) { g.fillStyle = '#fff'; g.fillRect(24, 42, 16, 3); }
  });
}

export const dogTexture = makeTexture(96, 64, g => {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(48, 58, 30, 5, 0, 0, 7); g.fill();
  g.fillStyle = '#8d5a2b'; g.beginPath(); g.ellipse(46, 36, 28, 14, 0, 0, 7); g.fill();           // body
  g.fillRect(24, 44, 6, 14); g.fillRect(36, 44, 6, 14); g.fillRect(56, 44, 6, 14); g.fillRect(66, 44, 6, 14); // legs
  g.beginPath(); g.arc(76, 28, 14, 0, 7); g.fill();                                                // head
  g.fillStyle = '#5e3a18'; g.beginPath(); g.ellipse(68, 18, 5, 10, 0.4, 0, 7); g.fill();           // ear
  g.fillStyle = '#8d5a2b'; g.fillRect(8, 22, 16, 6);                                               // tail
  g.fillStyle = '#111'; g.fillRect(80, 24, 4, 4); g.fillRect(88, 30, 5, 5);                        // eye, nose
  g.fillStyle = '#e76f6f'; g.fillRect(80, 38, 7, 6);                                               // tongue
});

// The yellow "!" above the person who has a chore for you
export const bangTexture = makeTexture(64, 64, g => {
  g.fillStyle = '#f4a261'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('!', 32, 48);
});

export function signTexture(text, color) {
  return makeTexture(384, 64, g => {
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 384, 64);
    g.fillStyle = color; g.fillRect(0, 0, 384, 8);
    g.fillStyle = '#3a2a1a'; g.font = 'bold 27px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 192, 36);
  });
}

// A coin or a bill, depending on type.bill
export function coinTexture(type) {
  return makeTexture(64, 64, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (type.bill) {
      g.fillStyle = type.color; g.fillRect(4, 14, 56, 36);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(9, 19, 46, 26);
      g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText('₱' + type.value, 32, 33);
    } else {
      g.fillStyle = type.color; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.stroke();
      g.fillStyle = 'rgba(0,0,0,.6)'; g.font = 'bold 24px sans-serif'; g.fillText('₱' + type.value, 32, 34);
    }
  });
}
