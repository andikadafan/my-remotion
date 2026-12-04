// Flagship vertical 9:16 Remotion edit of Android Netflix login tutorial (1080x1920, 30fps, 39.5s / 1185 frames).
// Features: sleek smartphone bezel mockup, animated studio backdrop, tap-following auto-zoom & tap ripples,
// airtight email & search-history privacy censors, step callout header, progress bar, intro/outro cards, and real mobile SFX.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  getInputProps,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CENSORS, CLIPS, CUT_TIMES, FPS, STEP_BADGES, TAPS, TOTAL_FRAMES, TOTAL_SEC, srcTimeAt, zoomAt } from "./timeline";

export const ANDROID_EDIT_FRAMES = TOTAL_FRAMES;

const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const exit = interpolate(frame, [44, 59], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(enter, [0, 1], [54, 0]);
  const scale = interpolate(enter, [0, 1], [0.92, 1]) * interpolate(exit, [0, 1], [1.05, 1]);

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
        opacity: exit,
        background: "radial-gradient(circle at 50% 45%, rgba(229,9,20,0.26) 0%, rgba(10,11,18,0.98) 65%)",
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px) scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          textAlign: "center",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            padding: "12px 28px",
            borderRadius: 999,
            background: "rgba(229, 9, 20, 0.2)",
            border: "1.5px solid rgba(229, 9, 20, 0.58)",
            color: "#ff6b72",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          Panduan Android • Super Cepat
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            color: "#ffffff",
            letterSpacing: -2,
            lineHeight: 1.08,
            textShadow: "0 14px 40px rgba(0,0,0,0.7)",
          }}
        >
          Cara Login Netflix
          <br />
          <span style={{ color: "#e50914" }}>di HP Android</span>
        </div>
        <div style={{ fontSize: 32, color: "rgba(255,255,255,0.75)", fontWeight: 500, lineHeight: 1.35 }}>
          Cukup Pakai Chrome &amp; NF Login
          <br />
          Tanpa Ketik Email atau Password
        </div>
      </div>
    </AbsoluteFill>
  );
};

const OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 135 } });
  const scale = interpolate(enter, [0, 1], [0.9, 1]);

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
        background: "radial-gradient(circle at 50% 45%, rgba(34,197,94,0.20) 0%, rgba(10,11,18,0.98) 68%)",
        opacity: enter,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            background: "linear-gradient(135deg, #22c55e, #15803d)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 58,
            color: "#ffffff",
            fontWeight: 900,
            boxShadow: "0 16px 46px rgba(34,197,94,0.45)",
          }}
        >
          ✓
        </div>
        <div style={{ fontSize: 74, fontWeight: 900, color: "#ffffff", letterSpacing: -1.5, lineHeight: 1.1 }}>
          Berhasil Login
          <br />
          di Android!
        </div>
        <div style={{ fontSize: 30, color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>
          Tinggal pilih profilmu &amp; selamat menonton
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StepHeader: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const badge = STEP_BADGES.find((b) => t >= b.start && t < b.end);
  if (!badge) return null;

  const localFrame = Math.round((t - badge.start) * fps);
  const remainSec = badge.end - t;
  const pop = spring({ frame: localFrame, fps, config: { damping: 17, stiffness: 190 } });
  const fadeOut = interpolate(remainSec, [0, 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ty = interpolate(pop, [0, 1], [-24, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 66,
        left: 64,
        right: 64,
        transform: `translateY(${ty}px) scale(${0.95 + 0.05 * pop})`,
        opacity: pop * fadeOut,
        display: "flex",
        alignItems: "center",
        gap: 20,
        padding: "18px 26px 18px 20px",
        borderRadius: 24,
        background: "rgba(16, 17, 25, 0.94)",
        border: "1.5px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 18px 44px rgba(0, 0, 0, 0.6)",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          minWidth: 64,
          height: 64,
          borderRadius: 18,
          background: "linear-gradient(135deg, #e50914, #b20710)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          fontWeight: 900,
          boxShadow: "0 8px 22px rgba(229,9,20,0.48)",
        }}
      >
        {badge.num}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ fontSize: 32, fontWeight: 800, color: "#ffffff", letterSpacing: -0.5 }}>{badge.title}</div>
        <div style={{ fontSize: 21, fontWeight: 500, color: "rgba(255,255,255,0.74)" }}>{badge.sub}</div>
      </div>
    </div>
  );
};

