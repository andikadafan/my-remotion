// Generate a clean, modern 108-BPM warm tech-lofi chord + pulse BGM bed (39.5s, 48kHz stereo)
// and mix it cleanly underneath the frame-synced real mobile SFX WAV.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const SR = 48000;
const TOTAL_SEC = 39.5;
const N = Math.round(TOTAL_SEC * SR);
const BPM = 108.0;
const BEAT_S = 60.0 / BPM;
const BAR_S = BEAT_S * 4.0;

const left = new Float32Array(N);
const right = new Float32Array(N);

const chords = [
  [220.00, 261.63, 329.63, 392.00, 493.88], // Am9
  [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
  [196.00, 261.63, 329.63, 392.00, 493.88], // Cmaj9/G
  [196.00, 246.94, 293.66, 329.63, 440.00], // G6/9
];
const roots = [110.0, 87.31, 130.81, 98.0];

const nBars = Math.ceil(TOTAL_SEC / BAR_S);
for (let b = 0; b < nBars; b++) {
  const t0 = b * BAR_S;
  const i0 = Math.floor(t0 * SR);
  const i1 = Math.min(N, Math.floor((t0 + BAR_S) * SR));
  const chord = chords[b % chords.length];
  const root = roots[b % roots.length];

  for (let i = i0; i < i1; i++) {
    const lt = i / SR - t0;
    const envIn = Math.min(1, lt / 0.14);
    const envOut = Math.min(1, Math.max(0, (BAR_S - lt) / 0.18));
    const pump = 0.78 + 0.22 * Math.sin(2 * Math.PI * (lt / BEAT_S) - Math.PI / 2);

    let pL = 0;
    let pR = 0;
    for (let ci = 0; ci < chord.length; ci++) {
      const f = chord[ci];
      const det = 1 + (ci - 2) * 0.0012;
      const w1 = 2 * Math.PI * f * lt;
      const w2 = 2 * Math.PI * f * det * lt;
      pL += Math.sin(w1) + 0.22 * Math.sin(2 * w1);
      pR += Math.sin(w2 + 0.3) + 0.22 * Math.sin(2 * w2);
    }
    const scalePad = (0.17 / chord.length) * envIn * envOut * pump;

    // Warm sub-bass pulse on beats 1, 3, and 4.5
    let bass = 0;
    for (const bp of [0.0, 2.0, 3.5]) {
      const bt = lt - bp * BEAT_S;
      if (bt >= 0 && bt < 0.9) {
        const bEnv = Math.exp(-bt * 4.0) * Math.min(1, bt / 0.015);
        bass += Math.sin(2 * Math.PI * root * bt) * bEnv * 0.24;
      }
    }

    // Subtle crisp pluck arpeggio
    let arp = 0;
    const stepIdx = Math.floor(lt / (BEAT_S * 0.5));
    if (stepIdx >= 0 && stepIdx < 8) {
      const st = lt - stepIdx * (BEAT_S * 0.5);
      if (st >= 0 && st < 0.32) {
        const fArp = chord[(stepIdx + b) % chord.length] * 2.0;
        const aEnv = Math.exp(-st * 14.5) * Math.min(1, st / 0.004);
        arp = Math.sin(2 * Math.PI * fArp * st) * aEnv * 0.055;
      }
    }

    left[i] += pL * scalePad + bass + arp * 0.85;
    right[i] += pR * scalePad + bass + arp * 1.15;
  }
}

// Soft muffled kick pulse on beats 1 & 3
const nBeats = Math.ceil(TOTAL_SEC / BEAT_S);
for (let k = 0; k < nBeats; k += 2) {
  const i0 = Math.floor(k * BEAT_S * SR);
  const len = Math.min(N - i0, Math.floor(0.16 * SR));
  let phase = 0;
  for (let j = 0; j < len; j++) {
    const kt = j / SR;
    const freq = 48 + 72 * Math.exp(-kt * 28);
    phase += (2 * Math.PI * freq) / SR;
    const kick = Math.sin(phase) * Math.exp(-kt * 16) * 0.21;
    left[i0 + j] += kick;
    right[i0 + j] += kick;
  }
}

// One-pole lowpass (~2600Hz) + fade in/out + normalize to -22.5 dBFS RMS
const alpha = 0.28;
let prevL = 0;
let prevR = 0;
let sumSq = 0;
for (let i = 0; i < N; i++) {
  prevL += alpha * (left[i] - prevL);
  prevR += alpha * (right[i] - prevR);
  left[i] = prevL;
  right[i] = prevR;
  sumSq += prevL * prevL + prevR * prevR;
}
const rms = Math.sqrt(sumSq / (2 * N));
const targetRms = Math.pow(10, -22.5 / 20);
const gain = rms > 1e-8 ? targetRms / rms : 1;

const fiN = Math.floor(0.35 * SR);
const foN = Math.floor(1.2 * SR);
const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  let env = 1;
  if (i < fiN) env = i / fiN;
  else if (i > N - foN) env = (N - i) / foN;
  const l = Math.max(-1, Math.min(1, left[i] * gain * env));
  const r = Math.max(-1, Math.min(1, right[i] * gain * env));
  pcm.writeInt16LE(Math.round(l * 32767), i * 4);
  pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
}

// Write WAV header
const outDir = path.resolve("public/android-edit/audio");
const bgmWav = path.join(outDir, "bgm_groove.wav");
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0);
hdr.writeUInt32LE(36 + pcm.length, 4);
hdr.write("WAVEfmt ", 8);
hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20);
hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24);
hdr.writeUInt32LE(SR * 4, 28);
hdr.writeUInt16LE(4, 32);
hdr.writeUInt16LE(16, 34);
hdr.write("data", 36);
hdr.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(bgmWav, Buffer.concat([hdr, pcm]));

// Mix with existing frame-synced real mobile SFX WAV
const origSfx = path.join(outDir, "android_edit_sfx.wav");
const backupSfx = path.join(outDir, "android_edit_sfx_dry.wav");
if (!fs.existsSync(backupSfx)) {
  fs.copyFileSync(origSfx, backupSfx);
}
const mixedWav = path.join(outDir, "android_edit_sfx_mixed.wav");
const outMp3 = path.join(outDir, "android_edit_sfx.mp3");

execSync(
  `ffmpeg -y -loglevel error -i "${backupSfx}" -i "${bgmWav}" -filter_complex "[0:a]volume=1.05[sfx];[1:a]volume=0.85[bgm];[sfx][bgm]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92[out]" -map "[out]" -ar 48000 -ac 2 "${mixedWav}"`
);
fs.copyFileSync(mixedWav, origSfx);
fs.unlinkSync(mixedWav);
execSync(`ffmpeg -y -loglevel error -i "${origSfx}" -b:a 192k "${outMp3}"`);
console.log("Built upgraded SFX + Groove BGM mix:", origSfx, "and", outMp3);
