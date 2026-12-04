// Timeline, trim map, cursor-following auto-zoom (from real pixel tracking in cursor_track.json), and step badges for PcTutorialEdit.
// Source: public/pc-edit/pc.mp4 (1920x1080, 60fps, 97.28s, silent).
// Edited output: 1920x1080, 30fps, 63.50s (1905 frames) — trimmed 36s of OBS desktop, white flashes, and dead waits.
import CURSOR_TRACK from "./cursor_track.json";

export const FPS = 30;
export const TOTAL_SEC = 63.5;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 1905 frames

export type CursorClick = { t: number; f: number; x: number; y: number; kind: string };
type CursorTrackData = {
  fps: number;
  totalFrames: number;
  frames: [number, number, number][];
  clicks: CursorClick[];
  zoomEvents: { t: number; f: number; dir: "in" | "out"; delta: number }[];
};

const TRACK = CURSOR_TRACK as CursorTrackData;
export const CURSOR_CLICKS: CursorClick[] = TRACK.clicks;

export const zoomAtFrame = (frame: number): { scale: number; fx: number; fy: number } => {
  const idx = Math.max(0, Math.min(TRACK.frames.length - 1, Math.round(frame)));
  const [scale, fx, fy] = TRACK.frames[idx];
  return { scale, fx, fy };
};

export type ClipSeg = {
  id: string;
  outStart: number; // seconds in edited timeline
  outEnd: number;
  srcStart: number; // seconds in pc.mp4
  srcEnd: number;
};

export const CLIPS: ClipSeg[] = [
  { id: "login_portal",  outStart: 2.0,  outEnd: 21.8, srcStart: 14.0, srcEnd: 33.8 }, // 19.8s: PIN -> PC -> Bookmark -> Open Netflix
  { id: "run_cookie",    outStart: 21.8, outEnd: 26.5, srcStart: 35.8, srcEnd: 40.5 }, //  4.7s: Netflix landing -> Cookie bookmark
  { id: "netflix_acc1",  outStart: 26.5, outEnd: 37.3, srcStart: 43.8, srcEnd: 54.6 }, // 10.8s: Who's watching -> POLONG + scroll
  { id: "switch_link",   outStart: 37.3, outEnd: 47.9, srcStart: 59.8, srcEnd: 70.4 }, // 10.6s: Sign out -> Leaving So Soon -> Ganti Link
  { id: "acc2_profiles", outStart: 47.9, outEnd: 53.1, srcStart: 80.0, srcEnd: 85.2 }, //  5.2s: New Who's watching -> Profile 5
  { id: "netflix_acc2",  outStart: 53.1, outEnd: 61.1, srcStart: 87.3, srcEnd: 95.3 }, //  8.0s: COCKTAIL 2 + catalog scroll
];

export type ZoomKey = {
  t: number;     // output timeline seconds
  scale: number; // 1.0 = full framed browser window, 2.15 = tight close-up
  fx: number;    // focal point X in [0..1]
  fy: number;    // focal point Y in [0..1]
};

