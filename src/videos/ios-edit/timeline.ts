// Full Uncut & Uncensored Flagship Timeline for IosTutorialEdit (1080x1920 vertical 9:16, 30fps, 79.20s / 2376 frames).
// Source: public/ios-edit/ios_cfr.mp4 (720x1558, 30fps CFR H.264, full 75.03s from IMG_4502.MP4).
// ZERO CUTS (plays 0.00s -> 75.03s continuously at 1.0x speed inside out 2.00s -> 77.03s).
// ZERO CENSORS (100% authentic raw screen recording).

export const FPS = 30;
export const VIDEO_OFFSET = 2.0; // 2.0s kinetic intro card before full uncut video starts at src 0.00s
export const VIDEO_DUR = 75.03;  // full duration of IMG_4502.MP4 / ios_cfr.mp4
export const VIDEO_END = VIDEO_OFFSET + VIDEO_DUR; // 77.03s
export const TOTAL_SEC = 79.2;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 2376 frames

export type IosClip = {
  id: string;
  outStart: number;
  outEnd: number;
  srcStart: number;
  srcEnd: number;
};

// Single unbroken continuous clip — ZERO cuts!
export const CLIPS: IosClip[] = [
  { id: "full_uncut", outStart: VIDEO_OFFSET, outEnd: VIDEO_END, srcStart: 0.0, srcEnd: VIDEO_DUR },
];

// ---------------- Dynamic Tap-Following Zoom-In / Zoom-Out Keyframes (out = src + 2.00) ----------------
export type ZoomKey = { t: number; scale: number; fx: number; fy: number };

