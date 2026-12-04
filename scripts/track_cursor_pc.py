#!/usr/bin/env python3
"""Track the real Windows mouse cursor (x, y) across the 6 trimmed clips of pc_fast.mp4,
compute smooth Screen-Studio-style cursor-following zoom (scale, fx, fy) + click moments,
export src/videos/pc-edit/cursor_track.json, and save a 12-frame visual verification sheet.
"""

import json
import math
import os
import subprocess
import numpy as np
from scipy.ndimage import label, uniform_filter1d

VIDEO = "/home/andikadafan/remotion/public/pc-edit/pc_fast.mp4"
OUT_JSON = "/home/andikadafan/remotion/src/videos/pc-edit/cursor_track.json"
DEBUG_SHEET = "/home/andikadafan/remotion/out/pc-edit/cursor_debug.jpg"
DEBUG_DIR = "/home/andikadafan/remotion/out/pc-edit/work/cursor_dbg"
os.makedirs(DEBUG_DIR, exist_ok=True)

FPS = 30
W, H = 960, 540  # 0.5x analysis resolution (fast & razor-sharp for 16-24px cursor!)

CLIPS = [
    {"id": "login_portal",  "outStart": 2.0,  "outEnd": 21.8, "srcStart": 14.0, "srcEnd": 33.8},
    {"id": "run_cookie",    "outStart": 21.8, "outEnd": 26.5, "srcStart": 35.8, "srcEnd": 40.5},
    {"id": "netflix_acc1",  "outStart": 26.5, "outEnd": 37.3, "srcStart": 43.8, "srcEnd": 54.6},
    {"id": "switch_link",   "outStart": 37.3, "outEnd": 47.9, "srcStart": 59.8, "srcEnd": 70.4},
    {"id": "acc2_profiles", "outStart": 47.9, "outEnd": 53.1, "srcStart": 80.0, "srcEnd": 85.2},
    {"id": "netflix_acc2",  "outStart": 53.1, "outEnd": 61.1, "srcStart": 87.3, "srcEnd": 95.3},
]

TOTAL_FRAMES = int(round(63.5 * FPS))


def decode_segment(src_start: float, dur: float) -> np.ndarray:
    """Decode segment to grayscale (T, H, W) uint8 at 30fps using ffmpeg pipe."""
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-ss", f"{src_start:.3f}", "-t", f"{dur:.3f}", "-i", VIDEO,
        "-vf", f"fps={FPS},scale={W}:{H}",
        "-pix_fmt", "gray", "-f", "rawvideo", "pipe:1",
    ]
    raw = subprocess.check_output(cmd)
    n_frames = len(raw) // (W * H)
    return np.frombuffer(raw[: n_frames * W * H], dtype=np.uint8).reshape((n_frames, H, W))


