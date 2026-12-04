// Render PcTutorialEdit (1920x1080, 30fps, 63.5s) + 6-frame visual verification sheet + mux clean 48kHz SFX WAV.
// Usage: node scripts/render_pc_edit.mjs [--stills-only] [--scale 1] [--concurrency 2]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";

const TMP = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-pc-edit");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = TMP;

const { bundle } = await import("@remotion/bundler");
const { openBrowser, renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");

const args = process.argv.slice(2);
const stillsOnly = args.includes("--stills-only");
const skipStills = args.includes("--skip-stills");
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const scale = Number(opt("--scale", "1"));
const concurrency = Number(opt("--concurrency", "2"));
const gl = opt("--gl", "angle-egl");
const chromiumOptions = { gl };

const OUT = path.resolve("out/pc-edit");
const STILLS_DIR = path.join(OUT, "stills");
fs.mkdirSync(STILLS_DIR, { recursive: true });

console.log("Bundling PcTutorialEdit...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

const inputProps = { muteAudio: true };
const composition = await selectComposition({ serveUrl, id: "PcTutorialEdit", inputProps, chromiumOptions });

// 1. Render 6 verification frames (unless --skip-stills)
if (!skipStills) {
  const CHECK_FRAMES = [
    { f: 28,   tag: "01_intro" },
    { f: 140,  tag: "02_login_zoom" },
    { f: 450,  tag: "03_bookmark_card" },
    { f: 990,  tag: "04_netflix_home" },
    { f: 1170, tag: "05_signout_zoom" },
    { f: 1870, tag: "06_outro" },
  ];

  const browser = await openBrowser("chrome", { chromiumOptions });
  try {
    for (const s of CHECK_FRAMES) {
      const outPath = path.join(STILLS_DIR, `${s.tag}.png`);
      await renderStill({
        composition,
        serveUrl,
        frame: s.f,
        output: outPath,
        scale: 0.5,
        inputProps,
        puppeteerInstance: browser,
        chromiumOptions,
        timeoutInMilliseconds: 60000,
      });
      console.log(`still ${s.tag} (f${s.f})`);
    }
  } finally {
    await browser.close({ silent: false });
  }

  const files = CHECK_FRAMES.map((s) => path.join(STILLS_DIR, `${s.tag}.png`));
  const sheetPath = path.join(OUT, "verify_sheet.jpg");
  const inputs = files.map((p) => `-i "${p}"`).join(" ");
  const filter = `${files.map((_, i) => `[${i}:v]scale=640:360[v${i}]`).join(";")};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=6:layout=0_0|640_0|1280_0|0_360|640_360|1280_360[out]`;
  execSync(`ffmpeg -y -loglevel error ${inputs} -filter_complex "${filter}" -map "[out]" -q:v 3 "${sheetPath}"`);
  console.log("Verify sheet saved:", sheetPath);
}

if (stillsOnly) process.exit(0);

// 2. Render full edited MP4 + mux crisp 48kHz stereo SFX WAV
const silentMp4 = path.join(OUT, "pc_edited_silent.mp4");
const finalMp4 = path.join(OUT, "pc_edited_sfx.mp4");
const sfxWav = path.resolve("public/pc-edit/audio/pc_edit_sfx.wav");
const separateWav = path.join(OUT, "pc_edited_sfx_track.wav");

let lastPct = -1;
console.log(`Rendering full MP4 (${Math.round(1920 * scale)}x${Math.round(1080 * scale)}, 30fps, 1905 frames, gl=${gl}, concurrency=${concurrency})...`);
await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  crf: 18,
  imageFormat: "jpeg",
  jpegQuality: 92,
  scale,
  outputLocation: silentMp4,
  inputProps,
  chromiumOptions,
  concurrency,
  timeoutInMilliseconds: 300000,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 20) * 5;
    if (p !== lastPct) {
      lastPct = p;
      console.log(`render ${p}%`);
    }
  },
});

execSync(
  `ffmpeg -y -loglevel error -i "${silentMp4}" -i "${sfxWav}" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "${finalMp4}"`
);
fs.copyFileSync(sfxWav, separateWav);
fs.unlinkSync(silentMp4);
console.log("Saved final MP4:", finalMp4);
console.log("Saved separate SFX WAV:", separateWav);
