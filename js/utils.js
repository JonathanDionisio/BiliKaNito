// utils.js: tiny helpers used everywhere.
export const $ = id => document.getElementById(id);               // find an HTML element by id
export const rand = (a, b) => a + Math.random() * (b - a);         // random number between a and b
export const pick = list => list[Math.floor(Math.random() * list.length)]; // random item of a list
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)); // keep v between lo and hi

// 125 seconds -> "2:05"
export const formatTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
