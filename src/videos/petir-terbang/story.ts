// Frame-exact story timeline & camera choreography for "Petir Terbang" (Bigeokjincheolloe).
// Synced precisely to the real uploaded voiceover (83.23 s -> 2500 frames @ 30 fps; explosion peak at f2214 / 73.81 s).
import type { LightName } from "./lights";
import {
  V3, SetName, WALL_Y, WALL_Z, ARTISAN_WALL,
  FORGE_TABLE_H, FORGE_BOMB,
  CAMP_BOMB_STOP, CUT_CENTER, hillY, at,
} from "./layout";

export type { V3 };
export const FPS = 30;
export const D0 = 0;
export const TOTAL = 2500; // 83.33 s (voice ends at 83.23 s)

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };

// ---------------- Exact VO Beat Anchors (frames @ 30 fps, measured from voice.wav) ----------------
export const EV = {
  // Scene 1: Hook (0.00 - 10.35s)
  S1_START: 0,
  S1_TEN_THOUSAND: 30,      // "ada 10.000 samurai..."
  S1_SNAP_BOMB: 192,        // 6.40s: "Satu-satunya senjatamu?" -> snap zoom to dull iron bomb
  S1_DUD_BOMB: 241,         // 8.03s: "Bom buatan sendiri yang nggak mau meledak."

  // Scene 2: Setup / Forge (10.35 - 17.05s)
  S2_START: 310,            // 10.33s: "Kamu tunjukin ke kaptenmu..."
  S2_CAPTAIN_LOOK: 366,     // 12.20s: "Dia lihat sebentar..."
  S2_PUSH_BACK: 402,        // 13.40s: "terus balikin."
  S2_DISMISS: 432,          // 14.40s: "Bom yang nggak meledak?"
  S2_GET_OUT: 475,          // 15.83s: "Keluar dari tokoku."

  // Scene 3: Infiltration (17.05 - 23.75s)
  S3_START: 511,            // 17.03s: "Tapi malam itu, begitu kaptennya tidur..."
  S3_SNEAK_OUT: 555,        // 18.50s: sneaking outside in bushes
  S3_LIGHT_FUSE: 608,       // 20.27s: close-up lighting short fuse & pushing bomb
  S3_ROLL_START: 635,       // 21.17s: bomb rolls down hillside toward camp

  // Scene 4: Escalation - Suspense (23.75 - 32.50s)
  S4_START: 712,            // 23.73s: "Bomnya berhenti di dekat api unggun..."
  S4_BOMB_STOP: 745,        // 24.83s: bomb settles by campfire
  S4_GUARDS_FLEE: 785,      // 26.17s: "para penjaga langsung lari cari perlindungan."
  S4_ONE_MIN: 862,          // 28.73s: "Satu menit."
  S4_TWO_MIN: 896,          // 29.87s: "Dua menit."
  S4_NOTHING: 936,          // 31.20s: "Nggak terjadi apa-apa."

  // Scene 5: Escalation - Curious (32.50 - 41.58s)
  S5_START: 975,            // 32.50s: "Lalu ada satu orang yang mengendap..."
  S5_POKE: 1036,            // 34.53s: poking bomb with sword hilt
  S5_PICKUP: 1055,          // 35.17s: "mengambilnya, dan mengocok-ngocoknya."
  S5_SHAKE_END: 1110,       // 37.00s: "Bom gagal, tapi tersegel rapat..."
  S5_INTRIGUED: 1180,       // 39.33s: "Pasti ada sesuatu yang bagus di dalamnya."

  // Scene 6: Escalation - Comedy & Crowd (41.58 - 51.09s)
  S6_START: 1247,           // 41.57s: "Dia menghantam bom itu pakai pedang..."
  S6_SWORD_HIT: 1282,       // 42.73s: TRANG! sword hits bomb
  S6_SWORD_SNAP: 1306,      // 43.53s: "pedangnya malah patah!"
  S6_CROWD_PULL: 1355,      // 45.17s: "Satu kamp berkerumun, bertaruh..."
  S6_WHACK_1: 1465,         // 48.83s: "dan satu per satu mulai memukulnya."
  S6_WHACK_2: 1488,
  S6_WHACK_3: 1508,

  // Scene 7: Reveal / X-Ray Cutaway (51.09 - 60.36s)
  S7_START: 1533,           // 51.10s: "Jadi, apa isinya?"
  S7_NAME: 1590,            // 53.00s: "Namanya petir terbang."
  S7_TUBE: 1659,            // 55.30s: "Di dalam bola itu ada tabung kayu kecil..."

  // Scene 8: Twist - Macro Burning Fuse (60.36 - 66.65s)
  S8_START: 1811,           // 60.37s: "Sumbunya nggak habis terbakar dalam hitungan detik..."
  S8_CREEP: 1898,           // 63.27s: "Apinya merambat pelan-pelan di dalam tabung..."

  // Scene 9: Climax & Explosion (66.65 - 76.43s)
  S9_GIANT: 2000,           // 66.67s: "Dan tepat saat orang terbesar di kamp itu mengangkat palu..."
  S9_HAMMER_UP: 2060,       // 68.67s: sledgehammer raised high overhead
  S9_MACRO_1MM: 2142,       // 71.40s: [whispers] "sumbunya sampai ke bubuk mesiu."
  S9_BOOM: 2214,            // 73.80s: EXACT EXPLOSION FRAME (matches voice.wav -10.9 dB peak!)
  S9_RUMBLE_END: 2292,      // 76.40s: smoke clears

  // Scene 10: Punchline & CTA (76.43 - 83.33s)
  S10_AFTERMATH: 2293,      // 76.43s: "Bom itu nggak gagal." (wide blasted camp)
  S10_PATIENT: 2345,        // 78.17s: "Dia cuma sabar." -> cut to artisan on fortress wall at dawn
  S10_CTA: 2395,            // 79.83s: "Kalau kamu yang bikin bom ini..."
} as const;

