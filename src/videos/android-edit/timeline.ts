// Upgraded flagship timeline for AndroidTutorialEdit (1080x1920 vertical 9:16, 30fps, 39.50s / 1185 frames).
// Features: lag-free trim map, airtight privacy censors (search history + Google email + tunnel URL),
// tap-following auto-zoom, interactive highlight boxes + floating callout pills, tap ripples, and 6-step badges.

export const FPS = 30;
export const TOTAL_SEC = 39.5;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 1185 frames

export type AndroidClip = {
  id: string;
  outStart: number; // edited timeline seconds
  outEnd: number;
  srcStart: number; // android_cfr.mp4 seconds
  srcEnd: number;
};

// Cuts >105 seconds of slow-phone black screens, loading spinners, AND the 35-39s saved-email popup!
export const CLIPS: AndroidClip[] = [
  { id: "open_chrome",    outStart: 2.0,  outEnd: 4.5,  srcStart: 47.6,  srcEnd: 50.1  }, // 2.5s: Home screen -> tap Chrome
  { id: "paste_link",     outStart: 4.5,  outEnd: 8.8,  srcStart: 55.2,  srcEnd: 59.5  }, // 4.3s: Chrome -> tap "Link yang Anda salin"
  { id: "nf_login_hp",    outStart: 8.8,  outEnd: 22.8, srcStart: 72.2,  srcEnd: 86.2  }, // 14.0s: PIN -> Masuk -> HP -> 1. Bersihkan Cookie
  { id: "close_and_open", outStart: 22.8, outEnd: 26.8, srcStart: 99.8,  srcEnd: 103.8 }, // 4.0s: Close clearcookie tab -> 2. Buka Netflix
  { id: "buka_aplikasi",  outStart: 26.8, outEnd: 30.8, srcStart: 104.8, srcEnd: 108.8 }, // 4.0s: Web prompt -> tap "Buka Aplikasi"
  { id: "transfer_info",  outStart: 30.8, outEnd: 33.1, srcStart: 120.5, srcEnd: 122.8 }, // 2.3s: Netflix app "Kami telah memindahkan infomu..."
  { id: "profiles_ready", outStart: 33.1, outEnd: 37.3, srcStart: 140.2, srcEnd: 144.4 }, // 4.2s: Logged in! Hero banner + Pilih Profilmu
];

export const CUT_TIMES = CLIPS.slice(1).map((c) => c.outStart);

/** Convert edited timeline time t -> source time in android_cfr.mp4 (or null outside clips). */
export const srcTimeAt = (t: number): number | null => {
  for (const c of CLIPS) {
    if (t >= c.outStart && t < c.outEnd) return c.srcStart + (t - c.outStart);
  }
  return null;
};

// ---------------- Airtight Privacy Censor Masks (in phone-screen normalized coordinates [0..1]) ----------------
export type CensorBox = {
  id: string;
  srcStart: number;
  srcEnd: number;
  x: number; // left % (0..1)
  y: number; // top % (0..1)
  w: number; // width % (0..1)
  h: number; // height % (0..1)
  bg: string;
  borderRadius?: number;
  label?: string;
  pillUrl?: string;
};

export const CENSORS: CensorBox[] = [
  {
    // Hides personal Chrome search history below "Link yang Anda salin"
    id: "chrome_search_history",
    srcStart: 57.2,
    srcEnd: 59.6,
    x: 0.0,
    y: 0.182,
    w: 1.0,
    h: 0.82,
    bg: "linear-gradient(180deg, #12141a 0%, #0d0f14 100%)",
    label: "Riwayat Pencarian Disembunyikan",
  },
  {
    // Hides Google Save-Password banner containing personal Gmail address
    id: "google_save_password",
    srcStart: 76.2,
    srcEnd: 79.6,
    x: 0.0,
    y: 0.079,
    w: 1.0,
    h: 0.105,
    bg: "#111216",
  },
  {
    // Replaces raw trycloudflare tunnel URL in Chrome address bar with clean portal pill
    id: "cloudflare_url_main",
    srcStart: 71.0,
    srcEnd: 88.5,
    x: 0.09,
    y: 0.044,
    w: 0.63,
    h: 0.036,
    bg: "#1f2128",
    borderRadius: 16,
    pillUrl: "🔒  portal.nf-login.app",
  },
  {
    // Replaces raw trycloudflare tunnel URL when returning to NF Login tab
    id: "cloudflare_url_return",
    srcStart: 101.4,
    srcEnd: 103.9,
    x: 0.09,
    y: 0.044,
    w: 0.63,
    h: 0.036,
    bg: "#1f2128",
    borderRadius: 16,
    pillUrl: "🔒  portal.nf-login.app",
  },
];