def track_segment(frames: np.ndarray, init_xy: tuple[float, float]) -> tuple[np.ndarray, np.ndarray, list[int]]:
    """Track cursor (x, y) in [0..1] per frame using localized moving bright-patch detection."""
    T = len(frames)
    xs = np.full(T, np.nan, dtype=np.float32)
    ys = np.full(T, np.nan, dtype=np.float32)
    conf = np.zeros(T, dtype=np.float32)
    scene_cuts: list[int] = []

    last_x, last_y = init_xy[0] * W, init_xy[1] * H
    # Ignore very bottom taskbar (y > H - 22) and extreme top window chrome (y < 6)
    y_min, y_max = 6, H - 22

    for t in range(1, T):
        cur = frames[t].astype(np.int16)
        prv = frames[t - 1].astype(np.int16)
        diff = np.abs(cur - prv)

        # Fraction of screen changed: if > 6%, it's a scroll or page load (not just mouse move)
        changed_frac = float(np.mean(diff > 22))
        if changed_frac > 0.08:
            scene_cuts.append(t)
            continue

        # Cursor pixels are bright in current frame AND changed from previous frame
        # (Windows white arrow/hand has luma > 165; also allow dark-on-white I-beam if diff > 55)
        pos_diff = (cur - prv) > 32
        bright_cur = cur > 160
        mask = pos_diff & bright_cur
        mask[:y_min, :] = False
        mask[y_max:, :] = False

        if int(np.sum(mask)) < 4:
            # Fallback: dark cursor moving on bright modal (e.g., Leaving So Soon white card)
            mask = (diff > 45) & (cur < 90)
            mask[:y_min, :] = False
            mask[y_max:, :] = False

        n_pix = int(np.sum(mask))
        if 3 <= n_pix <= 380:
            lbl, n_comp = label(mask)
            best_score = -1.0
            best_pt = None
            for k in range(1, min(n_comp + 1, 25)):
                ys_k, xs_k = np.where(lbl == k)
                area = len(xs_k)
                if area < 3 or area > 180:
                    continue
                bw = int(xs_k.max() - xs_k.min()) + 1
                bh = int(ys_k.max() - ys_k.min()) + 1
                if bw > 28 or bh > 32:
                    continue
                cx = float(np.mean(xs_k))
                cy = float(np.mean(ys_k))
                dist = math.hypot(cx - last_x, cy - last_y)
                # Prefer cursor-sized blobs close to previous position (reject distant blinkers)
                size_score = 1.0 - abs(area - 22) / 160.0
                prox_score = math.exp(-dist / 220.0)
                score = size_score * 0.4 + prox_score * 0.6 + (0.15 if float(np.mean(cur[ys_k, xs_k])) > 200 else 0.0)
                if score > best_score:
                    best_score = score
                    best_pt = (cx, cy)

            if best_pt is not None and best_score > 0.35:
                # Reject impossible single-frame teleports (> 360px unless long unmeasured gap)
                dist = math.hypot(best_pt[0] - last_x, best_pt[1] - last_y)
                if dist < 380:
                    xs[t] = best_pt[0] / W
                    ys[t] = best_pt[1] / H
                    conf[t] = best_score
                    last_x, last_y = best_pt

    # Interpolate missing frames cleanly (piecewise hold / gentle linear across gaps)
    valid = np.where(~np.isnan(xs))[0]
    if len(valid) == 0:
        xs[:] = init_xy[0]
        ys[:] = init_xy[1]
    else:
        # Hold before first detection and after last detection
        xs[: valid[0]] = xs[valid[0]]
        ys[: valid[0]] = ys[valid[0]]
        xs[valid[-1] + 1 :] = xs[valid[-1]]
        ys[valid[-1] + 1 :] = ys[valid[-1]]
        for i in range(len(valid) - 1):
            a, b = valid[i], valid[i + 1]
            if b - a > 1:
                # If gap is short (< 18f), interpolate smoothly; if long dwell, hold at a then glide last 8f
                if b - a <= 18:
                    xs[a : b + 1] = np.linspace(xs[a], xs[b], b - a + 1)
                    ys[a : b + 1] = np.linspace(ys[a], ys[b], b - a + 1)
                else:
                    xs[a : b - 6] = xs[a]
                    ys[a : b - 6] = ys[a]
                    xs[b - 6 : b + 1] = np.linspace(xs[a], xs[b], 7)
                    ys[b - 6 : b + 1] = np.linspace(ys[a], ys[b], 7)

    # Outlier median filter (5 frames) to kill any 1-frame UI blink spike
    xs_med = xs.copy()
    ys_med = ys.copy()
    for t in range(2, T - 2):
        xs_med[t] = float(np.median(xs[t - 2 : t + 3]))
        ys_med[t] = float(np.median(ys[t - 2 : t + 3]))

    return xs_med, ys_med, scene_cuts


def detect_clicks(xs: np.ndarray, ys: np.ndarray, scene_cuts: list[int], out_start: float) -> list[dict]:
    """Detect mouse click / tick moments: where cursor moves to a target, pauses (dwells), or triggers a UI change."""
    T = len(xs)
    vel = np.zeros(T, dtype=np.float32)
    for t in range(1, T):
        vel[t] = math.hypot(xs[t] - xs[t - 1], ys[t] - ys[t - 1]) * FPS  # screen-widths / sec
    vel_sm = uniform_filter1d(vel, size=5)
    cut_set = set(scene_cuts)

    clicks: list[dict] = []
    last_click_f = -30
    for t in range(8, T - 4):
        if t - last_click_f < 26:
            continue
        # Trigger 1: UI page/card jump right after cursor settled nearby
        near_cut = any((t + d) in cut_set for d in range(0, 5))
        stopped_now = vel_sm[t] < 0.045
        moved_before = float(np.max(vel_sm[max(0, t - 28) : t])) > 0.14
        if (stopped_now and moved_before) or (near_cut and vel_sm[max(0, t - 2)] < 0.12):
            clicks.append({
                "t": round(out_start + t / FPS, 3),
                "f": int(round((out_start + t / FPS) * FPS)),
                "x": round(float(xs[t]), 4),
                "y": round(float(ys[t]), 4),
                "kind": "action" if near_cut else "click",
            })
            last_click_f = t
    return clicks