// ---------------- Shots ----------------
export type Light = LightName;
export type ShotDef = {
  id: number;
  name: string;
  a: number;
  b: number;
  light: Light;
  set: SetName;
  sunAz?: number;
  sunEl?: number;
  cut?: boolean; // true = hard cut, false = short dissolve
};

const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number; cut?: boolean }?][] = [
  ["s1_aerial",    0,               "night",  "fort",    { sunAz: -35, sunEl: 32, cut: true }],
  ["s1_bomb_cu",   EV.S1_SNAP_BOMB, "night",  "forge",   { sunAz: 130, sunEl: 35, cut: true }],
  ["s2_forge",     EV.S2_START,     "night",  "forge",   { sunAz: 145, sunEl: 35, cut: false }],
  ["s3_sneak",     EV.S3_START,     "night",  "camp",    { sunAz: -45, sunEl: 30, cut: false }],
  ["s3_roll",      EV.S3_LIGHT_FUSE,"night",  "camp",    { sunAz: -35, sunEl: 28, cut: true }],
  ["s4_campfire",  EV.S4_START,     "night",  "camp",    { sunAz: -30, sunEl: 30, cut: true }],
  ["s5_curious",   EV.S5_START,     "night",  "camp",    { sunAz: -25, sunEl: 32, cut: true }],
  ["s6_sword",     EV.S6_START,     "night",  "camp",    { sunAz: -30, sunEl: 32, cut: true }],
  ["s6_crowd",     EV.S6_CROWD_PULL,"night",  "camp",    { sunAz: -35, sunEl: 35, cut: true }],
  ["s7_xray",      EV.S7_START,     "night",  "cutaway", { sunAz: 120, sunEl: 40, cut: false }],
  ["s8_macro",     EV.S8_START,     "night",  "cutaway", { sunAz: 115, sunEl: 35, cut: true }],
  ["s9_giant",     EV.S9_GIANT,     "night",  "camp",    { sunAz: -20, sunEl: 28, cut: true }],
  ["s9_fuse_1mm",  EV.S9_MACRO_1MM, "night",  "cutaway", { sunAz: 110, sunEl: 35, cut: true }],
  ["s9_boom",      EV.S9_BOOM,      "golden", "camp",    { sunAz: 10,  sunEl: 14, cut: true }],
  ["s10_ruins",    EV.S10_AFTERMATH,"golden", "camp",    { sunAz: 12,  sunEl: 10, cut: false }],
  ["s10_dawn",     EV.S10_PATIENT,  "golden", "fort",    { sunAz: 8,   sunEl: 8,  cut: true }],
];

