// Render 16 key stills across all 10 scenes of PetirTerbang at 540x960 + stitch a 4x4 contact sheet!
// Reuses a single browser instance for speed. Usage: node scripts/petir_stills.mjs [--gl angle-egl|egl|swangle]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";

const TMP = process.env.REMOTION_TMP || path.join(os.tmpdir(), "remotion-petir");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = TMP;

const { bundle } = await import("@remotion/bundler");
const { openBrowser, renderStill, selectComposition } = await import("@remotion/renderer");

const args = process.argv.slice(2);
const glIdx = args.indexOf("--gl");
const gl = glIdx >= 0 ? args[glIdx + 1] : "angle-egl";

const OUT = path.resolve("out/petir-terbang/stills");
fs.mkdirSync(OUT, { recursive: true });

const STILLS = [
  { f: 60,   tag: "01a_aerial_samurai" },
  { f: 245,  tag: "01b_bomb_cu" },
  { f: 415,  tag: "02_forge_captain" },
  { f: 560,  tag: "03a_sneak_ridge" },
  { f: 655,  tag: "03b_roll_hill" },
  { f: 805,  tag: "04_campfire_flee" },
  { f: 1085, tag: "05_curious_shake" },
  { f: 1290, tag: "06a_sword_snap" },
  { f: 1470, tag: "06b_crowd_bet" },
  { f: 1680, tag: "07_xray_cutaway" },
  { f: 1910, tag: "08_macro_fuse" },
  { f: 2085, tag: "09a_giant_hammer" },
  { f: 2180, tag: "09b_fuse_1mm" },
  { f: 2226, tag: "09c_boom_fireball" },
  { f: 2315, tag: "10a_camp_ruins" },
  { f: 2425, tag: "10b_dawn_artisan" },
];

const chromiumOptions = { gl };
console.log(`Bundling with gl=${gl}...`);
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

const browser = await openBrowser("chrome", { chromiumOptions });
try {
  const inputProps = { muteAudio: true, post: { dpr: 0.5 } };
  const composition = await selectComposition({
    serveUrl,
    id: "PetirTerbang",
    inputProps,
    puppeteerInstance: browser,
    chromiumOptions,
  });

  const fxSeen = new Set();
  for (const s of STILLS) {
    const outPath = path.join(OUT, `${s.tag}_f${String(s.f).padStart(4, "0")}.png`);
    await renderStill({
      composition,
      serveUrl,
      frame: s.f,
      output: outPath,
      scale: 0.5,
      inputProps,
      puppeteerInstance: browser,
      chromiumOptions,
      timeoutInMilliseconds: 120000,
      onBrowserLog: (l) => {
        if (l.text.includes("[FX]")) fxSeen.add(l.text.trim());
      },
    });
    console.log(`rendered ${s.tag} (f${s.f})`);
  }
  console.log("Active FX logs:\n" + [...fxSeen].join("\n"));
} finally {
  await browser.close({ silent: false });
}

const sheetPath = path.resolve("out/petir-terbang/contact_sheet.jpg");
const files = STILLS.map((s) => path.join(OUT, `${s.tag}_f${String(s.f).padStart(4, "0")}.png`));
const inputs = files.map((p) => `-i "${p}"`).join(" ");
const filter = `${files.map((_, i) => `[${i}:v]scale=360:640[v${i}]`).join(";")};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=16:layout=0_0|360_0|720_0|1080_0|0_640|360_640|720_640|1080_640|0_1280|360_1280|720_1280|1080_1280|0_1920|360_1920|720_1920|1080_1920[out]`;
execSync(`ffmpeg -y -loglevel error ${inputs} -filter_complex "${filter}" -map "[out]" -q:v 3 "${sheetPath}"`);
console.log("Contact sheet saved:", sheetPath);