export const ZOOM_KEYS: ZoomKey[] = [
  { t: 0.00,  scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 2.00,  scale: 1.00, fx: 0.50, fy: 0.50 }, // Full uncut video starts (Control Center -> Home)
  { t: 3.30,  scale: 1.18, fx: 0.50, fy: 0.47 }, // Subtle zoom onto Netflix & Safari icons demo
  { t: 8.20,  scale: 1.18, fx: 0.50, fy: 0.47 },
  { t: 9.20,  scale: 1.00, fx: 0.50, fy: 0.50 }, // Wide Netflix splash & "belum login" proof
  { t: 16.50, scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 17.55, scale: 1.46, fx: 0.62, fy: 0.47 }, // Zoom IN onto Safari icon
  { t: 18.45, scale: 1.46, fx: 0.62, fy: 0.47 },
  { t: 18.85, scale: 1.04, fx: 0.50, fy: 0.48 }, // Breathe as NF Login portal opens
  { t: 19.65, scale: 1.22, fx: 0.50, fy: 0.52 }, // Clean readable Zoom IN onto PIN + Masuk
  { t: 20.80, scale: 1.22, fx: 0.50, fy: 0.40 }, // Follow PIN box up with iOS keyboard
  { t: 22.10, scale: 1.22, fx: 0.50, fy: 0.40 },
  { t: 22.65, scale: 1.04, fx: 0.50, fy: 0.42 }, // Breathe as TAB | HP appears
  { t: 23.50, scale: 1.30, fx: 0.64, fy: 0.39 }, // Zoom IN onto HP button
  { t: 25.95, scale: 1.30, fx: 0.64, fy: 0.39 },
  { t: 26.30, scale: 1.02, fx: 0.50, fy: 0.50 }, // Zoom OUT to show full expanded card
  { t: 26.80, scale: 1.22, fx: 0.50, fy: 0.68 }, // Zoom IN onto Ganti Link first!
  { t: 28.00, scale: 1.22, fx: 0.50, fy: 0.68 },
  { t: 28.45, scale: 1.20, fx: 0.50, fy: 0.45 }, // Pan UP onto 1. Bersihkan Cookie Netflix Dulu
  { t: 29.35, scale: 1.20, fx: 0.50, fy: 0.45 },
  { t: 29.85, scale: 1.00, fx: 0.50, fy: 0.50 }, // Wide view during cookie tab & Safari tab switching
  { t: 45.30, scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 45.95, scale: 1.22, fx: 0.50, fy: 0.67 }, // Clean Zoom IN onto red 2. Buka Netflix
  { t: 47.40, scale: 1.22, fx: 0.50, fy: 0.67 },
  { t: 48.00, scale: 1.02, fx: 0.50, fy: 0.50 }, // Wide Safari "Pengalaman Netflix..." prompt
  { t: 49.55, scale: 1.20, fx: 0.50, fy: 0.67 }, // Clean Zoom IN onto red Buka Aplikasi button
  { t: 51.45, scale: 1.20, fx: 0.50, fy: 0.67 },
  { t: 52.20, scale: 1.30, fx: 0.78, fy: 0.14 }, // Zoom IN onto top-right Masuk button in Netflix iOS app
  { t: 53.50, scale: 1.30, fx: 0.78, fy: 0.14 },
  { t: 54.05, scale: 1.16, fx: 0.50, fy: 0.53 }, // Full-width readable Zoom IN onto iOS popup -> Lanjutkan!
  { t: 55.15, scale: 1.16, fx: 0.50, fy: 0.53 },
  { t: 56.20, scale: 1.10, fx: 0.50, fy: 0.46 }, // Centered "Kami telah memindahkan infomu..."
  { t: 63.40, scale: 1.10, fx: 0.50, fy: 0.46 },
  { t: 64.55, scale: 1.00, fx: 0.50, fy: 0.50 }, // Full flagship reveal: Pilih Profilmu + Beranda Netflix!
  { t: 79.20, scale: 1.00, fx: 0.50, fy: 0.50 },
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
    id: "hl_apps_ready",
    start: 7.40,
    end: 8.95,
    x: 0.275,
    y: 0.422,
    w: 0.205,
    h: 0.105,
    radius: 26,
    label: "Cek Netflix (Belum Login)",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_safari",
    start: 17.30,
    end: 18.45,
    x: 0.515,
    y: 0.422,
    w: 0.205,
    h: 0.105,
    radius: 26,
    label: "Tap Safari",
    pillPos: "above",
    accent: "#38bdf8",
  },
  {
    id: "hl_pin",
    start: 19.30,
    end: 20.55,
    x: 0.08,
    y: 0.485,
    w: 0.84,
    h: 0.142,
    radius: 18,
    label: "Isi PIN → Klik Masuk",
    pillPos: "below",
    accent: "#ff4d5a",
  },
  {
    id: "hl_hp",
    start: 23.25,
    end: 25.95,
    x: 0.51,
    y: 0.345,
    w: 0.39,
    h: 0.068,
    radius: 16,
    label: "Pilih Perangkat HP",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_ganti_link",
    start: 26.40,
    end: 28.10,
    x: 0.09,
    y: 0.675,
    w: 0.82,
    h: 0.056,
    radius: 14,
    label: "Klik Ganti Link Dulu!",
    pillPos: "above",
    accent: "#38bdf8",
  },
  {
    id: "hl_cookie",
    start: 28.15,
    end: 29.35,
    x: 0.09,
    y: 0.415,
    w: 0.82,
    h: 0.056,
    radius: 14,
    label: "Baru Bersihkan Cookie!",
    pillPos: "above",
    accent: "#f59e0b",
  },
  {
    id: "hl_buka_nf",
    start: 45.65,
    end: 47.25,
    x: 0.09,
    y: 0.660,
    w: 0.82,
    h: 0.058,
    radius: 16,
    label: "Klik 2. Buka Netflix",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_buka_app",
    start: 49.40,
    end: 51.30,
    x: 0.07,
    y: 0.662,
    w: 0.86,
    h: 0.058,
    radius: 16,
    label: "Ketuk Buka Aplikasi",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_masuk",
    start: 52.10,
    end: 53.45,
    x: 0.78,
    y: 0.068,
    w: 0.19,
    h: 0.048,
    radius: 12,
    label: "Ketuk Masuk",
    pillPos: "below",
    accent: "#38bdf8",
  },
  {
    id: "hl_lanjutkan",
    start: 54.05,
    end: 55.00,
    x: 0.51,
    y: 0.560,
    w: 0.36,
    h: 0.058,
    radius: 18,
    label: "Ketuk Lanjutkan!",
    pillPos: "below",
    accent: "#22c55e",
  },
];

