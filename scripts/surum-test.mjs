import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { surumArtir } from './surum.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const durumlar = [
  ['v0.2.0', 'v0.2.1'],
  ['v0.2.8', 'v0.2.9'],
  ['v0.2.9', 'v0.3.0'],
  ['v0.9.9', 'v1.0.0'],
  ['0.2.9', 'v0.3.0'],
];

for (const [girdi, beklenen] of durumlar) {
  assert.equal(surumArtir(girdi), beklenen, `${girdi} → ${beklenen}`);
}

assert.throws(() => surumArtir('v0.2'), /Geçersiz sürüm biçimi/);

const paket = JSON.parse(readFileSync(path.join(kok, 'package.json'), 'utf8'));
const sabitler = readFileSync(path.join(kok, 'lib/constants.js'), 'utf8');
assert.match(sabitler, /import paket from '\.\.\/package\.json'/);
assert.match(sabitler, /export const VERSION = `v\$\{paket\.version\}`/);

console.log(`Sürüm sırası doğrulandı. Paket sürümü: v${paket.version}`);