export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([name, a, light, set, opts], i) => ({
  id: i + 1,
  name,
  a,
  b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL,
  light,
  set,
  ...(opts ?? {}),
}));

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const XFADE: Record<number, number> = Object.fromEntries(
  SHOTS.filter((s) => s.id > 1 && !s.cut).map((s) => [s.id, 10])
);

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- Bomb world position & roll progress ----------------
export const bombWorldAt = (id: number, f: number): { pos: V3; rotX: number; visible: boolean; lit: boolean } => {
  // Forge table (Scene 1b & Scene 2)
  if (id === SH.s1_bomb_cu) {
    return { pos: FORGE_BOMB, rotX: 0, visible: true, lit: false };
  }
  if (id === SH.s2_forge) {
    // held by artisan in 2D card during Scene 2; keep 3D bomb hidden on table until shove or keep on bench
    return { pos: at("forge", -0.85, FORGE_TABLE_H + 0.17, -0.15), rotX: 0, visible: false, lit: false };
  }
  // Scene 3b: lighting fuse on hilltop & rolling down slope into camp
  if (id === SH.s3_roll) {
    const u = clamp01((f - EV.S3_ROLL_START) / (EV.S4_START - EV.S3_ROLL_START));
    const z = 8.5 + u * u * 18.5; // accelerates down slope (physics!)
    return { pos: [-0.2, hillY(z) + 0.17, z], rotX: u * u * 22, visible: true, lit: f >= EV.S3_LIGHT_FUSE + 8 };
  }
  // Scene 4: rolls into campfire clearing and stops at CAMP_BOMB_STOP
  if (id === SH.s4_campfire) {
    const u = smoother((f - EV.S4_START) / (EV.S4_BOMB_STOP - EV.S4_START));
    const z = 27.0 + u * (CAMP_BOMB_STOP[2] - 27.0);
    return { pos: [CAMP_BOMB_STOP[0], 0.17, z], rotX: 22 + u * 10, visible: true, lit: false };
  }
  // Scene 5: on ground until curious samurai picks it up & shakes it
  if (id === SH.s5_curious) {
    const picked = f >= EV.S5_PICKUP && f < EV.S6_START;
    return { pos: CAMP_BOMB_STOP, rotX: 32, visible: !picked, lit: false };
  }
  // Scene 6 & Scene 9a: sitting right in the centre clearing being whacked!
  if (id === SH.s6_sword || id === SH.s6_crowd || id === SH.s9_giant) {
    let jolt = 0;
    for (const hitF of [EV.S6_SWORD_HIT, EV.S6_WHACK_1, EV.S6_WHACK_2, EV.S6_WHACK_3]) {
      const df = f - hitF;
      if (df >= 0 && df < 8) jolt += Math.sin(df * 1.9) * Math.exp(-df * 0.4) * 0.04;
    }
    return { pos: [CAMP_BOMB_STOP[0] + jolt, 0.17 + Math.abs(jolt) * 0.6, CAMP_BOMB_STOP[2]], rotX: 32, visible: true, lit: false };
  }
  return { pos: CAMP_BOMB_STOP, rotX: 0, visible: false, lit: false };
};

// ---------------- Spiral fuse burn progress (0 = top entry, 1 = reaches black gunpowder) ----------------
export const fuseProgressAt = (f: number): number => {
  if (f < EV.S7_START) return 0.18;
  if (f < EV.S8_START) return 0.20 + 0.12 * clamp01((f - EV.S7_START) / (EV.S8_START - EV.S7_START));
  if (f < EV.S9_GIANT) return 0.32 + 0.50 * clamp01((f - EV.S8_START) / (EV.S9_GIANT - EV.S8_START));
  if (f < EV.S9_MACRO_1MM) return 0.82 + 0.08 * clamp01((f - EV.S9_GIANT) / (EV.S9_MACRO_1MM - EV.S9_GIANT));
  // Scene 9b: extreme close-up creeping the final 1 mm to the gunpowder at f2214!
  return 0.90 + 0.10 * clamp01((f - EV.S9_MACRO_1MM) / (EV.S9_BOOM - EV.S9_MACRO_1MM));
};