export const AndroidTutorialEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const props = (getInputProps() as { muteAudio?: boolean }) ?? {};

  const { scale, fx, fy } = zoomAt(t);
  const srcT = srcTimeAt(t);
  const progress = Math.min(1, Math.max(0, t / TOTAL_SEC));

  let cutFlash = 0;
  for (const ct of CUT_TIMES) {
    const d = Math.abs(t - ct);
    if (d < 0.14) cutFlash = Math.max(cutFlash, (1 - d / 0.14) * 0.34);
  }

  const gx = 50 + Math.sin(t * 0.35) * 16;
  const gy = 48 + Math.cos(t * 0.25) * 12;
  const txPct = (0.5 - fx) * 100;
  const tyPct = (0.5 - fy) * 100;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${gx}% ${gy}%, #2b111c 0%, #11131e 52%, #08090f 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Subtle studio dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.45,
        }}
      />

      {/* Flagship Android Smartphone Mockup (exact 720:1600 aspect ratio = 684x1520) */}
      {t >= 1.8 && t <= 37.6 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 216,
            width: 696,
            height: 1546,
            marginLeft: -348,
            borderRadius: 56,
            padding: 12,
            background: "linear-gradient(145deg, #323646 0%, #171922 45%, #2a2d3a 100%)",
            boxShadow:
              "0 40px 100px rgba(0,0,0,0.82), 0 0 0 1.5px rgba(255,255,255,0.16), 0 0 80px rgba(229,9,20,0.14)",
          }}
        >
          {/* Phone Screen Inner Viewport */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 44,
              overflow: "hidden",
              background: "#0d0e13",
            }}
          >
            {/* Zoomable & Pannable Screen Content (Video + Privacy Censors + Tap Ripples move together in exact lockstep!) */}
            <div
              style={{
                width: "100%",
                height: "100%",
                transformOrigin: "50% 50%",
                transform: `scale(${scale.toFixed(4)}) translate(${txPct.toFixed(3)}%, ${tyPct.toFixed(3)}%)`,
                willChange: "transform",
              }}
            >
              {CLIPS.map((c) => {
                const from = Math.round(c.outStart * FPS);
                const dur = Math.round((c.outEnd - c.outStart) * FPS);
                const startFrom = Math.round(c.srcStart * FPS);
                return (
                  <Sequence key={c.id} from={from} durationInFrames={dur}>
                    <OffthreadVideo
                      src={staticFile("android-edit/android_cfr.mp4")}
                      startFrom={startFrom}
                      muted
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </Sequence>
                );
              })}

              {/* AIRTIGHT PRIVACY CENSORS (Email Save-Password Banner + Chrome Search History) */}
              {srcT !== null &&
                CENSORS.map((m) => {
                  if (srcT < m.srcStart || srcT > m.srcEnd) return null;
                  return (
                    <div
                      key={m.id}
                      style={{
                        position: "absolute",
                        left: `${m.x * 100}%`,
                        top: `${m.y * 100}%`,
                        width: `${m.w * 100}%`,
                        height: `${m.h * 100}%`,
                        background: m.bg,
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "center",
                        paddingTop: m.label ? 72 : 0,
                        pointerEvents: "none",
                      }}
                    >
                      {m.label && (
                        <div
                          style={{
                            padding: "12px 24px",
                            borderRadius: 999,
                            background: "rgba(255,255,255,0.06)",
                            border: "1px solid rgba(255,255,255,0.12)",
                            color: "rgba(255,255,255,0.48)",
                            fontSize: 20,
                            fontWeight: 600,
                            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
                          }}
                        >
                          🔒 {m.label}
                        </div>
                      )}
                    </div>
                  );
                })}

              {/* Animated Mobile Tap Ripple Rings */}
              {TAPS.map((tp, idx) => {
                const age = frame - Math.round(tp.t * FPS);
                if (age < 0 || age > 16) return null;
                const u = age / 16;
                const rScale = 0.35 + u * 1.45;
                const op = Math.pow(1 - u, 1.35) * 0.95;
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      left: `${(tp.x * 100).toFixed(2)}%`,
                      top: `${(tp.y * 100).toFixed(2)}%`,
                      width: 68,
                      height: 68,
                      marginLeft: -34,
                      marginTop: -34,
                      borderRadius: "50%",
                      border: `4px solid ${tp.accent ? "#ff4d5a" : "#ffffff"}`,
                      background: tp.accent ? "rgba(229,9,20,0.24)" : "rgba(255,255,255,0.18)",
                      boxShadow: "0 0 18px rgba(229,9,20,0.55)",
                      transform: `scale(${rScale.toFixed(3)})`,
                      opacity: op,
                      pointerEvents: "none",
                    }}
                  />
                );
              })}
            </div>

            {/* Subtle top phone punch-hole camera dot */}
            <div
              style={{
                position: "absolute",
                top: 14,
                left: "50%",
                width: 18,
                height: 18,
                marginLeft: -9,
                borderRadius: "50%",
                background: "#050609",
                border: "1.5px solid rgba(255,255,255,0.12)",
                pointerEvents: "none",
              }}
            />

            {/* Smooth dark transition dip on trimmed cuts */}
            {cutFlash > 0 && (
              <AbsoluteFill style={{ background: "#0b0c12", opacity: cutFlash, pointerEvents: "none" }} />
            )}
          </div>
        </div>
      )}

      {/* Top Step Callout Header (never covers phone screen!) */}
      <StepHeader t={t} />

      {/* Bottom Glowing Progress Bar */}
      {t >= 2.0 && t <= 37.3 && (
        <div
          style={{
            position: "absolute",
            left: 192,
            right: 192,
            bottom: 84,
            height: 8,
            borderRadius: 999,
            background: "rgba(255,255,255,0.13)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${(progress * 100).toFixed(2)}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #e50914, #ff5f6d)",
              boxShadow: "0 0 16px rgba(229,9,20,0.75)",
            }}
          />
        </div>
      )}

      {/* Intro Card (0.0s - 2.0s) */}
      <Sequence from={0} durationInFrames={60}>
        <IntroCard />
      </Sequence>

      {/* Outro Card (37.3s - 39.5s) */}
      <Sequence from={Math.round(37.3 * FPS)} durationInFrames={TOTAL_FRAMES - Math.round(37.3 * FPS)}>
        <OutroCard />
      </Sequence>

      {/* Frame-synced Real Mobile SFX + Subtle Room Bed */}
      {!props.muteAudio && <Audio src={staticFile("android-edit/audio/android_edit_sfx.mp3")} />}
    </AbsoluteFill>
  );
};
