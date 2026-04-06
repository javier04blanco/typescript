import { calcularMedia, calcularMediana, filtrarAtipicos } from './math-utils.js';

// ── Datos de prueba ───────────────────────────────────────────────
const temperaturas: number[] = [22, 24, 19, 35, 21, 23, 100, 20, 25, 18];
const vacío: number[] = [];

// ── calcularMedia ─────────────────────────────────────────────────
console.log('=== calcularMedia ===');
console.log('Temperaturas:', calcularMedia(temperaturas)); // ~30.7
console.log('Array vacío:', calcularMedia(vacío));         // null

// ── calcularMediana ───────────────────────────────────────────────
console.log('\n=== calcularMediana ===');
console.log('Temperaturas:', calcularMediana(temperaturas)); // 22.5
console.log('Array vacío:', calcularMediana(vacío));         // null

// ── filtrarAtipicos ───────────────────────────────────────────────
console.log('\n=== filtrarAtipicos ===');
console.log('Límite 20:', filtrarAtipicos(temperaturas, 20)); // elimina 100
console.log('Límite 5:', filtrarAtipicos(temperaturas, 5));   // elimina 35 y 100
console.log('Array vacío:', filtrarAtipicos(vacío, 10));      // []

// ── Casos límite ──────────────────────────────────────────────────
console.log('\n=== Casos límite ===');
const unSoloElemento: number[] = [42];
console.log('Un elemento — media:', calcularMedia(unSoloElemento));     // 42
console.log('Un elemento — mediana:', calcularMediana(unSoloElemento)); // 42