// ---------------- Dynamic Tap-Following Zoom-In / Zoom-Out Keyframes ----------------
export type ZoomKey = { t: number; scale: number; fx: number; fy: number };

export const ZOOM_KEYS: ZoomKey[] = [
  { t: 0.0,  scale: 1.00, fx: 0.50, fy: 0.50 },
  { t: 2.0,  scale: 1.02, fx: 0.50, fy: 0.50 },
  { t: 2.9,  scale: 1.68, fx: 0.44, fy: 0.44 }, // Zoom IN onto Chrome icon
  { t: 4.1,  scale: 1.68, fx: 0.44, fy: 0.44 },
  { t: 4.6,  scale: 1.02, fx: 0.50, fy: 0.45 }, // Zoom OUT for Chrome open
  { t: 6.4,  scale: 1.04, fx: 0.50, fy: 0.35 },
  { t: 7.2,  scale: 1.26, fx: 0.50, fy: 0.18 }, // Clean readable Zoom IN onto "Link yang Anda salin"
  { t: 8.6,  scale: 1.26, fx: 0.50, fy: 0.18 },
  { t: 9.0,  scale: 1.06, fx: 0.50, fy: 0.42 }, // Brief breathe as NF Login appears
  { t: 9.6,  scale: 1.38, fx: 0.50, fy: 0.42 }, // Zoom IN onto PIN + Masuk
  { t: 13.0, scale: 1.38, fx: 0.50, fy: 0.42 },
  { t: 13.8, scale: 1.08, fx: 0.50, fy: 0.52 }, // Zoom OUT slightly when TAB/HP card opens
  { t: 16.0, scale: 1.44, fx: 0.62, fy: 0.52 }, // Zoom IN onto "HP" button
  { t: 18.8, scale: 1.44, fx: 0.62, fy: 0.52 },
  { t: 19.7, scale: 1.06, fx: 0.50, fy: 0.55 }, // Zoom OUT to show full expanded NF Login card
  { t: 20.8, scale: 1.32, fx: 0.50, fy: 0.61 }, // Zoom IN onto "1. Bersihkan Cookie Netflix Dulu"
  { t: 22.5, scale: 1.32, fx: 0.50, fy: 0.61 },
  { t: 23.0, scale: 1.28, fx: 0.60, fy: 0.28 }, // Tab switcher -> close clearcookie tab
  { t: 24.4, scale: 1.28, fx: 0.60, fy: 0.28 },
  { t: 25.2, scale: 1.36, fx: 0.50, fy: 0.66 }, // Zoom IN onto red "2. Buka Netflix"
  { t: 26.6, scale: 1.36, fx: 0.50, fy: 0.66 },
  { t: 27.1, scale: 1.02, fx: 0.50, fy: 0.55 }, // Wide Netflix mobile prompt
  { t: 28.6, scale: 1.30, fx: 0.50, fy: 0.84 }, // Clean Zoom IN onto red "Buka Aplikasi" button
  { t: 30.6, scale: 1.30, fx: 0.50, fy: 0.84 },
  { t: 31.1, scale: 1.16, fx: 0.50, fy: 0.48 }, // Centered "Kami telah memindahkan infomu..."
  { t: 32.9, scale: 1.16, fx: 0.50, fy: 0.48 },
  { t: 33.6, scale: 1.00, fx: 0.50, fy: 0.50 }, // Full flagship reveal: Netflix Android logged in!
  { t: 39.5, scale: 1.00, fx: 0.50, fy: 0.50 },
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
    const a = ZOOM_KEYS[i], b = ZOOM_KEYS[i + 1];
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

// ---------------- Interactive UI Highlight Boxes & Floating Action Callouts ----------------
export type ActionCallout = {
  id: string;
  start: number;
  end: number;
  // Highlight box in normalized phone screen coordinates [0..1]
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
    id: "hl_chrome",
    start: 2.75,
    end: 4.15,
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
    start: 7.0,
    end: 8.65,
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
    start: 9.6,
    end: 12.95,
    x: 0.12,
    y: 0.345,
    w: 0.76,
    h: 0.125,
    radius: 18,
    label: "Isi PIN → Klik Masuk",
    pillPos: "below",
    accent: "#ff4d5a",
  },
  {
    id: "hl_hp",
    start: 15.8,
    end: 18.6,
    x: 0.51,
    y: 0.492,
    w: 0.36,
    h: 0.068,
    radius: 16,
    label: "Pilih Perangkat HP",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_cookie",
    start: 20.6,
    end: 22.5,
    x: 0.10,
    y: 0.582,
    w: 0.80,
    h: 0.052,
    radius: 14,
    label: "Wajib Klik Ini Dulu!",
    pillPos: "above",
    accent: "#f59e0b",
  },
  {
    id: "hl_close_tab",
    start: 23.0,
    end: 24.3,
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
    start: 25.0,
    end: 26.6,
    x: 0.10,
    y: 0.635,
    w: 0.80,
    h: 0.066,
    radius: 16,
    label: "Klik 2. Buka Netflix",
    pillPos: "above",
    accent: "#ff4d5a",
  },
  {
    id: "hl_buka_app",
    start: 28.3,
    end: 30.55,
    x: 0.06,
    y: 0.822,
    w: 0.88,
    h: 0.062,
    radius: 16,
    label: "Ketuk Buka Aplikasi",
    pillPos: "above",
    accent: "#ff4d5a",
  },
];

