#!/usr/bin/env python3
"""Build synchronized BGM, real SFX track, stems, mix.wav, and cues.md for Petir Terbang (2500 frames @ 30 fps)."""

import math
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt, lfilter

SR = 48000
FPS = 30
TOTAL_FRAMES = 2500
N = int(round((TOTAL_FRAMES / FPS) * SR))

BASE = "/home/andikadafan/remotion/public/petir-terbang"
VOICE_WAV = f"{BASE}/voice.wav"
SFX_DIR = f"{BASE}/audio/sfx"
OUT_DIR = f"{BASE}/audio"
STEMS_DIR = f"{OUT_DIR}/stems"
os.makedirs(STEMS_DIR, exist_ok=True)


def load_clip(path: str, gain_db: float = 0.0, max_dur: float | None = None, loop_to: float | None = None) -> np.ndarray:
    """Load any wav/mp3 via ffmpeg to 48kHz stereo float32."""
    tmp = "/tmp/petir_clip_tmp.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "2", tmp],
        check=True,
    )
    data, _ = sf.read(tmp, dtype="float32")
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    if loop_to is not None:
        target = int(loop_to * SR)
        if len(data) < target:
            xf = min(int(0.08 * SR), len(data) // 4)
            out = data.copy()
            while len(out) < target:
                if xf > 0:
                    fade_out = np.linspace(1, 0, xf, dtype=np.float32)[:, None]
                    fade_in = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
                    ov = out[-xf:] * fade_out + data[:xf] * fade_in
                    out = np.concatenate([out[:-xf], ov, data[xf:]], axis=0)
                else:
                    out = np.concatenate([out, data], axis=0)
            data = out[:target]
    if max_dur is not None:
        data = data[: int(max_dur * SR)]
    gain = 10 ** (gain_db / 20.0)
    return data * gain


def find_onset(clip: np.ndarray, frac: float = 0.45) -> int:
    """First sample reaching frac of peak (to align hit transient to exact frame)."""
    mono = np.max(np.abs(clip), axis=1)
    pk = float(np.max(mono))
    if pk < 1e-6:
        return 0
    idx = np.argmax(mono >= pk * frac)
    return int(idx)


def fade(clip: np.ndarray, fi: float = 0.01, fo: float = 0.03) -> np.ndarray:
    c = clip.copy()
    ni = min(int(fi * SR), len(c) // 2)
    no = min(int(fo * SR), len(c) // 2)
    if ni > 0:
        c[:ni] *= np.linspace(0, 1, ni, dtype=np.float32)[:, None]
    if no > 0:
        c[-no:] *= np.linspace(1, 0, no, dtype=np.float32)[:, None]
    return c


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    b, a = butter(2, min(cutoff / (SR / 2), 0.95), btype="low")
    return filtfilt(b, a, x, axis=0).astype(np.float32)


def highpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    b, a = butter(2, max(cutoff / (SR / 2), 0.001), btype="high")
    return filtfilt(b, a, x, axis=0).astype(np.float32)


def place(buf: np.ndarray, clip: np.ndarray, frame: float, align_peak: bool = False, pan: float = 0.0,
          fi: float = 0.005, fo: float = 0.025) -> None:
    c = fade(clip, fi, fo)
    if pan != 0.0:
        l_g = math.cos((pan + 1) * math.pi / 4)
        r_g = math.sin((pan + 1) * math.pi / 4)
        c[:, 0] *= l_g * math.sqrt(2)
        c[:, 1] *= r_g * math.sqrt(2)
    start = int(round((frame / FPS) * SR))
    if align_peak:
        start -= find_onset(c)
    if start < 0:
        c = c[-start:]
        start = 0
    end = min(len(buf), start + len(c))
    if end > start:
        buf[start:end] += c[: end - start]


# ---------------- Original Cinematic BGM (Taiko + Shamisen + Tension Drone + Dawn) ----------------
def make_taiko(dur: float = 0.75, freq: float = 68.0, punch: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f_env = freq * (1.0 + 1.15 * np.exp(-t * 28.0))
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    body = np.sin(phase) * np.exp(-t * 5.2) + 0.35 * np.sin(phase * 1.52) * np.exp(-t * 9.0)
    rng = np.random.default_rng(42)
    skin = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 55.0) * 0.45 * punch
    b, a = butter(2, 900 / (SR / 2), btype="low")
    skin = lfilter(b, a, skin).astype(np.float32)
    sig = (body + skin) * 0.65
    return np.stack([sig, sig], axis=1)


def make_shamisen(freq: float, dur: float = 0.45, bright: float = 0.5) -> np.ndarray:
    """Karplus-Strong plucked string with woody shamisen resonance."""
    n = int(dur * SR)
    p = max(2, int(round(SR / freq)))
    rng = np.random.default_rng(int(freq * 100))
    ring = rng.uniform(-1, 1, p).astype(np.float32)
    out = np.zeros(n, dtype=np.float32)
    decay = 0.992 - 0.004 * (1.0 - bright)
    for i in range(n):
        idx = i % p
        nxt = (i + 1) % p
        out[i] = ring[idx]
        ring[idx] = decay * (0.55 * ring[idx] + 0.45 * ring[nxt])
    t = np.arange(n, dtype=np.float32) / SR
    out *= np.exp(-t * 3.8)
    b, a = butter(2, [220 / (SR / 2), min(4200 / (SR / 2), 0.9)], btype="band")
    out = lfilter(b, a, out).astype(np.float32)
    return np.stack([out * 0.95, out * 1.05], axis=1) * 0.55


def make_pad(freqs: list[float], dur: float, fi: float = 0.6, fo: float = 0.8, cutoff: float = 900.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    l = np.zeros(n, dtype=np.float32)
    r = np.zeros(n, dtype=np.float32)
    for k, f in enumerate(freqs):
        det = 1.0 + 0.0025 * (1 if k % 2 else -1)
        w1 = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t + 0.4) + 0.15 * np.sin(6 * np.pi * f * t)
        w2 = np.sin(2 * np.pi * f * det * t + 0.7) + 0.35 * np.sin(4 * np.pi * f * det * t)
        l += w1
        r += w2
    sig = np.stack([l, r], axis=1) / max(1, len(freqs))
    sig = lowpass(sig, cutoff)
    return fade(sig, fi, fo) * 0.24


def make_riser(dur: float, f0: float = 73.4, f1: float = 293.7) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    u = t / dur
    freq = f0 * ((f1 / f0) ** (u ** 1.4))
    ph = 2 * np.pi * np.cumsum(freq) / SR
    ph2 = 2 * np.pi * np.cumsum(freq * 1.498) / SR
    sig = (np.sin(ph) + 0.4 * np.sin(ph2)) * (u ** 1.6) * 0.30
    rng = np.random.default_rng(7)
    shimmer = highpass(rng.standard_normal((n, 2)).astype(np.float32), 1800) * (u[:, None] ** 2.4) * 0.05
    out = np.stack([sig, sig * 0.96], axis=1) + shimmer
    return fade(out, 0.3, 0.04)


def build_music() -> np.ndarray:
    m = np.zeros((N, 2), dtype=np.float32)
    # Scene 1 (0.0 - 10.35s): Ominous night taiko + D-minor drone
    place(m, make_pad([73.42, 110.0, 146.83], 10.5, fi=0.3, fo=0.6, cutoff=480), 0)
    taiko_big = make_taiko(0.9, 62.0, 1.0)
    taiko_low = make_taiko(0.6, 82.0, 0.7)
    for sec in [0.1, 1.6, 3.1, 4.6, 6.44, 8.03]:
        place(m, taiko_big if sec in (0.1, 6.44, 8.03) else taiko_low * 0.65, sec * FPS)

    # Scene 2 (10.35 - 17.05s): Low forge tension drone (quiet during captain's yell)
    s2 = make_pad([73.42, 103.83, 146.83], 6.5, fi=0.3, fo=0.5, cutoff=360) * 0.65
    place(m, s2, 10.35 * FPS)
    place(m, taiko_low * 0.5, 10.5 * FPS)
    place(m, taiko_big * 0.6, 13.4 * FPS)

    # Scene 3 (17.05 - 23.75s): Stealth shamisen ostinato (Hirajoshi D3-A3-Bb3-A3-G3-Eb3)
    stealth_notes = [146.83, 220.0, 233.08, 220.0, 196.0, 155.56, 146.83, 220.0]
    step = 0.28
    t_cur = 17.20
    k = 0
    while t_cur < 23.6:
        note = make_shamisen(stealth_notes[k % len(stealth_notes)], 0.36, bright=0.45) * 0.55
        place(m, note, t_cur * FPS, pan=-0.25 if k % 2 == 0 else 0.25)
        if k % 4 == 0:
            place(m, taiko_low * 0.42, t_cur * FPS)
        t_cur += step
        k += 1

    # Scene 4 (23.75 - 30.50s): Suspense swell then HARD CUT to dead silence at 30.5s!
    place(m, make_pad([73.42, 110.0, 155.56], 6.6, fi=0.2, fo=0.08, cutoff=600) * 0.9, 23.85 * FPS)
    place(m, taiko_big * 0.75, 24.0 * FPS)
    place(m, taiko_low * 0.5, 26.35 * FPS)
    # 30.50s - 32.55s: ZERO MUSIC (dead silence comedy beat)

    # Scene 5 (32.55 - 41.58s): Playful curious tiptoe shamisen
    curious = [293.66, 233.08, 220.0, 293.66, 311.13, 293.66, 220.0, 196.0]
    t_cur = 32.75
    k = 0
    while t_cur < 41.4:
        note = make_shamisen(curious[k % len(curious)], 0.32, bright=0.72) * 0.52
        place(m, note, t_cur * FPS, pan=0.2 if k % 2 else -0.2)
        if k % 2 == 0:
            place(m, make_taiko(0.25, 130.0, 0.4) * 0.35, t_cur * FPS)
        t_cur += 0.36
        k += 1

    # Scene 6 (41.58 - 51.09s): Lively comedic taiko + shamisen bounce
    comedy = [293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 220.0]
    t_cur = 41.70
    k = 0
    while t_cur < 50.9:
        note = make_shamisen(comedy[k % len(comedy)], 0.30, bright=0.82) * 0.58
        place(m, note, t_cur * FPS, pan=-0.22 if k % 2 else 0.22)
        if k % 2 == 0:
            place(m, make_taiko(0.35, 92.0 if k % 4 == 0 else 125.0, 0.65) * 0.55, t_cur * FPS)
        t_cur += 0.25
        k += 1

    # Scene 7 (51.09 - 60.36s): Cinematic reveal drop + clean educational pulse
    place(m, make_taiko(1.4, 48.0, 1.0) * 1.15, 53.03 * FPS)  # "Namanya petir terbang"
    place(m, make_pad([73.42, 146.83, 220.0, 293.66], 9.1, fi=0.35, fo=0.4, cutoff=820) * 0.95, 51.2 * FPS)
    for sec in np.arange(53.5, 60.2, 0.75):
        place(m, make_shamisen(293.66 if int(sec * 2) % 2 == 0 else 220.0, 0.5, 0.6) * 0.42, sec * FPS)

    # Scene 8 & 9a (60.36 - 71.38s): Mounting tension riser -> HARD CUT before whisper at 71.40s!
    place(m, make_riser(10.8, 73.42, 261.63) * 0.95, 60.45 * FPS)
    for sec in [60.6, 62.1, 63.6, 65.1, 66.8, 67.9, 68.9, 69.8, 70.5]:
        place(m, taiko_big * (0.45 + 0.06 * (sec - 60.0)), sec * FPS)
    # 71.38s - 73.81s: TOTAL SILENCE for the whisper & 0.53s hold!

    # Scene 9b (73.81s = f2214): Sub-bass reinforcement under VO's explosion + faint tinnitus ring
    sub = make_taiko(2.2, 38.0, 0.6) * 1.05
    place(m, sub, 73.81 * FPS)
    n_ring = int(2.2 * SR)
    t_r = np.arange(n_ring, dtype=np.float32) / SR
    ring_env = np.sin(np.pi * np.minimum(1.0, t_r / 0.25)) * np.exp(-t_r * 1.3)
    ring = np.sin(2 * np.pi * 4150.0 * t_r) * ring_env * 0.018
    place(m, np.stack([ring, ring], axis=1), 74.15 * FPS)

    # Scene 10 (76.43 - 83.25s): Calm, noble dawn epic chord resolving on final frame
    place(m, make_pad([73.42, 146.83, 220.0, 329.63, 369.99], 6.75, fi=0.7, fo=0.85, cutoff=1100) * 1.05, 76.45 * FPS)
    place(m, make_taiko(1.6, 58.0, 0.8) * 0.75, 76.62 * FPS)
    place(m, make_shamisen(293.66, 1.1, 0.75) * 0.45, 78.19 * FPS)
    place(m, make_shamisen(440.0, 1.3, 0.75) * 0.45, 79.87 * FPS)
    place(m, make_shamisen(587.33, 1.8, 0.85) * 0.52, 82.05 * FPS)
    place(m, make_taiko(1.2, 65.0, 0.7) * 0.65, 82.70 * FPS)
    return m


# ---------------- Real SFX Layer ----------------
def build_sfx() -> tuple[np.ndarray, list[str]]:
    s = np.zeros((N, 2), dtype=np.float32)
    cues: list[str] = []

    def add_cue(label: str, filename: str, frame: float, gain_db: float = -6.0, align_peak: bool = False,
                max_dur: float | None = None, loop_to: float | None = None, pan: float = 0.0,
                fi: float = 0.006, fo: float = 0.04, lp: float | None = None):
        path = os.path.join(SFX_DIR, filename)
        clip = load_clip(path, gain_db=gain_db, max_dur=max_dur, loop_to=loop_to)
        if lp is not None:
            clip = lowpass(clip, lp)
        place(s, clip, frame, align_peak=align_peak, pan=pan, fi=fi, fo=fo)
        cues.append(f"- **f{int(round(frame)):04d}** ({frame/FPS:5.2f}s) | `{filename}` | {label} ({gain_db:+.1f} dB)")

    # Scene 1: Night wind + heavy iron thud on snap zoom to bomb
    add_cue("Night fortress wind bed", "wind_night.wav", 0, gain_db=-12, max_dur=10.4, fi=0.2, fo=0.4)
    add_cue("Iron bomb thud on snap zoom", "iron_thud.wav", 193, gain_db=-4, align_peak=True)
    add_cue("Iron bomb settle thud", "iron_thud.wav", 241, gain_db=-6, align_peak=True)

    # Scene 2: Forge shove + captain slams/dismisses out the door
    add_cue("Bomb pushed back to chest", "iron_thud.wav", 402, gain_db=-5, align_peak=True)
    add_cue("Heavy wooden workshop door shut", "door_shut.wav", 495, gain_db=-4, align_peak=True)

    # Scene 3: Sneak footsteps in grass, ignite tiny fuse, roll bomb down hill
    add_cue("Sneaking footsteps in grass", "steps_grass.wav", 555, gain_db=-7, max_dur=3.0)
    add_cue("Tiny fuse struck/lit", "match_light.wav", 615, gain_db=-6, align_peak=True, max_dur=1.4)
    add_cue("Iron bomb rolling down dirt hill", "bomb_roll.mp3", 640, gain_db=-8, max_dur=3.1, fi=0.1, fo=0.3)

    # Scene 4: Campfire crackle, guards panic run, clock ticks, dead silence + crickets
    add_cue("Campfire crackling bed", "fire_crackle.wav", 715, gain_db=-11, max_dur=9.2, fi=0.2, fo=0.4)
    add_cue("Guards panic running footsteps", "run_steps.wav", 790, gain_db=-6, max_dur=2.2)
    add_cue("1 minute clock tick", "clock_tick.wav", 864, gain_db=-5, align_peak=True)
    add_cue("2 minutes clock tick", "clock_tick.wav", 897, gain_db=-5, align_peak=True)
    add_cue("Awkward silence night crickets", "crickets_night.wav", 918, gain_db=-10, max_dur=2.1, fi=0.15, fo=0.3)

    # Scene 5: Curious samurai steps, metal poke, shaking bomb rattle
    add_cue("Curious samurai footsteps", "steps_grass.wav", 985, gain_db=-9, max_dur=1.8)
    add_cue("Sword hilt poke on iron bomb", "iron_hit_1.wav", 1038, gain_db=-10, align_peak=True, max_dur=0.45)
    add_cue("Shaking bomb rattle (shk-shk)", "bomb_rattle.mp3", 1062, gain_db=-6, max_dur=2.1)

    # Scene 6: Sword clang + snap, crowd laughter, betting coins, repeated hammering
    add_cue("Katana smash on iron bomb", "sword_clang.wav", 1282, gain_db=-3, align_peak=True)
    add_cue("Katana blade snaps", "iron_hit_2.wav", 1308, gain_db=-5, align_peak=True)
    add_cue("Samurai crowd laughing", "crowd_laugh.mp3", 1365, gain_db=-8, max_dur=4.5, fi=0.2, fo=0.4)
    add_cue("Betting coins jingling", "coins_real.mp3", 1405, gain_db=-9, max_dur=3.2)
    add_cue("Crowd whack 1 on bomb", "iron_hit_1.wav", 1465, gain_db=-6, align_peak=True, pan=-0.2)
    add_cue("Crowd whack 2 on bomb", "iron_hit_2.wav", 1488, gain_db=-6, align_peak=True, pan=0.2)
    add_cue("Crowd whack 3 on bomb", "iron_hit_3.wav", 1508, gain_db=-6, align_peak=True, pan=-0.1)

    # Scene 7: X-ray transition whoosh into cutaway bomb
    add_cue("X-Ray zoom-in whoosh", "xray_whoosh.wav", 1538, gain_db=-4, align_peak=True)

    # Scene 8 & 9a: Macro burning fuse hiss + muffled outside hits + rising heartbeat
    add_cue("Burning spiral fuse hiss (loop)", "fuse_burn.mp3", 1815, gain_db=-10, loop_to=12.6, max_dur=12.6, fi=0.35, fo=0.12)
    add_cue("Muffled outside bomb knock 1", "iron_hit_1.wav", 1860, gain_db=-14, align_peak=True, lp=550)
    add_cue("Muffled outside bomb knock 2", "iron_hit_2.wav", 1905, gain_db=-14, align_peak=True, lp=550)
    add_cue("Muffled outside bomb knock 3", "iron_hit_3.wav", 1955, gain_db=-13, align_peak=True, lp=550)
    add_cue("Tension heartbeat loop", "heartbeat_real.mp3", 1840, gain_db=-8, loop_to=10.0, max_dur=10.0, fi=0.3, fo=0.2)
    add_cue("Giant raises sledgehammer whoosh", "hammer_swing.wav", 2060, gain_db=-5, align_peak=True)

    # Scene 10: Distant fire embers + calm dawn morning breeze
    add_cue("Distant smoldering embers", "fire_crackle.wav", 2295, gain_db=-14, max_dur=6.8, fi=0.5, fo=0.6, lp=1800)
    add_cue("Dawn morning wind on castle wall", "morning_breeze.wav", 2300, gain_db=-12, max_dur=6.6, fi=0.5, fo=0.6)

    return s, cues


def main() -> None:
    voice, sr = sf.read(VOICE_WAV, dtype="float32")
    assert sr == SR
    if voice.ndim == 1:
        voice = np.stack([voice, voice], axis=1)
    v_buf = np.zeros((N, 2), dtype=np.float32)
    v_buf[: min(N, len(voice))] = voice[: min(N, len(voice))]

    # Smooth voice-activity ducking envelope for BGM so VO is always crisp & intelligible
    v_mono = np.abs(v_buf[:, 0]) + np.abs(v_buf[:, 1])
    win = int(0.18 * SR)
    kernel = np.ones(win, dtype=np.float32) / win
    v_env = np.convolve(v_mono, kernel, mode="same")
    duck = 1.0 - 0.58 * np.clip((v_env - 0.012) / 0.06, 0.0, 1.0)
    duck = lowpass(duck[:, None], 6.0)[:, 0]

    music = build_music()
    sfx, cues = build_sfx()

    # Standard mix balance: voice untouched (0 dB), music tucked cleanly under VO with +3 dB relative lift on open moments, SFX -6 dB
    music_ducked = music * (duck[:, None] * 0.58)
    sfx_scaled = sfx * (10 ** (-6.0 / 20.0))

    mix = v_buf + music_ducked + sfx_scaled
    # Soft peak safety limiter at -1.0 dBFS (0.891)
    pk = float(np.max(np.abs(mix)))
    if pk > 0.89:
        mix = np.tanh(mix / pk * 1.15) * (0.89 / math.tanh(1.15))

    sf.write(f"{STEMS_DIR}/voice.wav", v_buf, SR, subtype="PCM_16")
    sf.write(f"{STEMS_DIR}/music.wav", music_ducked, SR, subtype="PCM_16")
    sf.write(f"{STEMS_DIR}/sfx.wav", sfx_scaled, SR, subtype="PCM_16")
    sf.write(f"{OUT_DIR}/mix.wav", mix, SR, subtype="PCM_16")
    # Also write MP3 copy for fast Remotion Studio preview
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", f"{OUT_DIR}/mix.wav", "-b:a", "192k", f"{OUT_DIR}/mix.mp3"],
        check=True,
    )

    with open(f"{OUT_DIR}/cues.md", "w", encoding="utf-8") as f:
        f.write("# Petir Terbang — Frame-Synced Audio Cue Sheet (30 fps, 2500 frames)\n\n")
        f.write("- Voiceover: `voice.wav` (83.23 s, explosion baked at f2214 / 73.81 s)\n")
        f.write("- Mix: `mix.wav` (48 kHz stereo) + stems in `stems/`\n\n## SFX Cues\n\n")
        f.write("\n".join(cues) + "\n")

    print(f"Built mix.wav ({N/SR:.2f}s, peak={float(np.max(np.abs(mix))):.3f}) and {len(cues)} SFX cues.")


if __name__ == "__main__":
    main()