// ---------------- Impact shakes (flip-sign decay over 7-18 frames) ----------------
const KICKS: [number, number, number][] = [
  [EV.S1_SNAP_BOMB, 0.08, 6],
  [EV.S2_PUSH_BACK, 0.06, 6],
  [EV.S6_SWORD_HIT, 0.16, 9],
  [EV.S6_WHACK_1, 0.07, 6],
  [EV.S6_WHACK_2, 0.07, 6],
  [EV.S6_WHACK_3, 0.08, 6],
  [EV.S9_BOOM, 0.45, 22],
  [EV.S9_BOOM + 36, 0.18, 12],
];

const shakeAt = (f: number): [number, number, number] => {
  let sx = 0, sy = 0, sr = 0;
  for (const [f0, amp, len] of KICKS) {
    const df = f - f0;
    if (df >= 0 && df < len) {
      const k = amp * (1 - df / len) * (df % 2 === 0 ? 1 : -1);
      sx += k * 0.45;
      sy += k * 0.65;
      sr += k * 0.08;
    }
  }
  return [sx, sy, sr];
};

// ---------------- Camera Choreography (never static; every hold creeps, smooth glides) ----------------
export type CamState = { pos: V3; look: V3; fov: number; roll: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const camAt = (id: number, f: number): CamState => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const [sx, sy, sr] = shakeAt(f);

  let pos: V3 = [0, 3, -10];
  let look: V3 = [0, 1.5, 10];
  let fov = 42;
  let roll = 0;

  switch (id) {
    case SH.s1_aerial: {
      // Wide aerial sweep cleanly above the ancient fortress battlements looking across 10,000 samurai tents & torches
      const k = smoother(u);
      pos = lerp3([-3.2, WALL_Y + 8.6, WALL_Z - 1.5], [1.6, WALL_Y + 5.2, WALL_Z + 5.5], k);
      look = lerp3([0, 1.8, 56], [0.2, 1.0, 40], k);
      fov = lerp(48, 44, k);
      roll = lerp(-0.015, 0.012, k);
      break;
    }
    case SH.s1_bomb_cu: {
      // Snap zoom onto the dull matte black iron bomb sitting silently on the dim forge workbench
      const snap = smoother(clamp01((f - s.a) / 14));
      const creep = clamp01((f - s.a - 14) / Math.max(1, s.b - s.a - 14));
      pos = lerp3(
        at("forge", 0.5, FORGE_TABLE_H + 1.25, 2.85),
        at("forge", 0.14, FORGE_TABLE_H + 0.52, 1.28),
        snap
      );
      pos = lerp3(pos, at("forge", -0.05, FORGE_TABLE_H + 0.44, 1.05), creep);
      look = [FORGE_BOMB[0], FORGE_BOMB[1] + 0.03, FORGE_BOMB[2]];
      fov = lerp(44, 34, snap) - creep * 2;
      break;
    }
    case SH.s2_forge: {
      // Medium shot inside blacksmith forge: BOTH Artisan (left) and Captain (right) cleanly inside 9:16 frame!
      const push = smoother(clamp01((f - EV.S2_PUSH_BACK) / 35));
      pos = lerp3(at("forge", 0.0, 1.52, 5.75), at("forge", 0.15, 1.48, 5.15), push * 0.6 + u * 0.4);
      look = lerp3(at("forge", 0.0, 1.12, -0.35), at("forge", 0.18, 1.14, -0.35), push);
      fov = lerp(42, 39, push);
      break;
    }
    case SH.s3_sneak: {
      // Clear stealth tracking shot above ridge bushes: Artisan sneaking with bomb + snoring Captain behind
      pos = lerp3([-1.35, 4.95, 5.2], [-0.85, 4.35, 8.1], u);
      look = lerp3([-0.1, 3.2, 11.4], [0.1, 2.7, 13.8], u);
      fov = 42;
      roll = -0.02;
      break;
    }
    case SH.s3_roll: {
      // Close-up lighting tiny fuse -> tracking iron bomb rolling down the dark hill toward enemy camp
      const b = bombWorldAt(id, f).pos;
      const rollU = smoother(clamp01((f - EV.S3_ROLL_START) / 45));
      pos = lerp3([-1.45, hillY(8.5) + 0.85, 7.0], [b[0] - 1.9, b[1] + 1.15, b[2] - 2.6], rollU);
      look = [b[0], b[1] + 0.1, b[2] + 1.5 * rollU];
      fov = lerp(34, 42, rollU);
      break;
    }
    case SH.s4_campfire: {
      // Bomb rolls in by campfire -> guards panic & dive -> slow tense creep onto silent bomb ("1 menit... 2 menit...")
      const waitU = smoother(clamp01((f - EV.S4_ONE_MIN) / (s.b - EV.S4_ONE_MIN)));
      const b = bombWorldAt(id, f).pos;
      pos = lerp3([-0.8, 1.85, 29.2], [-0.45, 0.82, 31.8], waitU);
      look = lerp3([0.4, 1.0, 34.4], [b[0], b[1] + 0.08, b[2]], waitU);
      fov = lerp(42, 32, waitU);
      break;
    }
    case SH.s5_curious: {
      // Over-the-shoulder / medium close-up of the brave samurai tiptoeing, poking, lifting & shaking the bomb
      const k = smoother(clamp01((f - EV.S5_PICKUP) / 40));
      pos = lerp3([-2.6, 1.65, 30.8], [-1.35, 1.52, 31.7], k * 0.7 + u * 0.3);
      look = lerp3([-0.15, 0.95, 34.0], [-0.25, 1.32, 34.0], k);
      fov = lerp(38, 33, k);
      break;
    }
    case SH.s6_sword: {
      // Dynamic low-angle shot: samurai swinging katana down onto bomb -> TRANG! blade snaps cleanly in frame!
      const hitU = smoother(clamp01((f - EV.S6_SWORD_HIT) / 14));
      pos = lerp3([-1.05, 1.52, 29.5], [-0.85, 1.42, 30.1], u);
      look = lerp3([-0.45, 1.12, 34.0], [-0.25, 1.24, 34.0], hitU);
      fov = lerp(40, 38, hitU);
      roll = hitU * 0.035;
      break;
    }
    case SH.s6_crowd: {
      // Pull-back wide shot: whole samurai camp swarming in a circle, cheering, waving coins & whacking the bomb
      const pull = smoother(clamp01(u * 0.85));
      pos = lerp3([0.0, 2.3, 29.5], [1.2, 4.6, 25.2], pull);
      look = lerp3([0.0, 1.1, 34.2], [0.0, 1.0, 34.6], pull);
      fov = lerp(42, 48, pull);
      break;
    }
    case SH.s7_xray: {
      // Dramatic X-Ray zoom-in through the thick iron shell to reveal the clean cutaway wooden spiral tube
      const zoom = smoother(clamp01(u * 0.55));
      const orbit = u * 0.35;
      const dist = lerp(5.4, 3.35, zoom);
      pos = [
        CUT_CENTER[0] + Math.sin(orbit - 0.18) * dist,
        CUT_CENTER[1] + lerp(0.55, 0.25, zoom),
        CUT_CENTER[2] + Math.cos(orbit - 0.18) * dist,
      ];
      look = [CUT_CENTER[0], CUT_CENTER[1] - 0.05, CUT_CENTER[2]];
      fov = lerp(42, 34, zoom);
      break;
    }
    case SH.s8_macro: {
      // Macro tracking shot following the glowing orange ember crawling slowly round the helical wooden fuse
      const p = fuseProgressAt(f);
      const ang = p * Math.PI * 2 * 5.5;
      const fy = CUT_CENTER[1] + 0.58 - p * 1.12;
      pos = [
        CUT_CENTER[0] + Math.sin(ang * 0.18) * 0.65,
        fy + 0.18,
        CUT_CENTER[2] + lerp(2.25, 1.85, u),
      ];
      look = [CUT_CENTER[0], fy, CUT_CENTER[2]];
      fov = 30;
      break;
    }
    case SH.s9_giant: {
      // Dramatic low hero angle showing Giant Samurai + raised giant sledgehammer + bomb at his feet!
      const lift = smoother(clamp01((f - EV.S9_HAMMER_UP) / 40));
      pos = lerp3([-0.9, 1.38, 28.6], [-0.65, 1.25, 29.2], u);
      look = lerp3([-0.1, 1.55, 34.2], [-0.1, 1.85, 34.2], lift);
      fov = lerp(42, 39, u);
      roll = lerp(0, -0.035, lift);
      break;
    }
    case SH.s9_fuse_1mm: {
      // Extreme macro close-up: burning ember 1 mm from the black gunpowder pile!
      const p = fuseProgressAt(f);
      const fy = CUT_CENTER[1] + 0.58 - p * 1.12;
      pos = [CUT_CENTER[0] + 0.12, fy + 0.08, CUT_CENTER[2] + lerp(1.65, 1.15, u)];
      look = [CUT_CENTER[0], fy - 0.06, CUT_CENTER[2]];
      fov = lerp(29, 23, u);
      break;
    }
    case SH.s9_boom: {
      // Massive fireball & shockwave blasting outward across the camp clearing (framed cleanly!)
      const k = smoother(u);
      pos = lerp3([0.0, 3.6, 18.8], [1.8, 6.2, 14.2], k);
      look = [0.0, 2.6, 34.2];
      fov = lerp(46, 52, k);
      break;
    }
    case SH.s10_ruins: {
      // Wide shot of the smoking, shattered samurai camp crater & dazed samurai at golden dawn
      pos = lerp3([-1.8, 3.6, 25.2], [1.4, 4.1, 23.8], u);
      look = [0.0, 0.95, 34.6];
      fov = 44;
      break;
    }
    case SH.s10_dawn: {
      // Hero close-up/medium on the fortress wall: young Artisan smiling calmly into the rising orange dawn
      pos = lerp3([ARTISAN_WALL[0] - 1.25, WALL_Y + 1.52, ARTISAN_WALL[2] + 3.0], [ARTISAN_WALL[0] - 0.65, WALL_Y + 1.48, ARTISAN_WALL[2] + 2.35], u);
      look = [ARTISAN_WALL[0], WALL_Y + 1.25, ARTISAN_WALL[2]];
      fov = lerp(36, 32, u);
      break;
    }
  }

  return {
    pos: [pos[0] + sx, pos[1] + sy, pos[2]],
    look: [look[0] + sx * 0.5, look[1] + sy * 0.5, look[2]],
    fov,
    roll: roll + sr,
  };
};

