// Synthesises the few UI sounds used in the video as 16-bit mono WAV files: no external assets.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/sfx');
mkdirSync(out, { recursive: true });
const RATE = 44100;

function wav(name, seconds, sample) {
  const count = Math.floor(seconds * RATE);
  const buffer = Buffer.alloc(44 + count * 2);
  buffer.write('RIFF', 0); buffer.writeUInt32LE(36 + count * 2, 4); buffer.write('WAVE', 8);
  buffer.write('fmt ', 12); buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(RATE, 24); buffer.writeUInt32LE(RATE * 2, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    const value = Math.max(-1, Math.min(1, sample(i / RATE, i)));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }
  writeFileSync(resolve(out, `${name}.wav`), buffer);
  console.log(`${name}.wav ${seconds}s`);
}

// A soft UI tick for star clicks.
wav('click', .09, t => Math.exp(-t * 70) * (Math.sin(2 * Math.PI * 1800 * t) * .35 + Math.sin(2 * Math.PI * 900 * t) * .2));

// The unlock chime: the app's own arpeggio (C4, G4, C5, G5), staggered with long decays.
const notes = [261.63, 392, 523.25, 783.99];
wav('chime', 2.4, t => notes.reduce((sum, freq, i) => {
  const local = t - i * .12;
  if (local < 0) return sum;
  const attack = Math.min(1, local / .03);
  return sum + Math.sin(2 * Math.PI * freq * local) * attack * Math.exp(-local * 2.2) * .16;
}, 0));

// A quiet whoosh for camera moves and pans: low-passed noise with a swelling envelope.
let smooth = 0;
wav('whoosh', .55, t => {
  const envelope = Math.sin(Math.PI * Math.min(1, t / .55)) ** 2;
  const cutoff = .02 + .06 * envelope; // brighter in the middle of the sweep
  smooth += cutoff * ((Math.random() * 2 - 1) - smooth);
  return smooth * envelope * .9;
});