export const ZOOM_KEYS: ZoomKey[] = [
  { t: 0.0,  scale: 1.0,  fx: 0.50, fy: 0.50 },
  { t: 2.0,  scale: 1.05, fx: 0.50, fy: 0.50 },
  { t: 2.8,  scale: 2.20, fx: 0.50, fy: 0.50 }, // tight onto Login PIN card
  { t: 13.0, scale: 2.20, fx: 0.50, fy: 0.50 },
  { t: 13.8, scale: 1.68, fx: 0.50, fy: 0.51 }, // fit entire expanded NF Login 3-step card with clean breathing room
  { t: 20.9, scale: 1.68, fx: 0.50, fy: 0.51 },
  { t: 21.8, scale: 1.02, fx: 0.50, fy: 0.50 }, // zoom out as Netflix opens
  { t: 24.1, scale: 1.04, fx: 0.50, fy: 0.48 },
  { t: 24.9, scale: 1.68, fx: 0.50, fy: 0.51 }, // return cleanly onto NF Login card for 2. Buka Netflix
  { t: 26.2, scale: 1.68, fx: 0.50, fy: 0.51 },
  { t: 26.7, scale: 1.55, fx: 0.50, fy: 0.50 }, // Who's watching avatars
  { t: 30.2, scale: 1.60, fx: 0.46, fy: 0.50 },
  { t: 31.1, scale: 1.00, fx: 0.50, fy: 0.50 }, // full Netflix Home (POLONG) & catalog scroll
  { t: 37.2, scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 38.0, scale: 1.90, fx: 0.78, fy: 0.29 }, // zoom into top-right profile menu showing Sign out of Netflix cleanly
  { t: 40.3, scale: 1.90, fx: 0.78, fy: 0.29 },
  { t: 41.0, scale: 1.45, fx: 0.46, fy: 0.44 }, // Leaving So Soon? modal
  { t: 42.1, scale: 1.45, fx: 0.46, fy: 0.44 },
  { t: 42.8, scale: 1.68, fx: 0.50, fy: 0.51 }, // zoom onto Portal card for Ganti Link
  { t: 47.2, scale: 1.68, fx: 0.50, fy: 0.51 },
  { t: 47.9, scale: 1.05, fx: 0.50, fy: 0.50 },
  { t: 48.5, scale: 1.58, fx: 0.50, fy: 0.50 }, // Account #2 Who's watching
  { t: 52.6, scale: 1.62, fx: 0.56, fy: 0.50 },
  { t: 53.5, scale: 1.00, fx: 0.50, fy: 0.50 }, // Full Account #2 Home (COCKTAIL 2) & browse
  { t: 61.1, scale: 1.02, fx: 0.50, fy: 0.50 },
  { t: 63.5, scale: 1.00, fx: 0.50, fy: 0.50 },
];

const smoother = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const zoomAt = (t: number): { scale: number; fx: number; fy: number } => {
  if (t <= ZOOM_KEYS[0].t) return ZOOM_KEYS[0];
  const last = ZOOM_KEYS[ZOOM_KEYS.length - 1];
  if (t >= last.t) return last;
  for (let i = 0; i < ZOOM_KEYS.length - 1; i++) {
    const a = ZOOM_KEYS[i];
    const b = ZOOM_KEYS[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = smoother((t - a.t) / Math.max(0.001, b.t - a.t));
      return {
        scale: a.scale + (b.scale - a.scale) * k,
        fx: a.fx + (b.fx - a.fx) * k,
        fy: a.fy + (b.fy - a.fy) * k,
      };
    }
  }
  return last;
};

export type StepBadge = {
  num: string;
  title: string;
  sub: string;
  start: number;
  end: number;
};

export const STEP_BADGES: StepBadge[] = [
  { num: "01", title: "Masukkan PIN Login",          sub: "Ketik PIN lalu klik Masuk",                      start: 2.2,  end: 11.8 },
  { num: "02", title: "Pilih TAB & Bersihkan Cookie",sub: "Klik TAB → Bersihkan Cookie → Buka Netflix",     start: 12.2, end: 21.5 },
  { num: "03", title: "Buka Link Netflix",           sub: "Tunggu cookie bersih lalu klik Buka Netflix",    start: 22.0, end: 26.3 },
  { num: "04", title: "Pilih Profil & Mulai Nonton", sub: "Akun langsung aktif tanpa ketik password",       start: 26.7, end: 37.0 },
  { num: "05", title: "Sign Out & Ganti Link",       sub: "Keluar dari profil lalu klik Ganti Link",        start: 37.5, end: 47.6 },
  { num: "06", title: "Akun Baru Siap Dipakai",      sub: "Pilih profil baru dan lanjut menonton",          start: 48.1, end: 60.8 },
];

export const CUT_TIMES = CLIPS.slice(1).map((c) => c.outStart);
