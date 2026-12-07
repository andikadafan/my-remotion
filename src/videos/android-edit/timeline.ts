// Full Uncut & Uncensored Flagship Timeline for AndroidTutorialEdit (1080x1920 vertical 9:16, 30fps, 149.50s / 4485 frames).
// Source: public/android-edit/android_cfr.mp4 (720x1600, 30fps CFR H.264, full 145.30s unbroken).
// ZERO CUTS (plays 0.00s -> 145.30s continuously at 1.0x speed inside out 2.00s -> 147.30s).
// ZERO CENSORS (100% authentic raw screen recording).

export const FPS = 30;
export const VIDEO_OFFSET = 2.0;   // 2.0s kinetic intro card before full uncut video starts at src 0.00s
export const VIDEO_DUR = 145.3;    // full duration of android_cfr.mp4
export const VIDEO_END = VIDEO_OFFSET + VIDEO_DUR; // 147.30s
export const TOTAL_SEC = 149.5;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 4485 frames

export type AndroidClip = {
  id: string;
  outStart: number;
  outEnd: number;
  srcStart: number;
  srcEnd: number;
};

// Single unbroken continuous clip — ZERO cuts!
export const CLIPS: AndroidClip[] = [
  { id: "full_uncut", outStart: VIDEO_OFFSET, outEnd: VIDEO_END, srcStart: 0.0, srcEnd: VIDEO_DUR },
];

// ---------------- Dynamic Tap-Following Zoom-In / Zoom-Out Keyframes (out = src + 2.00) ----------------
export type ZoomKey = { t: number; scale: number; fx: number; fy: number };

export const ZOOM_KEYS: ZoomKey[] = [
  { t: 0.00,   scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 2.00,   scale: 1.00, fx: 0.50, fy: 0.50 }, // Full uncut video starts on Home Screen
  { t: 3.50,   scale: 1.18, fx: 0.50, fy: 0.45 }, // Subtle zoom onto Chrome & Netflix icon demo
  { t: 10.80,  scale: 1.18, fx: 0.50, fy: 0.45 },
  { t: 11.80,  scale: 1.00, fx: 0.50, fy: 0.50 }, // Wide Netflix loading & "belum login" proof
  { t: 49.60,  scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 50.45,  scale: 1.48, fx: 0.44, fy: 0.44 }, // Zoom IN onto Chrome icon
  { t: 52.00,  scale: 1.48, fx: 0.44, fy: 0.44 },
  { t: 52.80,  scale: 1.00, fx: 0.50, fy: 0.48 }, // Zoom OUT as Chrome opens
  { t: 59.20,  scale: 1.02, fx: 0.50, fy: 0.35 },
  { t: 60.15,  scale: 1.24, fx: 0.50, fy: 0.16 }, // Zoom IN onto "Link yang Anda salin"
  { t: 62.20,  scale: 1.24, fx: 0.50, fy: 0.16 },
  { t: 63.00,  scale: 1.00, fx: 0.50, fy: 0.50 }, // Wide view while portal loads
  { t: 74.20,  scale: 1.02, fx: 0.50, fy: 0.50 },
  { t: 75.20,  scale: 1.22, fx: 0.50, fy: 0.55 }, // Clean readable Zoom IN onto PIN + Masuk
  { t: 78.70,  scale: 1.22, fx: 0.50, fy: 0.55 },
  { t: 79.60,  scale: 1.04, fx: 0.50, fy: 0.48 }, // Breathe as TAB | HP appears
  { t: 82.80,  scale: 1.30, fx: 0.64, fy: 0.49 }, // Zoom IN onto HP button
  { t: 86.00,  scale: 1.30, fx: 0.64, fy: 0.49 },
  { t: 86.45,  scale: 1.02, fx: 0.50, fy: 0.52 }, // Brief full card reveal
  { t: 87.05,  scale: 1.22, fx: 0.50, fy: 0.78 }, // Zoom IN onto Ganti Link first!
  { t: 88.60,  scale: 1.22, fx: 0.50, fy: 0.78 },
  { t: 89.20,  scale: 1.20, fx: 0.50, fy: 0.58 }, // Pan smoothly UP onto 1. Bersihkan Cookie Netflix Dulu
  { t: 90.85,  scale: 1.20, fx: 0.50, fy: 0.58 },
  { t: 91.50,  scale: 1.00, fx: 0.50, fy: 0.50 }, // Wide view while clearcookies tab loads
  { t: 101.60, scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 102.20, scale: 1.22, fx: 0.62, fy: 0.28 }, // Tab switcher -> close cookie tab
  { t: 103.60, scale: 1.22, fx: 0.62, fy: 0.28 },
  { t: 104.35, scale: 1.22, fx: 0.50, fy: 0.72 }, // Clean Zoom IN onto red 2. Buka Netflix
  { t: 105.75, scale: 1.22, fx: 0.50, fy: 0.72 },
  { t: 106.50, scale: 1.00, fx: 0.50, fy: 0.52 }, // Wide Netflix mobile prompt
  { t: 108.20, scale: 1.20, fx: 0.50, fy: 0.82 }, // Clean Zoom IN onto red Buka Aplikasi button
  { t: 112.75, scale: 1.20, fx: 0.50, fy: 0.82 },
  { t: 113.80, scale: 1.04, fx: 0.50, fy: 0.50 }, // Launching Netflix Android app
  { t: 122.00, scale: 1.12, fx: 0.50, fy: 0.46 }, // Centered "Kami telah memindahkan infomu..."
  { t: 132.00, scale: 1.06, fx: 0.50, fy: 0.50 },
  { t: 141.80, scale: 1.00, fx: 0.50, fy: 0.50 }, // Full flagship reveal: Netflix Android logged in!
  { t: 149.50, scale: 1.00, fx: 0.50, fy: 0.50 },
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
      const sc = a.scale + (b.scale - a.scale) * k;
      const half = 0.5 / sc;
      const fx = Math.max(half, Math.min(1 - half, a.fx + (b.fx - a.fx) * k));
      const fy = Math.max(half, Math.min(1 - half, a.fy + (b.fy - a.fy) * k));
      return { scale: sc, fx, fy };
    }
  }
  return last;
};