// ---------------- Animated Tap Ripple Points (synced to exact UI actions!) ----------------
export type TapPoint = { t: number; x: number; y: number; accent?: boolean; label: string };
export const TAPS: TapPoint[] = [
  { t: 3.65,  x: 0.42, y: 0.44,  accent: true,  label: "Tap Chrome icon" },
  { t: 6.45,  x: 0.50, y: 0.35,  accent: false, label: "Tap address bar" },
  { t: 8.15,  x: 0.46, y: 0.14,  accent: true,  label: "Tap Link yang Anda salin" },
  { t: 10.10, x: 0.50, y: 0.37,  accent: false, label: "Tap PIN field" },
  { t: 12.60, x: 0.50, y: 0.44,  accent: true,  label: "Tap Masuk" },
  { t: 17.60, x: 0.72, y: 0.53,  accent: true,  label: "Tap HP (Android Chrome)" },
  { t: 21.85, x: 0.50, y: 0.62,  accent: true,  label: "Tap 1. Bersihkan Cookie Netflix Dulu" },
  { t: 23.60, x: 0.87, y: 0.24,  accent: false, label: "Close clearcookies tab" },
  { t: 26.00, x: 0.50, y: 0.67,  accent: true,  label: "Tap 2. Buka Netflix" },
  { t: 29.85, x: 0.50, y: 0.865, accent: true,  label: "Tap Buka Aplikasi" },
];

// ---------------- Step Callout Header Badges ----------------
export type StepBadge = { num: string; idx: number; title: string; sub: string; start: number; end: number };
export const STEP_BADGES: StepBadge[] = [
  { num: "01", idx: 0, title: "Buka Google Chrome",           sub: "Android wajib pakai browser Chrome",         start: 2.1,  end: 4.4  },
  { num: "02", idx: 1, title: "Tempel Link Portal",           sub: "Ketuk kolom alamat → Link yang Anda salin",  start: 4.6,  end: 8.7  },
  { num: "03", idx: 2, title: "Masukkan PIN & Pilih HP",      sub: "Ketik PIN → Masuk → Pilih perangkat HP",     start: 8.9,  end: 19.4 },
  { num: "04", idx: 3, title: "Bersihkan Cookie Dulu",        sub: "Ketuk tombol 1 lalu tutup tab barunya",      start: 19.6, end: 24.4 },
  { num: "05", idx: 4, title: "Buka Netflix → Aplikasi",      sub: "Klik 2. Buka Netflix lalu Buka Aplikasi",    start: 24.6, end: 30.7 },
  { num: "06", idx: 5, title: "Otomatis Masuk & Siap Nonton", sub: "Info dipindahkan, langsung pilih profil!",   start: 30.9, end: 37.2 },
];