// ---------------- Depth of Field & Zoom Blur ----------------
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const id = shotAt(f).id;
  if (id === SH.s1_aerial || id === SH.s6_crowd || id === SH.s9_boom || id === SH.s10_ruins) return { cInf: 0 };
  if (id === SH.s1_bomb_cu) return { cInf: 13, focus: () => FORGE_BOMB };
  if (id === SH.s2_forge) return { cInf: 8 };
  if (id === SH.s3_roll) return { cInf: 10, focus: (fr) => bombWorldAt(SH.s3_roll, fr).pos };
  if (id === SH.s5_curious || id === SH.s6_sword || id === SH.s9_giant) return { cInf: 10 };
  if (id === SH.s7_xray) return { cInf: 7, focus: () => CUT_CENTER };
  if (id === SH.s8_macro || id === SH.s9_fuse_1mm) return { cInf: 14, focus: () => CUT_CENTER };
  if (id === SH.s10_dawn) return { cInf: 9, focus: () => [ARTISAN_WALL[0], WALL_Y + 1.35, ARTISAN_WALL[2]] };
  return { cInf: 5 };
};

export const zoomBlurAt = (f: number): number => {
  // Snap zoom onto bomb in Scene 1b
  if (f >= EV.S1_SNAP_BOMB && f < EV.S1_SNAP_BOMB + 12) {
    return 0.09 * (1 - (f - EV.S1_SNAP_BOMB) / 12);
  }
  // X-ray entry whoosh in Scene 7
  if (f >= EV.S7_START && f < EV.S7_START + 14) {
    return 0.08 * (1 - (f - EV.S7_START) / 14);
  }
  // Shockwave burst on f2214 explosion
  if (f >= EV.S9_BOOM && f < EV.S9_BOOM + 18) {
    return 0.14 * (1 - (f - EV.S9_BOOM) / 18);
  }
  return 0;
};

