// Cast & 2D Effect Cards for "Petir Terbang" (Bigeokjincheolloe — 1592).
// Expressive v3.3 emote faces, plum ink outlines, never-frozen idles, physics timing, HDR fire/torch/spark FX cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, Outfit, Expr, FrontOpts, Prop, SKINS } from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import {
  FPS, SH, EV, V3, clamp01, smooth, smoother, bombWorldAt,
} from "./story";
import {
  at, WALL_Y, WALL_Z, ARTISAN_WALL, CAMP_FIRE, CAMP_BOMB_STOP, CRATE_R, CUT_CENTER, hillY,
} from "./layout";

// ---------------- Cast Outfits (distinct silhouettes readable from wide) ----------------
export const ARTISAN: Outfit = {
  jacket: "#3d5a80", pants: "#2b3242", boots: "#5a4230",
  hat: "headband", hair: "#201c26", cap: "#e2cc9c",
  belt: "#8c5c34", skin: SKINS[0], build: "adult",
};

export const CAPTAIN: Outfit = {
  jacket: "#7c2c2c", pants: "#382c30", boots: "#2a1e20",
  hat: "helm", plume: "#d03838", moustache: "#221a1c", beard: "#221a1c",
  sash: "#d4a438", belt: "#2a2024", buttons: "#e5c054",
  skin: SKINS[2], build: "stout",
};

const SAMURAI_ARMOR = ["#8f282c", "#2d3c62", "#475248", "#6d3b2c", "#34364a"];
export const samurai = (v = 0, extra: Partial<Outfit> = {}): Outfit => ({
  jacket: SAMURAI_ARMOR[v % SAMURAI_ARMOR.length],
  pants: "#252630",
  boots: "#241d22",
  hat: "kabuto",
  cap: v % 3 === 0 ? "#24242e" : v % 3 === 1 ? "#3e2024" : "#262e3e",
  plume: "#e8be48",
  belt: "#c89c3c",
  skin: SKINS[(v + 1) % 4],
  moustache: v % 2 === 0 ? "#1f1a1e" : undefined,
  build: v % 4 === 2 ? "stout" : "adult",
  ...extra,
});

export const GIANT_SAMURAI: Outfit = {
  jacket: "#8f1f26", pants: "#221c24", boots: "#1c161c",
  hat: "kabuto", cap: "#46181e", plume: "#ffcf4d",
  belt: "#f0c248", sash: "#d4982a", moustache: "#181418", beard: "#181418",
  skin: SKINS[2], build: "stout",
};

// ---------------- Canvas Pool & Sprite Meshes ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r); else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) {
      if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0];
        const i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; add: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.add = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(1.8, 1.8, 1.8) });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(mode: "cut" | "soft" | "add", tint = 1, opacity = 1) {
    this.mesh.material = mode === "soft" ? this.soft : mode === "add" ? this.add : this.mat;
    this.mat.color.setScalar(tint);
    this.soft.opacity = opacity;
    this.soft.color.setScalar(tint);
    this.add.color.setScalar(1.7 * Math.max(1, tint));
    this.add.opacity = opacity;
  }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t; this.soft.map = t; this.add.map = t;
      this.mesh.renderOrder = this.mesh.material === this.add ? 2 : 0.8;
    }
  }
}

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; roll?: number; sy?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; mode: "cut" | "soft" | "add"; tint?: number; opacity?: number; flat?: boolean; roll?: number };
export type StageOut = { actors: Place[]; fxs: FxPlace[] };

