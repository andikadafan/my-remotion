// Render PetirTerbang (draft 540x960 or final 2K 1440x2560) with Chrome + ANGLE-EGL and mux 48kHz mix.wav!
// Usage:
//   Draft (fast review): node scripts/render_petir.mjs --draft [--range a-b] [--concurrency 2]
//   Final (2K vertical): node scripts/render_petir.mjs --final [--range a-b] [--concurrency 2]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";

const TMP = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-petir");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = TMP;

const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");

const args = process.argv.slice(2);
const isFinal = args.includes("--final");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const range = opt("--range", null)?.split("-").map(Number) ?? null;
const concurrency = Number(opt("--concurrency", "2"));
const gl = opt("--gl", "angle-egl");

const outDir = path.resolve(isFinal ? "out/petir-terbang/final" : "out/petir-terbang");
fs.mkdirSync(outDir, { recursive: true });

const outName = opt("--out", null);
const outMp4 = outName
  ? path.resolve(outName)
  : path.join(
      outDir,
      isFinal ? "The Bomb That Never Failed - Petir Terbang.mp4" : "PetirTerbang_draft.mp4"
    );
const silentMp4 = outMp4.replace(/\.mp4$/, "_silent.mp4");
const mixWav = path.resolve("public/petir-terbang/audio/mix.wav");

const scale = isFinal ? 4 / 3 : 0.5;
const crf = isFinal ? 16 : 20;
const inputProps = { muteAudio: true, ...(isFinal ? {} : { post: { dpr: 0.5, fast: true } }) };
const chromiumOptions = { gl };

console.log(`Rendering PetirTerbang (${isFinal ? "FINAL 1440x2560 2K" : "DRAFT 540x960"}, gl=${gl}, concurrency=${concurrency})...`);
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});
const composition = await selectComposition({
  serveUrl,
  id: "PetirTerbang",
  inputProps,
  chromiumOptions,
});

const fxSeen = new Set();
let lastPct = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  crf,
  scale,
  outputLocation: silentMp4,
  inputProps,
  chromiumOptions,
  concurrency,
  timeoutInMilliseconds: 300000,
  ...(range ? { frameRange: range } : {}),
  onBrowserLog: (l) => {
    if (l.text.includes("[FX]")) fxSeen.add(l.text.trim());
  },
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 20) * 5;
    if (p !== lastPct) {
      lastPct = p;
      console.log(`render ${p}%`);
    }
  },
});

console.log("Active FX logs:\n" + [...fxSeen].join("\n"));
const ss = range ? (range[0] / composition.fps).toFixed(4) : "0";
execSync(
  `ffmpeg -y -loglevel error -i "${silentMp4}" -ss ${ss} -i "${mixWav}" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a ${isFinal ? "256k" : "192k"} -shortest -movflags +faststart "${outMp4}"`
);
fs.unlinkSync(silentMp4);
console.log("Saved:", outMp4);