// ---------------- Animated Tap Ripple Points (out = src + 2.00) ----------------
export type TapPoint = { t: number; x: number; y: number; accent?: boolean; label: string };
export const TAPS: TapPoint[] = [
  { t: 8.80,  x: 0.380, y: 0.468, accent: true,  label: "Tap Netflix (cek belum login)" },
  { t: 18.25, x: 0.618, y: 0.468, accent: true,  label: "Tap Safari icon" },
  { t: 20.15, x: 0.500, y: 0.520, accent: false, label: "Tap PIN input box" },
  { t: 21.90, x: 0.500, y: 0.420, accent: true,  label: "Tap Masuk" },
  { t: 25.85, x: 0.700, y: 0.380, accent: true,  label: "Tap HP (iOS Safari)" },
  { t: 27.80, x: 0.500, y: 0.703, accent: true,  label: "Tap Ganti Link dulu" },
  { t: 29.15, x: 0.500, y: 0.442, accent: true,  label: "Tap 1. Bersihkan Cookie Netflix Dulu" },
  { t: 35.05, x: 0.730, y: 0.330, accent: false, label: "Kembali ke tab NF Login" },
  { t: 37.15, x: 0.500, y: 0.560, accent: true,  label: "Pastikan cookie bersih" },
  { t: 44.85, x: 0.730, y: 0.250, accent: false, label: "Kembali ke tab NF Login" },
  { t: 47.10, x: 0.500, y: 0.688, accent: true,  label: "Tap 2. Buka Netflix" },
  { t: 51.10, x: 0.500, y: 0.690, accent: true,  label: "Tap Buka Aplikasi" },
  { t: 53.25, x: 0.875, y: 0.090, accent: true,  label: "Tap Masuk in Netflix App" },
  { t: 54.78, x: 0.690, y: 0.588, accent: true,  label: "Tap Lanjutkan on iOS Popup" },
  { t: 66.95, x: 0.500, y: 0.770, accent: false, label: "Tap Netflix Profile" },
];

// ---------------- Step Callout Header Badges (Full Uncut 6-Step Flow) ----------------
export type StepBadge = { num: string; idx: number; title: string; sub: string; start: number; end: number };
export const STEP_BADGES: StepBadge[] = [
  { num: "01", idx: 0, title: "Siapkan Netflix & Safari",     sub: "Pastikan Netflix belum login, iOS wajib Safari", start: 2.05,  end: 17.50 },
  { num: "02", idx: 1, title: "Buka Safari, PIN & Pilih HP",  sub: "Masukkan PIN → Masuk → Pilih perangkat HP",      start: 17.55, end: 26.20 },
  { num: "03", idx: 2, title: "Ganti Link & Bersihkan Cookie", sub: "Klik Ganti Link dulu → lalu Bersihkan Cookie",  start: 26.25, end: 45.20 },
  { num: "04", idx: 3, title: "Buka Netflix → Aplikasi",      sub: "Klik 2. Buka Netflix lalu ketuk Buka Aplikasi",  start: 45.25, end: 51.80 },
  { num: "05", idx: 4, title: "Masuk & Ketuk Lanjutkan",      sub: "Izinkan iOS pindahkan info login ke aplikasi",   start: 51.85, end: 64.50 },
  { num: "06", idx: 5, title: "Otomatis Masuk & Siap Nonton", sub: "Pilih profilmu & langsung tonton di Beranda!",   start: 64.55, end: 77.00 },
];