// ---------------- Interactive UI Highlight Boxes & Floating Action Callouts (out = src + 2.00) ----------------
export type ActionCallout = {
  id: string;
  start: number;
  end: number;
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  label: string;
  pillPos: "above" | "below";
  accent?: string;
};

export const CALLOUTS: ActionCallout[] = [
  {
    id: "hl_netflix_check",
    start: 9.20,
    end: 10.80,
    x: 0.53,
    y: 0.405,
    w: 0.16,
    h: 0.072,
    radius: 26,
    label: "Cek Netflix (Belum Login)",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_chrome",
    start: 50.10,
    end: 51.95,
    x: 0.34,
    y: 0.405,
    w: 0.16,
    h: 0.072,
    radius: 28,
    label: "Tap Chrome",
    pillPos: "above",
    accent: "#38bdf8",
  },
  {
    id: "hl_link",
    start: 59.90,
    end: 62.15,
    x: 0.03,
    y: 0.102,
    w: 0.94,
    h: 0.072,
    radius: 22,
    label: "Ketuk Link Salinan",
    pillPos: "below",
    accent: "#38bdf8",
  },
  {
    id: "hl_pin",
    start: 74.80,
    end: 78.60,
    x: 0.10,
    y: 0.525,
    w: 0.80,
    h: 0.132,
    radius: 18,
    label: "Isi PIN → Klik Masuk",
    pillPos: "below",
    accent: "#ff4d5a",
  },
  {
    id: "hl_hp",
    start: 82.40,
    end: 86.00,
    x: 0.51,
    y: 0.455,
    w: 0.37,
    h: 0.066,
    radius: 16,
    label: "Pilih Perangkat HP",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_ganti_link",
    start: 86.50,
    end: 88.65,
    x: 0.10,
    y: 0.840,
    w: 0.80,
    h: 0.056,
    radius: 14,
    label: "Klik Ganti Link Dulu!",
    pillPos: "above",
    accent: "#38bdf8",
  },
  {
    id: "hl_cookie",
    start: 88.75,
    end: 90.85,
    x: 0.10,
    y: 0.592,
    w: 0.80,
    h: 0.054,
    radius: 14,
    label: "Baru Bersihkan Cookie!",
    pillPos: "above",
    accent: "#f59e0b",
  },
  {
    id: "hl_close_tab",
    start: 102.05,
    end: 103.30,
    x: 0.81,
    y: 0.212,
    w: 0.13,
    h: 0.058,
    radius: 14,
    label: "Tutup Tab Cookie",
    pillPos: "below",
    accent: "#38bdf8",
  },
  {
    id: "hl_buka_nf",
    start: 104.20,
    end: 105.65,
    x: 0.10,
    y: 0.715,
    w: 0.80,
    h: 0.062,
    radius: 16,
    label: "Klik 2. Buka Netflix",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_buka_app",
    start: 108.00,
    end: 112.65,
    x: 0.06,
    y: 0.822,
    w: 0.88,
    h: 0.060,
    radius: 16,
    label: "Ketuk Buka Aplikasi",
    pillPos: "above",
    accent: "#ff4d5a",
  },
];