def main() -> None:
    raw_x = np.full(TOTAL_FRAMES, 0.50, dtype=np.float32)
    raw_y = np.full(TOTAL_FRAMES, 0.50, dtype=np.float32)
    raw_scale = np.full(TOTAL_FRAMES, 1.00, dtype=np.float32)
    all_clicks: list[dict] = []
    # Also mark scrolling / wide-browse windows where we smoothly zoom OUT so viewer sees full Netflix catalog!
    WIDE_WINDOWS = [
        (0.0, 2.1),     # Intro card
        (31.2, 37.2),   # Netflix Acc 1 full catalog & Top 10 scroll
        (53.7, 63.5),   # Netflix Acc 2 full catalog scroll + Outro card
    ]

    init_map = {
        "login_portal": (0.50, 0.50),
        "run_cookie": (0.50, 0.45),
        "netflix_acc1": (0.48, 0.50),
        "switch_link": (0.82, 0.16),
        "acc2_profiles": (0.55, 0.50),
        "netflix_acc2": (0.50, 0.50),
    }

    for clip in CLIPS:
        dur = clip["srcEnd"] - clip["srcStart"]
        frames = decode_segment(clip["srcStart"], dur)
        xs, ys, cuts = track_segment(frames, init_map[clip["id"]])
        clicks = detect_clicks(xs, ys, cuts, clip["outStart"])
        all_clicks.extend(clicks)

        f0 = int(round(clip["outStart"] * FPS))
        f1 = min(TOTAL_FRAMES, int(round(clip["outEnd"] * FPS)))
        seg_n = min(len(xs), f1 - f0)

        # Compute per-frame dynamic zoom target driven by mouse movement + clicks!
        # - Base interactive zoom: 1.85x while cursor is actively pointing/moving
        # - Tighter zoom-in (2.25x) right around mouse click/dwell ticks!
        # - Smooth zoom-out (1.0x) during wide catalog browse windows
        vel = np.zeros(seg_n, dtype=np.float32)
        for i in range(1, seg_n):
            vel[i] = math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]) * FPS

        click_frames_local = [int(round((c["t"] - clip["outStart"]) * FPS)) for c in clicks]

        for i in range(seg_n):
            gf = f0 + i
            gt = gf / FPS
            raw_x[gf] = xs[i]
            raw_y[gf] = ys[i]

            in_wide = any(a <= gt <= b for a, b in WIDE_WINDOWS)
            if in_wide:
                raw_scale[gf] = 1.0
                raw_x[gf] = 0.5
                raw_y[gf] = 0.5
                continue

            # Check proximity to any mouse click tick (dynamic zoom-in on every tick, zoom-out between ticks!)
            near_click = min((abs(i - cf) for cf in click_frames_local), default=999)
            if clip["id"] == "login_portal" and gt < 13.4:
                # Zoom in tightly on PIN / Masuk / TAB ticks, breathe out slightly between actions
                target_sc = 2.35 if near_click < 34 else 1.55
            elif clip["id"] == "login_portal":
                # Expanded 3-step NF Login card: punch in to 2.25x on button ticks, pull out to 1.45x between ticks
                target_sc = 2.25 if near_click < 32 else 1.45
            elif clip["id"] == "run_cookie":
                # Wide Netflix landing -> punch in 2.10x onto tab / cookie click!
                target_sc = 2.10 if near_click < 30 else 1.15
            elif clip["id"] == "netflix_acc1":
                # Who's watching: zoom in 2.20x right onto the clicked profile avatar!
                target_sc = 2.20 if near_click < 32 else 1.30
            elif clip["id"] == "switch_link":
                # Follow cursor dynamically into top-right Sign Out -> Leaving So Soon -> Ganti Link ticks!
                target_sc = 2.30 if near_click < 32 else 1.40
            elif clip["id"] == "acc2_profiles":
                # Zoom in 2.20x right onto Account #2's clicked profile!
                target_sc = 2.20 if near_click < 32 else 1.30
            else:
                target_sc = 1.0

            # Pull out smoothly whenever the mouse sweeps fast across the screen (Screen Studio look!)
            if vel[i] > 0.35:
                target_sc = max(1.18, target_sc - 0.55)
            raw_scale[gf] = target_sc

        print(f"Tracked {clip['id']:14s}: {seg_n:3d} frames, {len(clicks):2d} mouse ticks detected")

    # Critically-damped spring / bidirectional smooth filter for silky Screen-Studio camera motion!
    # Smooth scale over ~22 frames (~0.73s) and cursor focal point over ~14 frames (~0.47s)
    sm_scale = uniform_filter1d(uniform_filter1d(raw_scale, size=18), size=14)
    sm_x = uniform_filter1d(uniform_filter1d(raw_x, size=13), size=9)
    sm_y = uniform_filter1d(uniform_filter1d(raw_y, size=13), size=9)

    # Clamp focal point inside safe viewport bounds so zoomed frame NEVER reveals black edges outside the video!
    for f in range(TOTAL_FRAMES):
        sc = float(max(1.0, sm_scale[f]))
        half = 0.5 / sc
        sm_scale[f] = sc
        sm_x[f] = float(np.clip(sm_x[f], half, 1.0 - half))
        sm_y[f] = float(np.clip(sm_y[f], half, 1.0 - half))

    # Detect major zoom-in / zoom-out transitions for synced whoosh SFX!
    zoom_events: list[dict] = []
    last_zf = -30
    for f in range(10, TOTAL_FRAMES - 10):
        if f - last_zf < 36:
            continue
        delta = float(sm_scale[f + 8] - sm_scale[f - 8])
        if delta > 0.30:
            zoom_events.append({"t": round(f / FPS, 3), "f": f, "dir": "in", "delta": round(delta, 2)})
            last_zf = f
        elif delta < -0.30:
            zoom_events.append({"t": round(f / FPS, 3), "f": f, "dir": "out", "delta": round(delta, 2)})
            last_zf = f

    # Export compact JSON (round to 4 decimals; ~95KB total, instant import in Remotion!)
    payload = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "frames": [
            [round(float(sm_scale[f]), 3), round(float(sm_x[f]), 4), round(float(sm_y[f]), 4)]
            for f in range(TOTAL_FRAMES)
        ],
        "clicks": all_clicks,
        "zoomEvents": zoom_events,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as fp:
        json.dump(payload, fp, separators=(",", ":"))
    print(f"Saved {OUT_JSON}: {TOTAL_FRAMES} frames, {len(all_clicks)} clicks, {len(zoom_events)} zoom sweeps")

    # Build a 12-frame visual debug sheet showing RAW tracked cursor (cyan dot) + SMOOTH camera target (red crosshair)
    sample_times = [3.5, 5.5, 12.6, 17.5, 21.0, 24.8, 29.8, 38.2, 39.5, 45.6, 51.8, 56.0]
    dbg_imgs: list[str] = []
    for idx, st in enumerate(sample_times):
        # Find source timestamp for st
        src_t = None
        for c in CLIPS:
            if c["outStart"] <= st <= c["outEnd"]:
                src_t = c["srcStart"] + (st - c["outStart"])
                break
        if src_t is None:
            continue
        f = min(TOTAL_FRAMES - 1, int(round(st * FPS)))
        rx, ry = int(raw_x[f] * 640), int(raw_y[f] * 360)
        sx, sy = int(sm_x[f] * 640), int(sm_y[f] * 360)
        sc = sm_scale[f]
        out_png = os.path.join(DEBUG_DIR, f"dbg_{idx:02d}.png")
        vf = (
            f"scale=640:360,"
            f"drawbox=x={max(0,rx-10)}:y={max(0,ry-10)}:w=20:h=20:color=cyan@0.9:t=2,"
            f"drawbox=x={max(0,sx-14)}:y={max(0,sy-14)}:w=28:h=28:color=red@0.9:t=2,"
            f"drawtext=text='t={st:.1f}s z={sc:.2f}x':x=8:y=8:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.75"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{src_t:.3f}", "-i", VIDEO, "-frames:v", "1", "-vf", vf, out_png],
            check=True,
        )
        dbg_imgs.append(out_png)

    inputs = " ".join(f'-i "{p}"' for p in dbg_imgs)
    layout = "|".join(f"{(i % 4) * 480}_{(i // 4) * 270}" for i in range(len(dbg_imgs)))
    flt = ";".join(f"[{i}:v]scale=480:270[v{i}]" for i in range(len(dbg_imgs))) + ";" + "".join(f"[v{i}]" for i in range(len(dbg_imgs))) + f"xstack=inputs={len(dbg_imgs)}:layout={layout}[out]"
    subprocess.run(
        f'ffmpeg -y -loglevel error {inputs} -filter_complex "{flt}" -map "[out]" -q:v 3 "{DEBUG_SHEET}"',
        shell=True, check=True,
    )
    print(f"Saved visual cursor tracking debug sheet: {DEBUG_SHEET}")


if __name__ == "__main__":
    main()