// ---------------- White flash on Explosion (f2214) & Sword Snap (f1282) ----------------
export const flashAt = (f: number): number => {
  // Huge blinding white flash at exact explosion frame f2214
  if (f >= EV.S9_BOOM && f < EV.S9_BOOM + 12) {
    const u = (f - EV.S9_BOOM) / 12;
    return u < 0.25 ? 1.0 : Math.pow(1 - (u - 0.25) / 0.75, 1.8);
  }
  // Quick crisp 3-frame spark flash on katana hit
  if (f >= EV.S6_SWORD_HIT && f < EV.S6_SWORD_HIT + 3) {
    return [0.45, 0.25, 0.1][f - EV.S6_SWORD_HIT];
  }
  return 0;
};

// ---------------- Storyboard On-Screen Punch Text (matches user's storyboard column) ----------------
export type TextCue = { f0: number; f1: number; top: string; sub?: string; accent?: string };
export const TEXT_CUES: TextCue[] = [
  { f0: 25,               f1: EV.S1_SNAP_BOMB - 6, top: "10.000 SAMURAI", accent: "#ff7b4a" },
  { f0: EV.S1_SNAP_BOMB + 4, f1: EV.S2_START - 8,  top: "BOM GAGAL?", accent: "#f2d27a" },
  { f0: EV.S2_GET_OUT - 4, f1: EV.S3_START - 6,    top: "\"KELUAR DARI", sub: "TOKOKU!\"", accent: "#ff5c4d" },
  { f0: EV.S3_START + 6,   f1: EV.S3_LIGHT_FUSE - 6, top: "MALAM ITU...", accent: "#9ec5ff" },
  { f0: EV.S4_ONE_MIN - 2, f1: EV.S4_TWO_MIN - 2,  top: "1 MENIT...", accent: "#f2d27a" },
  { f0: EV.S4_TWO_MIN - 2, f1: EV.S4_NOTHING - 2,  top: "2 MENIT...", accent: "#f2d27a" },
  { f0: EV.S4_NOTHING,     f1: EV.S5_START - 8,    top: "...", accent: "#cfd8ee" },
  { f0: EV.S5_INTRIGUED - 10, f1: EV.S6_START - 8, top: "APA ISINYA?", accent: "#ffd166" },
  { f0: EV.S6_SWORD_SNAP - 2, f1: EV.S6_CROWD_PULL + 20, top: "PEDANGNYA PATAH?!", accent: "#ff6b57" },
  { f0: EV.S7_NAME - 2,    f1: EV.S8_START - 12,   top: "PETIR TERBANG", sub: "(Bigeokjincheolloe)", accent: "#ffaa44" },
  { f0: EV.S8_CREEP - 10,  f1: EV.S9_GIANT - 10,   top: "MERAMBAT PELAN...", accent: "#ff8833" },
  // Scene 9 explosion stays 100% CLEAN (no text!) per storyboard
  { f0: EV.S10_PATIENT,    f1: EV.S10_CTA - 4,     top: "DIA CUMA SABAR.", accent: "#ffd27a" },
  { f0: EV.S10_CTA,        f1: TOTAL - 4,          top: "NYERAH ATAU", sub: "TETAP YAKIN?", accent: "#ffae52" },
];
