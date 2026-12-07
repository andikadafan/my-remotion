// Render Full Uncut & Uncensored AndroidTutorialEdit (1080x1920 vertical 9:16, 30fps, 149.50s / 4485 frames)
// + 8-frame verification sheet across full timeline + mux 48kHz SFX WAV!
// Usage: node scripts/render_android_edit.mjs [--stills-only] [--skip-stills] [--gl angle-egl] [--concurrency 2]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";

const TMP = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-android-edit");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = TMP;

const { bundle } = await import("@remotion/bundler");
const { openBrowser, renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");

const args = process.argv.slice(2);
const stillsOnly = args.includes("--stills-only");
const skipStills = args.includes("--skip-stills");
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : d;
};
const scale = Number(opt("--scale", "1"));
const concurrency = Number(opt("--concurrency", "2"));
const gl = opt("--gl", "angle-egl");
const chromiumOptions = { gl };

const OUT = path.resolve("out/android-edit");
const STILLS_DIR = path.join(OUT, "stills");
fs.mkdirSync(STILLS_DIR, { recursive: true });

console.log(`Bundling AndroidTutorialEdit UNCUT/UNCENSORED (gl=${gl})...`);
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

const inputProps = { muteAudio: true };
const composition = await selectComposition({ serveUrl, id: "AndroidTutorialEdit", inputProps, chromiumOptions });

// 8 verification stills spanning the full 149.5s uncut & uncensored Android timeline
if (!skipStills) {
  const CHECK_FRAMES = [
    { f: 28,   tag: "01_intro_0s9" },
    { f: 1185, tag: "02_belum_login_39s5" },
    { f: 1835, tag: "03_link_uncensored_61s1" },
    { f: 2295, tag: "04_pin_76s5" },
    { f: 2635, tag: "05_ganti_link_87s8" },
    { f: 2700, tag: "06_cookie_90s0" },
    { f: 3340, tag: "07_buka_app_111s3" },
    { f: 4320, tag: "08_logged_in_144s0" },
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
  const filter = `${files.map((_, i) => `[${i}:v]scale=360:640[v${i}]`).join(";")};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=8:layout=0_0|360_0|720_0|1080_0|0_640|360_640|720_640|1080_640[out]`;
  execSync(`ffmpeg -y -loglevel error ${inputs} -filter_complex "${filter}" -map "[out]" -q:v 3 "${sheetPath}"`);
  console.log("Verify sheet saved:", sheetPath);
}

if (stillsOnly) process.exit(0);

const silentMp4 = path.join(OUT, "android_edited_silent.mp4");
const finalMp4 = path.join(OUT, "android_edited_sfx.mp4");
const sfxWav = path.resolve("public/android-edit/audio/android_edit_sfx.wav");
const separateWav = path.join(OUT, "android_edited_sfx_track.wav");

let lastPct = -1;
console.log(
  `Rendering full UNCUT Android MP4 (${Math.round(1080 * scale)}x${Math.round(1920 * scale)}, 30fps, ${composition.durationInFrames} frames, gl=${gl}, concurrency=${concurrency})...`
);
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
console.log("Saved final UNCUT Android MP4:", finalMp4);
console.log("Saved separate SFX WAV:", separateWav);
