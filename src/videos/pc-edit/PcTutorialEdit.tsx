// Screen Studio-style Remotion edit of pc.mp4 (1920x1080, 30fps, 63.5s / 1905 frames).
// Features: animated ambient crimson-slate backdrop, rounded 3D-bezel browser frame, smooth spring-like auto-zoom & pan,
// clean step callout badges, subtle bottom timeline progress bar, polished intro/outro cards, and synced real SFX audio.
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
import { CLIPS, CURSOR_CLICKS, CUT_TIMES, FPS, STEP_BADGES, TOTAL_FRAMES, TOTAL_SEC, zoomAtFrame } from "./timeline";

export const PC_EDIT_FRAMES = TOTAL_FRAMES;

const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const exit = interpolate(frame, [44, 59], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(enter, [0, 1], [48, 0]);
  const scale = interpolate(enter, [0, 1], [0.92, 1]) * interpolate(exit, [0, 1], [1.05, 1]);

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: exit,
        background: "radial-gradient(circle at 50% 45%, rgba(229,9,20,0.22) 0%, rgba(12,12,18,0.96) 65%)",
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px) scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          textAlign: "center",
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            background: "rgba(229, 9, 20, 0.18)",
            border: "1.5px solid rgba(229, 9, 20, 0.55)",
            color: "#ff6b72",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          Panduan PC • Cepat &amp; Praktis
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 900,
            color: "#ffffff",
            letterSpacing: -1.5,
            lineHeight: 1.08,
            textShadow: "0 12px 40px rgba(0,0,0,0.65)",
          }}
        >
          Cara Login &amp; Ganti Akun
          <br />
          <span style={{ color: "#e50914" }}>Netflix di PC</span>
        </div>
        <div style={{ fontSize: 28, color: "rgba(255,255,255,0.72)", fontWeight: 500, marginTop: 6 }}>
          6 Langkah Simpel Pakai NF Login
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
        background: "radial-gradient(circle at 50% 45%, rgba(229,9,20,0.24) 0%, rgba(10,10,16,0.98) 68%)",
        opacity: enter,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 92,
            height: 92,
            borderRadius: 46,
            background: "linear-gradient(135deg, #22c55e, #15803d)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 48,
            color: "#ffffff",
            fontWeight: 900,
            boxShadow: "0 14px 40px rgba(34,197,94,0.4)",
          }}
        >
          ✓
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, color: "#ffffff", letterSpacing: -1 }}>
          Selesai &amp; Siap Nonton!
        </div>
        <div style={{ fontSize: 28, color: "rgba(255,255,255,0.72)", fontWeight: 500 }}>
          Ganti akun kapan saja cukup lewat tombol <span style={{ color: "#ff6b72", fontWeight: 700 }}>Ganti Link</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StepCallout: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const badge = STEP_BADGES.find((b) => t >= b.start && t < b.end);
  if (!badge) return null;

  const localFrame = Math.round((t - badge.start) * fps);
  const remainSec = badge.end - t;
  const pop = spring({ frame: localFrame, fps, config: { damping: 17, stiffness: 190 } });
  const fadeOut = interpolate(remainSec, [0, 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tx = interpolate(pop, [0, 1], [-36, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 38,
        left: 44,
        transform: `translateX(${tx}px) scale(${0.94 + 0.06 * pop})`,
        opacity: pop * fadeOut,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 24px 14px 16px",
        borderRadius: 18,
        background: "rgba(14, 15, 22, 0.93)",
        border: "1.5px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 16px 38px rgba(0, 0, 0, 0.55)",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          minWidth: 50,
          height: 50,
          borderRadius: 13,
          background: "linear-gradient(135deg, #e50914, #b20710)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          fontWeight: 900,
          boxShadow: "0 6px 18px rgba(229,9,20,0.45)",
        }}
      >
        {badge.num}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#ffffff", letterSpacing: -0.3 }}>{badge.title}</div>
        <div style={{ fontSize: 16, fontWeight: 500, color: "rgba(255,255,255,0.72)" }}>{badge.sub}</div>
      </div>
    </div>
  );
};

