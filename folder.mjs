import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function homiliesFolder() {
  const here = dirname(fileURLToPath(import.meta.url));
  if (process.env.HOMILIES_DIR) return resolve(process.env.HOMILIES_DIR);
  const spot = ['digi-twin', '../digi-twin'].map((p) => join(here, p, 'Homilies')).find(existsSync);
  if (!spot) throw new Error('Set HOMILIES_DIR to the Homilies folder of digi-twin');
  return spot;
}
