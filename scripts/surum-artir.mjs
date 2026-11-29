import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { surumArtir } from './surum.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const paketYolu = path.join(kok, 'package.json');
const paket = JSON.parse(readFileSync(paketYolu, 'utf8'));
const eski = `v${paket.version}`;
const yeni = surumArtir(eski);

paket.version = yeni.slice(1);
writeFileSync(paketYolu, `${JSON.stringify(paket, null, 2)}\n`, 'utf8');
console.log(`Sürüm güncellendi: ${eski} → ${yeni}`);