// ---------------- Animated Tap Ripple Points (out = src + 2.00) ----------------
export type TapPoint = { t: number; x: number; y: number; accent?: boolean; label: string };
export const TAPS: TapPoint[] = [
  { t: 10.50,  x: 0.610, y: 0.440, accent: true,  label: "Tap Netflix (cek belum login)" },
  { t: 51.60,  x: 0.420, y: 0.440, accent: true,  label: "Tap Chrome icon" },
  { t: 58.50,  x: 0.500, y: 0.350, accent: false, label: "Tap address bar" },
  { t: 62.00,  x: 0.460, y: 0.140, accent: true,  label: "Tap Link yang Anda salin" },
  { t: 76.20,  x: 0.500, y: 0.555, accent: false, label: "Tap PIN input field" },
  { t: 78.30,  x: 0.500, y: 0.625, accent: true,  label: "Tap Masuk" },
  { t: 85.80,  x: 0.700, y: 0.488, accent: true,  label: "Tap HP (Android Chrome)" },
  { t: 88.40,  x: 0.500, y: 0.868, accent: true,  label: "Tap Ganti Link dulu" },
  { t: 90.60,  x: 0.500, y: 0.619, accent: true,  label: "Tap 1. Bersihkan Cookie Netflix Dulu" },
  { t: 102.80, x: 0.870, y: 0.240, accent: false, label: "Close clearcookies tab" },
  { t: 105.30, x: 0.500, y: 0.746, accent: true,  label: "Tap 2. Buka Netflix" },
  { t: 112.40, x: 0.500, y: 0.852, accent: true,  label: "Tap Buka Aplikasi" },
];

// ---------------- Step Callout Header Badges (Full Uncut 6-Step Flow) ----------------
export type StepBadge = { num: string; idx: number; title: string; sub: string; start: number; end: number };
export const STEP_BADGES: StepBadge[] = [
  { num: "01", idx: 0, title: "Siapkan Chrome & Netflix",      sub: "Pastikan Netflix belum login, Android wajib Chrome", start: 2.05,   end: 52.50  },
  { num: "02", idx: 1, title: "Tempel Link Portal di Chrome",  sub: "Ketuk kolom alamat → Link yang Anda salin",          start: 52.55,  end: 74.00  },
  { num: "03", idx: 2, title: "Masukkan PIN & Pilih HP",       sub: "Ketik PIN → Masuk → Pilih perangkat HP",             start: 74.05,  end: 86.20  },
  { num: "04", idx: 3, title: "Ganti Link & Bersihkan Cookie", sub: "Klik Ganti Link dulu → Bersihkan Cookie → Tutup tab",start: 86.25,  end: 104.20 },
  { num: "05", idx: 4, title: "Buka Netflix → Aplikasi",       sub: "Klik 2. Buka Netflix lalu ketuk Buka Aplikasi",      start: 104.25, end: 122.00 },
  { num: "06", idx: 5, title: "Otomatis Masuk & Siap Nonton",  sub: "Info dipindahkan, langsung pilih profil!",           start: 122.05, end: 147.25 },
];