// ---------------- 2D FX Drawings ----------------
const fxFlame = (p: Pen, seed: number) => {
  const g = p.g;
  const wob = Math.sin(seed * 1.9) * 18;
  g.save();
  const gr = g.createRadialGradient(128, 150, 10, 128, 140, 115);
  gr.addColorStop(0, "rgba(255,250,210,1)");
  gr.addColorStop(0.35, "rgba(255,165,45,0.95)");
  gr.addColorStop(0.7, "rgba(235,75,20,0.55)");
  gr.addColorStop(1, "rgba(200,30,10,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(128 + wob, 20);
  g.quadraticCurveTo(225, 115, 185, 225);
  g.quadraticCurveTo(128, 250, 72, 225);
  g.quadraticCurveTo(32, 115, 128 + wob, 20);
  g.fill();
  g.restore();
};

const fxGlow = (p: Pen, rCol: number, gCol: number, bCol: number) => {
  const g = p.g;
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 122);
  gr.addColorStop(0, `rgba(${rCol},${gCol},${bCol},0.95)`);
  gr.addColorStop(0.4, `rgba(${rCol},${Math.round(gCol * 0.7)},${Math.round(bCol * 0.3)},0.45)`);
  gr.addColorStop(1, `rgba(${rCol},${Math.round(gCol * 0.4)},0,0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
};

const fxSparkBurst = (p: Pen, k: number) => {
  const g = p.g;
  g.strokeStyle = "#fff4a8"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const r0 = 18 + k * 25, r1 = 55 + k * 62;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
    g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    g.stroke();
  }
  g.fillStyle = "#ffffff";
  g.beginPath(); g.arc(128, 128, Math.max(4, 34 * (1 - k * 0.7)), 0, Math.PI * 2); g.fill();
};

const fxBrokenBlade = (p: Pen) => {
  p.poly([[20, 155], [220, 48], [236, 56], [202, 84], [38, 172]], "#e6edf5", 7);
  p.stroke([[35, 160], [218, 58]], 4, "#ffffff");
};

const fxSoftShadow = (p: Pen) => {
  const g = p.g;
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 118);
  gr.addColorStop(0, "rgba(18,12,28,0.52)");
  gr.addColorStop(0.55, "rgba(18,12,28,0.28)");
  gr.addColorStop(1, "rgba(18,12,28,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
};

const fxSmokePlume = (p: Pen, seed: number) => {
  const g = p.g;
  for (let i = 0; i < 5; i++) {
    const x = 128 + Math.sin(seed + i * 1.4) * 32;
    const y = 210 - i * 38;
    const rad = 36 + i * 12;
    const gr = g.createRadialGradient(x, y, 4, x, y, rad);
    gr.addColorStop(0, "rgba(95,88,98,0.55)");
    gr.addColorStop(1, "rgba(70,64,74,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
};

// ---------------- Acting Helpers ----------------
const blinkAt = (f: number, seed: number) => {
  const period = 72 + (seed % 47);
  const ph = (f + seed * 19) % period;
  return ph >= period - 4;
};

const hit = (df: number, d = 5, os = 0.28) => {
  if (df <= 0) return 0;
  if (df >= d + 8) return 1;
  if (df < d) { const u = df / d; return (1 + os) * (1 - (1 - u) ** 3); }
  const u = (df - d) / 8;
  return 1 + os * (1 - u) * Math.cos(u * Math.PI * 0.5);
};

// Place a standing character with automatic never-frozen breath/sway + ground shadow blob
const placeChar = (
  out: StageOut,
  f: number,
  tag: string,
  o: Outfit,
  pos: V3,
  opts: Partial<FrontOpts> & { scale?: number; mirror?: boolean; roll?: number; side?: boolean; stride?: number; walkPhase?: number } = {},
  seed = 1
) => {
  const f2 = Math.floor(f / 2) * 2; // classic animation on 2s for 2D canvas redraw cache (3D camera & breathing stay 30fps!)
  const t = f / FPS;
  const t2 = f2 / FPS;
  const scale = opts.scale ?? 1;
  const breath = 1 + 0.014 * Math.sin(t * 2.5 + seed * 1.7);
  const idleLean = (opts.lean ?? 0) + 1.4 * Math.sin(t2 * 1.35 + seed * 2.3);
  const idleHead = (opts.headTilt ?? 0) + 1.8 * Math.sin(t2 * 1.1 + seed * 3.1);
  const blink = opts.blink ?? blinkAt(f2, seed);
  const expr: Expr = (opts.expr as Expr) ?? "neutral";

  const drawOpts: FrontOpts = {
    mode: opts.mode ?? "stand",
    expr,
    look: opts.look ?? 0,
    blink,
    lean: Math.round(idleLean / 2) * 2,
    headTilt: Math.round(idleHead / 2) * 2,
    arm: opts.arm,
    armK: opts.armK !== undefined ? Math.round(opts.armK * 10) / 10 : undefined,
    armRaw: true,
    prop: opts.prop ?? null,
    talk: opts.talk ? Math.round(opts.talk * 5) / 5 : 0,
    phase: opts.walkPhase ? Math.round(opts.walkPhase * 12) / 12 : 0,
    facing: opts.facing ?? 0,
    flush: opts.flush,
    seed,
  };

  const key = [
    tag, opts.side ? "S" : "F", drawOpts.mode, drawOpts.expr, drawOpts.blink ? 1 : 0,
    drawOpts.lean, drawOpts.headTilt, drawOpts.arm ?? "", drawOpts.armK ?? "",
    typeof drawOpts.prop === "string" ? drawOpts.prop : Array.isArray(drawOpts.prop) ? `h${Math.round(drawOpts.prop[1] * 20)}` : "",
    drawOpts.talk, drawOpts.phase, drawOpts.look, drawOpts.flush ?? 0,
  ].join("|");

  out.actors.push({
    key,
    draw: (p) => opts.side
      ? bodySide(p, o, { ...drawOpts, mode: drawOpts.mode === "stand" ? "stand" : "march", phase: drawOpts.phase })
      : bodyFront(p, o, drawOpts),
    x: pos[0], y: pos[1], z: pos[2],
    scale, mirror: opts.mirror, roll: opts.roll, sy: breath,
  });

  // Soft transparent radial contact shadow right under soles (zero square edge!)
  out.fxs.push({
    key: `softShadow|${Math.round(scale * 10)}`,
    cw: 256, ch: 256,
    draw: (p) => fxSoftShadow(p),
    x: pos[0], y: pos[1] + 0.035, z: pos[2],
    w: 1.05 * scale, h: 0.65 * scale,
    mode: "soft", flat: true,
  });
};

// ---------------- Master Scene Staging ----------------
export const stage = (id: number, f: number, torches: V3[], lanterns: V3[]): StageOut => {
  const out: StageOut = { actors: [], fxs: [] };
  const t = f / FPS;

  // Flickering warm HDR lantern & torch glow cards across the active zone
  if (id === SH.s1_aerial || id === SH.s3_sneak || id === SH.s3_roll || id === SH.s4_campfire ||
      id === SH.s5_curious || id === SH.s6_sword || id === SH.s6_crowd || id === SH.s9_giant || id === SH.s9_boom) {
    const fl = Math.floor(f / 2) % 6;
    for (let i = 0; i < torches.length; i++) {
      const [tx, ty, tz] = torches[i];
      // Show distant torches during aerial & wide shots; keep close camp torches always lit
      if (id !== SH.s1_aerial && tz > 56) continue;
      const pulse = 0.85 + 0.22 * Math.sin(t * 7.5 + i * 2.1);
      out.fxs.push({
        key: `torchFlame|${(fl + i) % 6}`, cw: 128, ch: 128,
        draw: (p) => fxFlame(p, (fl + i) % 6),
        x: tx, y: ty + 0.12, z: tz,
        w: 0.52 * pulse, h: 0.72 * pulse,
        mode: "add", tint: 1.8,
      });
      out.fxs.push({
        key: "torchGlow", cw: 128, ch: 128,
        draw: (p) => fxGlow(p, 255, 160, 50),
        x: tx, y: ty + 0.1, z: tz,
        w: 1.8 * pulse, h: 1.8 * pulse,
        mode: "add", tint: 1.15, opacity: 0.55,
      });
    }
  }

  // Hero Campfire Flames (Scenes 4, 5, 6, 9a)
  if (id === SH.s4_campfire || id === SH.s5_curious || id === SH.s6_sword || id === SH.s6_crowd || id === SH.s9_giant) {
    const fl = Math.floor(f / 2) % 8;
    const pulse = 0.92 + 0.16 * Math.sin(t * 9.0);
    out.fxs.push({
      key: `campFlame|${fl}`, cw: 256, ch: 256,
      draw: (p) => fxFlame(p, fl),
      x: CAMP_FIRE[0], y: 0.65, z: CAMP_FIRE[2],
      w: 1.15 * pulse, h: 1.45 * pulse,
      mode: "add", tint: 2.2,
    });
    out.fxs.push({
      key: "campGlow", cw: 256, ch: 256,
      draw: (p) => fxGlow(p, 255, 145, 40),
      x: CAMP_FIRE[0], y: 0.8, z: CAMP_FIRE[2],
      w: 3.8 * pulse, h: 3.4 * pulse,
      mode: "add", tint: 1.25, opacity: 0.6,
    });
  }

  // Fortress & Forge Lantern Glows
  if (id === SH.s1_aerial || id === SH.s1_bomb_cu || id === SH.s2_forge || id === SH.s10_dawn) {
    for (let i = 0; i < lanterns.length; i++) {
      const [lx, ly, lz] = lanterns[i];
      const isForge = lx > 50;
      if ((id === SH.s1_bomb_cu || id === SH.s2_forge) !== isForge) continue;
      const pulse = 0.94 + 0.1 * Math.sin(t * 5.2 + i);
      out.fxs.push({
        key: "lanternGlow", cw: 128, ch: 128,
        draw: (p) => fxGlow(p, 255, 195, 95),
        x: lx, y: ly, z: lz,
        w: 1.9 * pulse, h: 1.9 * pulse,
        mode: "add", tint: 1.4, opacity: 0.65,
      });
    }
  }

  // ---------------- SCENE 1a: Aerial Fortress & 10,000 Samurai Valley ----------------
  if (id === SH.s1_aerial) {
    // Artisan standing small on the fortress battlements looking out over the sea of torches
    placeChar(out, f, "art_s1", ARTISAN, [0.4, WALL_Y, WALL_Z + 1.0], { expr: "worried", look: 0.3 }, 1);
    // Two city guards with spears along the rampart
    placeChar(out, f, "guard_w1", { ...CAPTAIN, hat: "helm", spear: true, jacket: "#384664", moustache: undefined, beard: undefined, build: "adult" },
      [-3.0, WALL_Y, WALL_Z + 1.0], { expr: "nervous_ring", look: 0.4 }, 11);
    placeChar(out, f, "guard_w2", { ...CAPTAIN, hat: "helm", spear: true, jacket: "#384664", moustache: undefined, beard: undefined, build: "adult" },
      [3.6, WALL_Y, WALL_Z + 1.0], { expr: "worried", look: -0.3 }, 12);
    // Tiny distant samurai patrols in the valley clearing below
    for (let i = 0; i < 8; i++) {
      const sx = -10 + i * 2.9;
      const sz = 32 + (i % 3) * 5;
      placeChar(out, f, `sam_far_${i}`, samurai(i, { spear: i % 2 === 0 }), [sx, 0, sz], { expr: "determined", mode: "stroll", walkPhase: t * 0.4 + i * 0.3 }, 20 + i);
    }
  }

  // ---------------- SCENE 2: Blacksmith Forge Confrontation ----------------
  if (id === SH.s2_forge) {
    const pushK = hit(f - EV.S2_PUSH_BACK, 6, 0.25);
    const pointK = hit(f - EV.S2_GET_OUT, 6, 0.28);
    const talking = f >= EV.S2_DISMISS && f < EV.S3_START - 6 ? Math.abs(Math.sin(t * 16)) * 0.85 : 0;

    // Young Artisan on left, eagerly presenting the iron bomb -> recoiling when Captain shoves it back!
    const artX = at("forge", -0.62 - pushK * 0.22, 0, -0.45);
    const artExpr: Expr = f < EV.S2_PUSH_BACK ? "awkward" : f < EV.S2_GET_OUT ? "alarmed" : "gloom";
    placeChar(out, f, "art_s2", ARTISAN, artX, {
      expr: artExpr,
      look: 0.8,
      lean: f < EV.S2_PUSH_BACK ? 9 : -10 * pushK,
      prop: "bomb",
    }, 1);

    // Gruff Captain on right, eyeing bomb sceptically -> shoving -> furiously pointing out the door!
    const capExpr: Expr = f < EV.S2_CAPTAIN_LOOK ? "unamused" : f < EV.S2_DISMISS ? "annoyed" : "yell";
    placeChar(out, f, "cap_s2", CAPTAIN, at("forge", 0.62, 0, -0.45), {
      expr: capExpr,
      look: f >= EV.S2_GET_OUT ? 0.9 : -0.8,
      lean: f >= EV.S2_GET_OUT ? 14 * pointK : f >= EV.S2_PUSH_BACK ? -12 * pushK : -4,
      arm: f >= EV.S2_GET_OUT ? "point" : f >= EV.S2_PUSH_BACK ? "reach" : "hips",
      armK: f >= EV.S2_GET_OUT ? pointK : f >= EV.S2_PUSH_BACK ? pushK : 1,
      mirror: f < EV.S2_GET_OUT,
      talk: talking,
      flush: f >= EV.S2_DISMISS ? 0.55 : 0,
    }, 2);
  }

  // ---------------- SCENE 3a: Sneaking out past snoring Captain ----------------
  if (id === SH.s3_sneak) {
    const u = clamp01((f - EV.S3_START) / (EV.S3_LIGHT_FUSE - EV.S3_START));
    // Snoring Captain slumped peacefully near the ridge watch post in background
    placeChar(out, f, "cap_snore", CAPTAIN, [1.5, hillY(11.5), 11.5], {
      mode: "sit", expr: "sleepy", headTilt: 14 + Math.sin(t * 2.2) * 5, lean: -8,
    }, 2);
    // Young Artisan tiptoeing stealthily behind bushes carrying the iron bomb!
    const z = 8.2 + u * 5.2;
    placeChar(out, f, "art_sneak", ARTISAN, [-1.0 + u * 0.6, hillY(z), z], {
      mode: "stroll", walkPhase: t * 1.15, expr: "plotting", look: 0.7, lean: 14, prop: "bomb",
    }, 1);
  }

  // ---------------- SCENE 3b: Lighting short fuse & pushing bomb down hillside ----------------
  if (id === SH.s3_roll) {
    const pushK = hit(f - EV.S3_ROLL_START, 6, 0.25);
    const b = bombWorldAt(id, f).pos;
    // Artisan crouched at top of ridge lighting fuse then giving the bomb a firm push!
    placeChar(out, f, "art_push", ARTISAN, [-0.55, hillY(8.0), 7.8], {
      mode: "stand",
      expr: f < EV.S3_ROLL_START ? "determined" : "smirk",
      look: 0.6,
      lean: 16 + pushK * 10,
      arm: "reach",
      armK: 0.4 + pushK * 0.6,
    }, 1);
    // Little dust puff behind rolling bomb
    if (f > EV.S3_ROLL_START + 4 && f % 6 < 4) {
      out.fxs.push({
        key: `rollDust|${f % 4}`, cw: 128, ch: 128,
        draw: (p) => fxPuff(p, (f % 6) / 6),
        x: b[0], y: b[1] + 0.1, z: b[2] - 0.35,
        w: 0.65, h: 0.55, mode: "soft", opacity: 0.45,
      });
    }
  }

  // ---------------- SCENE 4: Bomb stops by campfire -> Guards flee -> Awkward wait ----------------
  if (id === SH.s4_campfire) {
    const fleeU = smoother(clamp01((f - EV.S4_GUARDS_FLEE) / 28));
    const startled = f >= EV.S4_BOMB_STOP - 6;
    // Guard 1 (left of campfire): panics and dives behind left wooden crates!
    const g1x = -1.2 - fleeU * 2.55;
    const g1z = 33.8 - fleeU * 0.4;
    placeChar(out, f, "guard_c1", samurai(0, { spear: !startled }), [g1x, 0, g1z], {
      mode: fleeU > 0.05 && fleeU < 0.92 ? "march" : fleeU >= 0.92 ? "sit" : "stand",
      walkPhase: t * 3.4,
      expr: startled ? "alarmed" : "unbothered",
      arm: startled && fleeU < 0.9 ? "up" : undefined,
      lean: startled ? -16 * (1 - fleeU) + 12 * fleeU : 0,
      mirror: true,
    }, 31);
    // Guard 2 (right of campfire): drops spear and dives behind right crates!
    const g2x = 2.4 + fleeU * 2.1;
    const g2z = 34.4 - fleeU * 0.5;
    placeChar(out, f, "guard_c2", samurai(1, { spear: !startled }), [g2x, 0, g2z], {
      mode: fleeU > 0.05 && fleeU < 0.92 ? "march" : fleeU >= 0.92 ? "sit" : "stand",
      walkPhase: t * 3.6 + 0.4,
      expr: startled ? "overwhelmed" : "neutral",
      arm: startled && fleeU < 0.9 ? "up" : undefined,
      lean: startled ? 14 : 0,
    }, 32);
  }

  // ---------------- SCENE 5: Curious Samurai sneaks up, pokes & shakes bomb ----------------
  if (id === SH.s5_curious) {
    const walkU = smoother(clamp01((f - EV.S5_START) / (EV.S5_POKE - EV.S5_START)));
    const picked = f >= EV.S5_PICKUP;
    const shaking = f >= EV.S5_PICKUP + 10 && f < EV.S5_SHAKE_END;
    const sx = -2.2 + walkU * 1.75;
    const shakeRoll = shaking ? Math.sin(f * 1.45) * 0.09 : 0;
    const expr: Expr = !picked ? "nervous_ring" : shaking ? "puzzled" : f < EV.S5_INTRIGUED ? "thinking" : "delighted";
    placeChar(out, f, "sam_curious", samurai(2), [sx, 0, 34.0], {
      mode: walkU < 0.95 ? "stroll" : "stand",
      walkPhase: t * 1.4,
      expr,
      look: picked ? 0.1 : 0.75,
      lean: !picked ? 14 : shaking ? Math.sin(f * 1.45) * 10 : 5,
      prop: picked ? "bomb" : "katana",
      roll: shakeRoll,
    }, 40);
    // Peeking scared buddy behind right crate
    placeChar(out, f, "guard_peek", samurai(1), [CRATE_R[0] + 0.5, 0, CRATE_R[2] + 0.4], {
      mode: "sit", expr: "worried", look: -0.8,
    }, 32);
  }

  // ---------------- SCENE 6a: Katana smash -> TRANG! Blade snaps! ----------------
  if (id === SH.s6_sword) {
    const hitDf = f - EV.S6_SWORD_HIT;
    const snapped = f >= EV.S6_SWORD_SNAP - 12;
    const windup = clamp01((f - EV.S6_START) / (EV.S6_SWORD_HIT - EV.S6_START));
    const strikeK = hitDf < 0 ? -windup * 16 : hit(hitDf, 4, 0.35) * 20;
    placeChar(out, f, "sam_sword", samurai(2), [-0.75, 0, 33.9], {
      expr: hitDf < 0 ? "determined" : snapped ? "alarmed" : "yell",
      lean: strikeK,
      prop: snapped ? "katana_broken" : "katana",
      look: 0.7,
    }, 40);
    // Two watching samurai reacting in shock/laughter
    placeChar(out, f, "sam_watch1", samurai(0), [1.6, 0, 34.8], {
      expr: snapped ? "laugh_xd" : "nervous_ring", lean: snapped ? -10 : 6, look: -0.7,
    }, 41);
    placeChar(out, f, "sam_watch2", samurai(3), [-2.5, 0, 35.1], {
      expr: snapped ? "delighted" : "thinking", lean: snapped ? 8 : 4, look: 0.7,
    }, 42);

    // Metallic comic spark burst + flying snapped blade fragment!
    if (hitDf >= 0 && hitDf < 14) {
      out.fxs.push({
        key: `spark|${Math.min(6, Math.floor(hitDf / 2))}`, cw: 256, ch: 256,
        draw: (p) => fxSparkBurst(p, hitDf / 14),
        x: CAMP_BOMB_STOP[0], y: 0.38, z: CAMP_BOMB_STOP[2] - 0.1,
        w: 1.45, h: 1.45, mode: "add", tint: 2.5,
      });
    }
    if (hitDf >= 2 && hitDf < 34) {
      const ft = (hitDf - 2) / 30;
      out.fxs.push({
        key: "brokenBlade", cw: 256, ch: 256,
        draw: (p) => fxBrokenBlade(p),
        x: CAMP_BOMB_STOP[0] + ft * 3.8,
        y: 0.45 + ft * 5.2 - 4.9 * ft * ft,
        z: CAMP_BOMB_STOP[2] - ft * 1.1,
        w: 0.85, h: 0.85, mode: "cut", roll: ft * 14,
      });
    }
  }

  // ---------------- SCENE 6b: Whole Samurai Camp Crowding, Betting & Whacking ----------------
  if (id === SH.s6_crowd) {
    // 14 samurai arranged in a lively ring around the bomb, laughing, waving coins & whacking!
    const ringCount = 14;
    for (let i = 0; i < ringCount; i++) {
      // leave front camera corridor (-50°..+50° toward -Z) open so bomb stays 100% visible!
      const ang = -0.35 + (i / (ringCount - 1)) * (Math.PI + 0.7);
      const rad = i < 6 ? 2.4 + (i % 2) * 0.5 : 3.9 + (i % 3) * 0.65;
      const sx = CAMP_BOMB_STOP[0] + Math.cos(ang) * rad;
      const sz = CAMP_BOMB_STOP[2] + Math.sin(ang) * rad;
      const isWhacker = i === 2 || i === 4;
      let whackLean = 0;
      if (isWhacker) {
        for (const wf of [EV.S6_WHACK_1, EV.S6_WHACK_2, EV.S6_WHACK_3]) {
          const d = f - wf;
          if (d >= -6 && d < 12) whackLean = d < 0 ? -12 : hit(d, 4, 0.3) * 20;
        }
      }
      const hop = Math.abs(Math.sin(t * 5.5 + i * 1.1)) * 0.14;
      const prop: Prop = isWhacker ? "club" : i % 3 === 0 ? "coins" : i % 4 === 1 ? "katana" : null;
      placeChar(out, f, `crowd_${i}`, samurai(i, { spear: i % 5 === 0 }), [sx, hop, sz], {
        expr: i % 3 === 0 ? "laugh_xd" : i % 2 === 0 ? "delighted" : "smug",
        arm: prop ? undefined : i % 2 === 0 ? "fist" : "hips",
        prop,
        lean: whackLean || (i % 2 === 0 ? 6 : -6),
        look: sx > 0 ? -0.6 : 0.6,
      }, 50 + i);
    }
    // Sparks on each crowd whack!
    for (const wf of [EV.S6_WHACK_1, EV.S6_WHACK_2, EV.S6_WHACK_3]) {
      const df = f - wf;
      if (df >= 0 && df < 10) {
        out.fxs.push({
          key: `whackSpark|${Math.floor(df / 2)}`, cw: 256, ch: 256,
          draw: (p) => fxSparkBurst(p, df / 10),
          x: CAMP_BOMB_STOP[0], y: 0.36, z: CAMP_BOMB_STOP[2] - 0.15,
          w: 1.15, h: 1.15, mode: "add", tint: 2.2,
        });
      }
    }
  }

  // ---------------- SCENE 8: Ghosted Oblivious Samurai Silhouettes behind Macro Fuse ----------------
  if (id === SH.s8_macro) {
    // Subtle dark ghost silhouettes hammering outside the shell while the fuse creeps inside!
    const swing = Math.sin(t * 5.2);
    for (const [gx, gz, s] of [[-1.65, -2.6, 0], [1.65, -2.6, 1]] as const) {
      out.fxs.push({
        key: `ghostSam|${s}|${Math.round(swing * 4)}`, cw: 300, ch: 500,
        draw: (p) => {
          p.g.save();
          p.g.scale(0.5, 0.5);
          bodyFront(p, samurai(s, { jacket: "#181d30", cap: "#141828", plume: "#4a5478", skin: "#303a56" }), {
            mode: "stand", expr: "laugh_xd", prop: "club", arm: "up", lean: (s ? -1 : 1) * (10 + swing * 12), seed: 80 + s,
          });
          p.g.restore();
        },
        x: CUT_CENTER[0] + gx, y: CUT_CENTER[1] + 0.1, z: CUT_CENTER[2] + gz,
        w: 1.65, h: 2.75, mode: "soft", opacity: 0.24,
      });
    }
  }

  // ---------------- SCENE 9a: Giant Samurai Raises Huge Sledgehammer ----------------
  if (id === SH.s9_giant) {
    const liftK = hit(f - EV.S9_HAMMER_UP, 10, 0.2);
    // MASSIVE Giant Samurai (1.38× scale!) hoisting huge iron sledgehammer right over the bomb!
    placeChar(out, f, "giant_sam", GIANT_SAMURAI, [-0.15, 0, 34.4], {
      scale: 1.38,
      expr: liftK > 0.4 ? "laugh_xd" : "smug",
      lean: -8 * liftK,
      prop: "sledge",
      look: 0,
    }, 99);
    // Cheering samurai audience flanking him
    for (const [sx, sz, k] of [[-2.4, 35.2, 0], [2.3, 35.0, 1], [-3.8, 36.2, 2], [3.6, 36.0, 3]] as const) {
      placeChar(out, f, `giant_fan_${k}`, samurai(k), [sx, Math.abs(Math.sin(t * 6 + k)) * 0.1, sz], {
        expr: "delighted", arm: "up", prop: k % 2 === 0 ? "coins" : null, look: sx > 0 ? -0.7 : 0.7,
      }, 90 + k);
    }
  }

  // ---------------- SCENE 10a: Smoking Blasted Camp Ruins at Dawn ----------------
  if (id === SH.s10_ruins) {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const sx = CAMP_BOMB_STOP[0] + Math.cos(ang) * (1.2 + (i % 2) * 1.4);
      const sz = CAMP_BOMB_STOP[2] + Math.sin(ang) * (1.2 + (i % 2) * 1.2);
      const drift = ((t * 0.45 + i * 0.3) % 1);
      out.fxs.push({
        key: `ruinSmoke|${i}|${Math.floor(f / 4) % 4}`, cw: 256, ch: 256,
        draw: (p) => fxSmokePlume(p, i + (f % 12) * 0.1),
        x: sx + drift * 0.9, y: 1.2 + drift * 2.4, z: sz,
        w: 2.8 + drift * 1.4, h: 3.2 + drift * 1.6,
        mode: "soft", opacity: 0.55 * (1 - drift * 0.5),
      });
    }
    // Dazed smoking samurai sitting stunned on the edge of the crater
    placeChar(out, f, "sam_dazed1", samurai(0, { hat: null, hair: "#1a1820" }), [-4.8, 0, 35.4], {
      mode: "sit", expr: "cringe", headTilt: 12,
    }, 61);
    placeChar(out, f, "sam_dazed2", samurai(2, { hat: null }), [4.9, 0, 34.8], {
      mode: "sit", expr: "overwhelmed", headTilt: -14,
    }, 62);
  }

  // ---------------- SCENE 10b: Young Artisan Smiling Calmly on Fortress Wall at Dawn ----------------
  if (id === SH.s10_dawn) {
    const smileU = smooth((f - EV.S10_PATIENT) / 24);
    placeChar(out, f, "art_dawn", ARTISAN, ARTISAN_WALL, {
      expr: smileU > 0.45 ? "smug_content" : "content",
      arm: "hips",
      lean: -3 * smileU,
      headTilt: -4 * smileU,
      look: 0.25,
    }, 1);
    // Warm distant orange horizon glow on the valley side
    out.fxs.push({
      key: "dawnGlow", cw: 256, ch: 256,
      draw: (p) => fxGlow(p, 255, 165, 85),
      x: 1.5, y: WALL_Y + 0.8, z: WALL_Z + 14,
      w: 16, h: 12, mode: "add", tint: 1.15, opacity: 0.45,
    });
  }

  return out;
};