export const PcTutorialEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const props = (getInputProps() as { muteAudio?: boolean }) ?? {};

  const { scale, fx, fy } = zoomAtFrame(frame);
  const progress = Math.min(1, Math.max(0, t / TOTAL_SEC));

  // Subtle cross-fade dip on trim cuts so transitions between trimmed segments feel buttery smooth
  let cutFlash = 0;
  for (const ct of CUT_TIMES) {
    const d = Math.abs(t - ct);
    if (d < 0.14) cutFlash = Math.max(cutFlash, (1 - d / 0.14) * 0.28);
  }

  // Soft animated studio background glow drift
  const gx = 50 + Math.sin(t * 0.28) * 14;
  const gy = 48 + Math.cos(t * 0.22) * 10;

  // Compute clamped translation in % so zoomed window stays beautifully framed inside the rounded studio stage
  const txPct = (0.5 - fx) * 100;
  const tyPct = (0.5 - fy) * 100;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${gx}% ${gy}%, #27121b 0%, #11131c 48%, #090a10 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Subtle decorative grid sheen behind the framed screen */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          opacity: 0.45,
        }}
      />

      {/* Framed Screen Studio Stage (rounded bezel + soft drop shadow + dynamic zoom) */}
      {t >= 1.8 && t <= 61.4 && (
        <AbsoluteFill
          style={{
            padding: "44px 64px 58px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 24,
              overflow: "hidden",
              background: "#0d0e13",
              border: "1.5px solid rgba(255,255,255,0.16)",
              boxShadow: "0 34px 90px rgba(0,0,0,0.78), 0 0 0 1px rgba(229,9,20,0.14)",
            }}
          >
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
                      src={staticFile("pc-edit/pc_fast.mp4")}
                      startFrom={startFrom}
                      muted
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </Sequence>
                );
              })}

              {/* Animated Click Ripple Ring right on every real tracked mouse tick! */}
              {CURSOR_CLICKS.map((c, idx) => {
                const age = frame - c.f;
                if (age < 0 || age > 15) return null;
                const u = age / 15;
                const ringScale = 0.35 + u * 1.35;
                const op = Math.pow(1 - u, 1.4) * 0.92;
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      left: `${(c.x * 100).toFixed(3)}%`,
                      top: `${(c.y * 100).toFixed(3)}%`,
                      width: 48,
                      height: 48,
                      marginLeft: -24,
                      marginTop: -24,
                      borderRadius: "50%",
                      border: `3px solid ${c.kind === "action" ? "#ff4d5a" : "#ffffff"}`,
                      background: c.kind === "action" ? "rgba(229,9,20,0.22)" : "rgba(255,255,255,0.16)",
                      boxShadow: "0 0 14px rgba(229,9,20,0.55)",
                      transform: `scale(${ringScale.toFixed(3)})`,
                      opacity: op,
                      pointerEvents: "none",
                    }}
                  />
                );
              })}
            </div>

            {/* Subtle smooth dark blend on trim cuts */}
            {cutFlash > 0 && (
              <AbsoluteFill style={{ background: "#0b0c12", opacity: cutFlash, pointerEvents: "none" }} />
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* Floating frosted step callout badge */}
      <StepCallout t={t} />

      {/* Sleek bottom progress bar */}
      {t >= 2.0 && t <= 61.2 && (
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: 24,
            height: 6,
            borderRadius: 999,
            background: "rgba(255,255,255,0.12)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${(progress * 100).toFixed(2)}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #e50914, #ff5f6d)",
              boxShadow: "0 0 14px rgba(229,9,20,0.7)",
            }}
          />
        </div>
      )}

      {/* Intro Card (0.0s - 2.0s) */}
      <Sequence from={0} durationInFrames={60}>
        <IntroCard />
      </Sequence>

      {/* Outro Card (61.1s - 63.5s) */}
      <Sequence from={Math.round(61.1 * FPS)} durationInFrames={TOTAL_FRAMES - Math.round(61.1 * FPS)}>
        <OutroCard />
      </Sequence>

      {/* Frame-synced Real SFX + Ambience Bed Audio */}
      {!props.muteAudio && <Audio src={staticFile("pc-edit/audio/pc_edit_sfx.mp3")} />}
    </AbsoluteFill>
  );
};
