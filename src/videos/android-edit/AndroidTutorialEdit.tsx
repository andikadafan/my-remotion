// Upgraded Flagship 3D Vertical 9:16 Remotion Tutorial Edit (1080x1920, 30fps, 39.5s / 1185 frames).
// Features: kinetic hook intro, 3D perspective titanium smartphone mockup with focal tilt & tap physics,
// phase-reactive studio aurora & floating particles, airtight privacy censors (search history, email, URL),
// animated UI highlight boxes + floating action callout pills, multi-ring tap ripples,
// segmented 6-step progress bar, live success toast, celebratory outro, and upgraded SFX + BGM mix.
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
import {
  ActionCallout,
  CALLOUTS,
  CENSORS,
  CLIPS,
  CUT_TIMES,
  FPS,
  STEP_BADGES,
  TAPS,
  TOTAL_FRAMES,
  TOTAL_SEC,
  srcTimeAt,
  zoomAt,
} from "./timeline";

export const ANDROID_EDIT_FRAMES = TOTAL_FRAMES;

const FONT_CSS = `
@font-face {
  font-family: 'AntonDisplay';
  src: url('${staticFile("fonts/Anton.ttf")}') format('truetype');
  font-weight: 400;
  font-style: normal;
}
@font-face {
  font-family: 'NunitoUI';
  src: url('${staticFile("fonts/Nunito.ttf")}') format('truetype');
  font-weight: 400 900;
  font-style: normal;
}
`;

// Deterministic floating bokeh/dust particles for studio atmosphere
const PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const seed = (i + 1) * 137.508;
  return {
    id: i,
    x: (Math.sin(seed) * 0.5 + 0.5) * 100,
    y: (Math.cos(seed * 1.3) * 0.5 + 0.5) * 100,
    size: 4 + (i % 5) * 2.5,
    speedY: 1.6 + (i % 4) * 0.8,
    driftX: 1.5 + (i % 3) * 1.2,
    phase: seed,
    alpha: 0.12 + (i % 4) * 0.06,
  };
});

// Deterministic celebration confetti dots for Outro
const SPARKLES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 160 + (i % 5) * 58;
  const colors = ["#22c55e", "#4ade80", "#facc15", "#ffffff", "#ff4d5a"];
  return {
    id: i,
    angle,
    dist,
    size: 8 + (i % 4) * 4,
    color: colors[i % colors.length],
    delay: (i % 6) * 1.5,
  };
});

const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeIn = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const title1In = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 15, stiffness: 165 } });
  const title2In = spring({ frame: Math.max(0, frame - 9), fps, config: { damping: 14, stiffness: 160 } });
  const title3In = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 160 } });
  const chipsIn = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 16, stiffness: 150 } });

  const exit = interpolate(frame, [46, 62], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitScale = interpolate(exit, [0, 1], [1.08, 1]);
  const sheenX = interpolate(frame, [10, 44], [-120, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
        opacity: exit,
        transform: `scale(${exitScale})`,
        background:
          "radial-gradient(ellipse at 50% 44%, rgba(229,9,20,0.34) 0%, rgba(18,12,24,0.96) 54%, rgba(7,8,14,0.99) 100%)",
        overflow: "hidden",
      }}
    >
      {/* Dramatic Netflix-style vertical light streaks */}
      {[18, 34, 66, 82].map((leftPct, idx) => {
        const streakOp = interpolate(frame, [0, 18, 52], [0, 0.22, 0.08], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${leftPct}%`,
              top: "-10%",
              width: idx % 2 === 0 ? 4 : 2,
              height: "120%",
              background:
                "linear-gradient(180deg, transparent 0%, rgba(229,9,20,0.85) 45%, rgba(255,110,120,0.55) 55%, transparent 100%)",
              opacity: streakOp,
            }}
          />
        );
      })}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          textAlign: "center",
          fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
          zIndex: 2,
        }}
      >
        {/* Top hook pill */}
        <div
          style={{
            transform: `translateY(${interpolate(badgeIn, [0, 1], [36, 0])}px) scale(${0.85 + 0.15 * badgeIn})`,
            opacity: badgeIn,
            padding: "13px 30px",
            borderRadius: 999,
            background: "linear-gradient(135deg, rgba(229,9,20,0.28), rgba(255,77,90,0.14))",
            border: "1.5px solid rgba(255, 90, 100, 0.65)",
            boxShadow: "0 0 36px rgba(229,9,20,0.35)",
            color: "#ff858d",
            fontSize: 25,
            fontWeight: 900,
            letterSpacing: 3.2,
            textTransform: "uppercase",
          }}
        >
          ⚡ Tutorial Android • Super Cepat
        </div>

        {/* Stacked Kinetic Display Headline */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 0.98 }}>
          <div
            style={{
              fontFamily: "'AntonDisplay', 'Inter', sans-serif",
              fontSize: 94,
              color: "#ffffff",
              letterSpacing: 2,
              textTransform: "uppercase",
              transform: `translateY(${interpolate(title1In, [0, 1], [54, 0])}px)`,
              opacity: title1In,
              textShadow: "0 12px 36px rgba(0,0,0,0.7)",
            }}
          >
            CARA LOGIN
          </div>

          <div
            style={{
              position: "relative",
              fontFamily: "'AntonDisplay', 'Inter', sans-serif",
              fontSize: 152,
              color: "#e50914",
              letterSpacing: 4,
              textTransform: "uppercase",
              transform: `translateY(${interpolate(title2In, [0, 1], [62, 0])}px) scale(${0.86 + 0.14 * title2In})`,
              opacity: title2In,
              textShadow: "0 0 55px rgba(229,9,20,0.72), 0 18px 42px rgba(0,0,0,0.8)",
              overflow: "hidden",
              padding: "4px 16px",
            }}
          >
            NETFLIX
            {/* Light sweep across NETFLIX word */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: `${sheenX}%`,
                width: "32%",
                height: "100%",
                background: "linear-gradient(110deg, transparent 0%, rgba(255,255,255,0.42) 50%, transparent 100%)",
                transform: "skewX(-20deg)",
                pointerEvents: "none",
              }}
            />
          </div>

          <div
            style={{
              fontFamily: "'AntonDisplay', 'Inter', sans-serif",
              fontSize: 82,
              color: "#f1f5f9",
              letterSpacing: 2.5,
              textTransform: "uppercase",
              transform: `translateY(${interpolate(title3In, [0, 1], [48, 0])}px)`,
              opacity: title3In,
              textShadow: "0 10px 30px rgba(0,0,0,0.7)",
            }}
          >
            DI HP ANDROID
          </div>
        </div>

        {/* Glowing divider bar */}
        <div
          style={{
            width: interpolate(title3In, [0, 1], [0, 260]),
            height: 5,
            borderRadius: 999,
            background: "linear-gradient(90deg, transparent, #e50914, #ff6b72, transparent)",
            boxShadow: "0 0 22px rgba(229,9,20,0.85)",
          }}
        />

        {/* Feature Chips */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 14,
            marginTop: 8,
            transform: `translateY(${interpolate(chipsIn, [0, 1], [34, 0])}px)`,
            opacity: chipsIn,
          }}
        >
          {["✓ Pakai Chrome", "✓ Tanpa Email & Sandi", "✓ 6 Langkah Praktis"].map((txt, i) => (
            <div
              key={i}
              style={{
                padding: "12px 22px",
                borderRadius: 16,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "rgba(255,255,255,0.92)",
                fontSize: 25,
                fontWeight: 700,
                boxShadow: "0 10px 26px rgba(0,0,0,0.35)",
              }}
            >
              {txt}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const textIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 145 } });
  const ctaIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 140 } });

  const checkDraw = interpolate(frame, [6, 24], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.18) * 0.045;

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
        background:
          "radial-gradient(circle at 50% 44%, rgba(34,197,94,0.28) 0%, rgba(10,16,20,0.97) 58%, rgba(7,9,14,0.99) 100%)",
        opacity: enter,
        overflow: "hidden",
      }}
    >
      {/* Celebration Radial Sparkles */}
      {SPARKLES.map((sp) => {
        const spProg = spring({
          frame: Math.max(0, frame - sp.delay),
          fps,
          config: { damping: 16, stiffness: 90 },
        });
        const r = sp.dist * spProg;
        const x = Math.cos(sp.angle) * r;
        const y = Math.sin(sp.angle) * r - 110;
        const op = interpolate(frame - sp.delay, [0, 8, 52, 66], [0, 0.9, 0.7, 0.2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={sp.id}
            style={{
              position: "absolute",
              left: "50%",
              top: "44%",
              width: sp.size,
              height: sp.size,
              borderRadius: sp.id % 2 === 0 ? "50%" : 3,
              background: sp.color,
              boxShadow: `0 0 14px ${sp.color}`,
              transform: `translate(${x}px, ${y}px) rotate(${frame * 4 + sp.id * 25}deg)`,
              opacity: op,
            }}
          />
        );
      })}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
          textAlign: "center",
          zIndex: 2,
        }}
      >
        {/* Animated Emerald Checkmark Badge */}
        <div
          style={{
            position: "relative",
            width: 144,
            height: 144,
            borderRadius: 72,
            background: "linear-gradient(135deg, #22c55e, #15803d)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${interpolate(enter, [0, 1], [0.5, 1]) * pulse})`,
            boxShadow: "0 0 65px rgba(34,197,94,0.6), 0 18px 46px rgba(0,0,0,0.65)",
            border: "3px solid rgba(187,247,208,0.55)",
          }}
        >
          <svg width="78" height="78" viewBox="0 0 64 64" fill="none">
            <path
              d="M14 33 L27 46 L50 20"
              stroke="#ffffff"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="100"
              strokeDashoffset={checkDraw}
            />
          </svg>
        </div>

        <div
          style={{
            fontFamily: "'AntonDisplay', 'Inter', sans-serif",
            fontSize: 88,
            color: "#ffffff",
            letterSpacing: 2,
            lineHeight: 1.04,
            textTransform: "uppercase",
            transform: `translateY(${interpolate(textIn, [0, 1], [40, 0])}px)`,
            opacity: textIn,
            textShadow: "0 12px 36px rgba(0,0,0,0.7)",
          }}
        >
          BERHASIL LOGIN
          <br />
          <span style={{ color: "#4ade80" }}>DI ANDROID!</span>
        </div>

        <div
          style={{
            fontSize: 32,
            color: "rgba(255,255,255,0.82)",
            fontWeight: 700,
            transform: `translateY(${interpolate(textIn, [0, 1], [30, 0])}px)`,
            opacity: textIn,
          }}
        >
          Tinggal pilih profilmu &amp; selamat menonton 🍿
        </div>

        <div
          style={{
            marginTop: 14,
            padding: "16px 36px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.08)",
            border: "1.5px solid rgba(74,222,128,0.45)",
            color: "#bbf7d0",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 0.6,
            transform: `translateY(${interpolate(ctaIn, [0, 1], [28, 0])}px) scale(${0.92 + 0.08 * ctaIn})`,
            opacity: ctaIn,
            boxShadow: "0 12px 34px rgba(0,0,0,0.45)",
          }}
        >
          Simpan Video Ini Biar Nggak Lupa ★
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
  const pop = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 200 } });
  const fadeOut = interpolate(remainSec, [0, 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ty = interpolate(pop, [0, 1], [-28, 0]);
  const isSuccess = badge.idx === 5 && t >= 33.2;

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: 56,
        right: 56,
        transform: `translateY(${ty}px) scale(${0.94 + 0.06 * pop})`,
        opacity: pop * fadeOut,
        display: "flex",
        alignItems: "center",
        gap: 20,
        padding: "18px 26px 18px 20px",
        borderRadius: 26,
        background: "linear-gradient(135deg, rgba(20, 22, 34, 0.94), rgba(12, 13, 22, 0.96))",
        border: `1.5px solid ${isSuccess ? "rgba(74,222,128,0.48)" : "rgba(255, 255, 255, 0.16)"}`,
        boxShadow: isSuccess
          ? "0 20px 48px rgba(0,0,0,0.62), 0 0 32px rgba(34,197,94,0.22)"
          : "0 20px 48px rgba(0,0,0,0.62), 0 0 28px rgba(229,9,20,0.16)",
        fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
        overflow: "hidden",
        zIndex: 10,
      }}
    >
      {/* Glowing Step Number Tile */}
      <div
        style={{
          minWidth: 68,
          height: 68,
          borderRadius: 20,
          background: isSuccess
            ? "linear-gradient(135deg, #22c55e, #15803d)"
            : "linear-gradient(135deg, #ff2a36, #b20710)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 30,
          fontWeight: 900,
          boxShadow: isSuccess ? "0 8px 24px rgba(34,197,94,0.5)" : "0 8px 24px rgba(229,9,20,0.52)",
        }}
      >
        {isSuccess ? "✓" : badge.num}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
        <div style={{ fontSize: 33, fontWeight: 900, color: "#ffffff", letterSpacing: -0.4, lineHeight: 1.15 }}>
          {badge.title}
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, color: "rgba(255,255,255,0.74)", lineHeight: 1.2 }}>
          {badge.sub}
        </div>
      </div>

      {/* Subtle bottom accent strip */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 3,
          background: isSuccess
            ? "linear-gradient(90deg, #22c55e, #86efac, transparent)"
            : "linear-gradient(90deg, #e50914, #ff6b72, transparent)",
        }}
      />
    </div>
  );
};

const ActionCalloutOverlay: React.FC<{ callout: ActionCallout; t: number; fps: number }> = ({
  callout,
  t,
  fps,
}) => {
  const localFrame = Math.round((t - callout.start) * fps);
  const remain = callout.end - t;
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 210 } });
  const fadeOut = interpolate(remain, [0, 0.18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = pop * fadeOut;
  const accent = callout.accent ?? "#ff4d5a";
  const pulse = 1 + Math.sin(localFrame * 0.28) * 0.025;
  const bob = Math.sin(localFrame * 0.25) * 4;

  // Keep pill centered on box, clamped safely inside screen width
  const cxPct = Math.max(24, Math.min(76, (callout.x + callout.w / 2) * 100));
  const pillTopPct =
    callout.pillPos === "above"
      ? Math.max(2, callout.y * 100 - 4.4)
      : Math.min(93, (callout.y + callout.h) * 100 + 1.4);

  return (
    <>
      {/* Glowing Highlight Border around exact target UI element */}
      <div
        style={{
          position: "absolute",
          left: `${callout.x * 100}%`,
          top: `${callout.y * 100}%`,
          width: `${callout.w * 100}%`,
          height: `${callout.h * 100}%`,
          borderRadius: callout.radius,
          border: `3.5px solid ${accent}`,
          background: `${accent}18`,
          boxShadow: `0 0 24px ${accent}99, inset 0 0 14px ${accent}33`,
          transform: `scale(${(0.95 + 0.05 * pop) * pulse})`,
          opacity: op,
          pointerEvents: "none",
        }}
      />

      {/* Floating Action Callout Pill */}
      <div
        style={{
          position: "absolute",
          left: `${cxPct}%`,
          top: `${pillTopPct}%`,
          transform: `translate(-50%, ${bob}px) scale(${0.84 + 0.16 * pop})`,
          opacity: op,
          padding: "7px 18px",
          borderRadius: 999,
          background: "rgba(11, 13, 21, 0.94)",
          border: `2px solid ${accent}`,
          boxShadow: `0 8px 24px rgba(0,0,0,0.75), 0 0 18px ${accent}66`,
          color: "#ffffff",
          fontSize: 19,
          fontWeight: 900,
          letterSpacing: 0.2,
          whiteSpace: "nowrap",
          fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
          display: "flex",
          alignItems: "center",
          gap: 6,
          pointerEvents: "none",
        }}
      >
        {callout.pillPos === "below" && <span style={{ color: accent, fontSize: 15 }}>▲</span>}
        <span>{callout.label}</span>
        {callout.pillPos === "above" && <span style={{ color: accent, fontSize: 15 }}>▼</span>}
      </div>
    </>
  );
};

const SegmentedProgress: React.FC<{ t: number }> = ({ t }) => {
  const activeBadge = STEP_BADGES.find((b) => t >= b.start && t < b.end);
  const currentIdx = activeBadge
    ? activeBadge.idx
    : STEP_BADGES.reduce((acc, b) => (t >= b.start ? b.idx : acc), 0);

  const fmtTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    return `00:${String(s).padStart(2, "0")}`;
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        bottom: 52,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
        zIndex: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 1.4,
          color: "rgba(255,255,255,0.68)",
          textTransform: "uppercase",
        }}
      >
        <span>
          Langkah <span style={{ color: "#ffffff" }}>0{currentIdx + 1}</span> / 06
        </span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>
          {fmtTime(t)} / {fmtTime(TOTAL_SEC)}
        </span>
      </div>

      <div style={{ display: "flex", gap: 10, height: 9 }}>
        {STEP_BADGES.map((b) => {
          const fill =
            t >= b.end
              ? 1
              : t <= b.start
                ? 0
                : Math.min(1, Math.max(0, (t - b.start) / Math.max(0.01, b.end - b.start)));
          const isGreen = b.idx === 5 && t >= 33.2;
          return (
            <div
              key={b.num}
              style={{
                flex: 1,
                height: "100%",
                borderRadius: 999,
                background: "rgba(255,255,255,0.14)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(fill * 100).toFixed(2)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: isGreen
                    ? "linear-gradient(90deg, #22c55e, #4ade80)"
                    : "linear-gradient(90deg, #e50914, #ff5f6d)",
                  boxShadow:
                    fill > 0
                      ? isGreen
                        ? "0 0 14px rgba(34,197,94,0.8)"
                        : "0 0 14px rgba(229,9,20,0.8)"
                      : "none",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AndroidTutorialEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const props = (getInputProps() as { muteAudio?: boolean }) ?? {};

  const { scale, fx, fy } = zoomAt(t);
  const srcT = srcTimeAt(t);

  // Snappy transition sweep across clip cuts
  let cutSweep = 0;
  for (const ct of CUT_TIMES) {
    const d = Math.abs(t - ct);
    if (d < 0.16) cutSweep = Math.max(cutSweep, 1 - d / 0.16);
  }

  // Tactile phone micro-bounce when a tap hits
  let tapBounce = 0;
  for (const tp of TAPS) {
    const dt = t - tp.t;
    if (dt >= 0 && dt < 0.22) {
      tapBounce = Math.max(tapBounce, Math.sin((dt / 0.22) * Math.PI));
    }
  }

  // Phone 3D entrance & exit choreography
  const phoneEnter = spring({
    frame: Math.max(0, frame - Math.round(1.8 * FPS)),
    fps,
    config: { damping: 15, stiffness: 135 },
  });
  const phoneExit = interpolate(t, [36.9, 37.5], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const phoneY = interpolate(phoneEnter, [0, 1], [150, 0]) + interpolate(phoneExit, [0, 1], [90, 0]);
  const phoneScale =
    interpolate(phoneEnter, [0, 1], [0.85, 1]) *
    interpolate(phoneExit, [0, 1], [0.92, 1]) *
    (1 - tapBounce * 0.009);

  // Subtle living 3D tilt following focal point + gentle idle float
  const rotY = (fx - 0.5) * 16 + interpolate(phoneEnter, [0, 1], [-12, 0]);
  const rotX = (0.5 - fy) * 9 + interpolate(phoneEnter, [0, 1], [14, 0]);
  const floatY = Math.sin(t * 1.5) * 5;

  // Phase-reactive studio ambient glow colors
  const isChromePhase = t >= 2.0 && t < 8.8;
  const isSuccessPhase = t >= 33.1;
  const auraColor = isSuccessPhase
    ? "rgba(34, 197, 94, 0.30)"
    : isChromePhase
      ? "rgba(56, 189, 248, 0.24)"
      : "rgba(229, 9, 20, 0.30)";

  const gx = 50 + Math.sin(t * 0.42) * 18;
  const gy = 48 + Math.cos(t * 0.3) * 14;
  const txPct = (0.5 - fx) * 100;
  const tyPct = (0.5 - fy) * 100;

  // Specular glass sheen sweeping occasionally across phone bezel
  const bezelSheen = ((t * 28) % 240) - 60;

  // Live success toast on final logged-in reveal
  const toastIn = spring({
    frame: Math.max(0, frame - Math.round(33.35 * FPS)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const toastOut = interpolate(t, [36.7, 37.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${gx}% ${gy}%, ${auraColor} 0%, #10121e 48%, #07080e 100%)`,
        overflow: "hidden",
      }}
    >
      <style>{FONT_CSS}</style>

      {/* Subtle studio dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.48,
        }}
      />

      {/* Floating Ambient Studio Particles */}
      {PARTICLES.map((p) => {
        const py = (p.y - t * p.speedY + 120) % 110 - 5;
        const px = p.x + Math.sin(t * 0.8 + p.phase) * p.driftX;
        const pColor = isSuccessPhase ? "74,222,128" : isChromePhase ? "56,189,248" : "255,77,90";
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${px}%`,
              top: `${py}%`,
              width: p.size * 1.8,
              height: p.size * 1.8,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${pColor},${p.alpha}) 0%, rgba(${pColor},0) 70%)`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Ambient Backlight Halo behind Phone (pure radial-gradient for fast crisp rendering) */}
      {t >= 1.8 && t <= 37.6 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 220,
            width: 960,
            height: 1520,
            marginLeft: -480,
            background: isSuccessPhase
              ? "radial-gradient(ellipse at 50% 50%, rgba(34,197,94,0.30) 0%, rgba(34,197,94,0.10) 44%, transparent 72%)"
              : isChromePhase
                ? "radial-gradient(ellipse at 50% 50%, rgba(56,189,248,0.24) 0%, rgba(56,189,248,0.08) 44%, transparent 72%)"
                : "radial-gradient(ellipse at 50% 50%, rgba(229,9,20,0.30) 0%, rgba(229,9,20,0.10) 44%, transparent 72%)",
            opacity: phoneEnter * phoneExit,
            pointerEvents: "none",
          }}
        />
      )}

      {/* 3D Perspective Flagship Android Smartphone Mockup */}
      {t >= 1.8 && t <= 37.6 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 210,
            width: 688,
            height: 1524,
            marginLeft: -344,
            perspective: 1600,
            opacity: phoneEnter * phoneExit,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 58,
              padding: 13,
              background: "linear-gradient(145deg, #474c61 0%, #1c1e29 38%, #12141c 62%, #393d4f 100%)",
              boxShadow:
                "0 44px 110px rgba(0,0,0,0.86), 0 0 0 1.5px rgba(255,255,255,0.22), inset 0 1px 2px rgba(255,255,255,0.35)",
              transform: `translateY(${(phoneY + floatY).toFixed(2)}px) scale(${phoneScale.toFixed(4)}) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Realistic Side Hardware Buttons (Volume & Power) */}
            <div
              style={{
                position: "absolute",
                right: -5,
                top: 270,
                width: 5,
                height: 120,
                borderRadius: "0 4px 4px 0",
                background: "linear-gradient(180deg, #525870, #232634)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -5,
                top: 430,
                width: 5,
                height: 76,
                borderRadius: "0 4px 4px 0",
                background: "linear-gradient(180deg, #525870, #232634)",
              }}
            />

            {/* Phone Screen Inner Viewport */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: 46,
                overflow: "hidden",
                background: "#0d0e13",
              }}
            >
              {/* Zoomable & Pannable Screen Content (Video + Privacy Censors + Callouts + Ripples in exact lockstep!) */}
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

                {/* AIRTIGHT PRIVACY CENSORS (Chrome Search History + Google Email Banner + Tunnel URL) */}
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
                          borderRadius: m.borderRadius ?? 0,
                          display: "flex",
                          alignItems: m.pillUrl ? "center" : "flex-start",
                          justifyContent: m.pillUrl ? "flex-start" : "center",
                          paddingTop: m.label ? 84 : 0,
                          paddingLeft: m.pillUrl ? 18 : 0,
                          pointerEvents: "none",
                        }}
                      >
                        {m.label && (
                          <div
                            style={{
                              padding: "13px 26px",
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.06)",
                              border: "1px solid rgba(255,255,255,0.14)",
                              color: "rgba(255,255,255,0.52)",
                              fontSize: 19,
                              fontWeight: 700,
                              fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
                            }}
                          >
                            🔒 {m.label}
                          </div>
                        )}
                        {m.pillUrl && (
                          <div
                            style={{
                              color: "rgba(255,255,255,0.88)",
                              fontSize: 19,
                              fontWeight: 600,
                              fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
                              letterSpacing: 0.2,
                            }}
                          >
                            {m.pillUrl}
                          </div>
                        )}
                      </div>
                    );
                  })}

                {/* Interactive Highlight Boxes & Floating Action Callout Pills */}
                {CALLOUTS.map((co) => {
                  if (t < co.start || t > co.end) return null;
                  return <ActionCalloutOverlay key={co.id} callout={co} t={t} fps={fps} />;
                })}

                {/* Multi-Ring Tactile Mobile Tap Ripples */}
                {TAPS.map((tp, idx) => {
                  const age = frame - Math.round(tp.t * FPS);
                  if (age < 0 || age > 18) return null;
                  const u = age / 18;
                  const rScale1 = 0.3 + u * 1.65;
                  const rScale2 = 0.2 + Math.max(0, u - 0.14) * 1.4;
                  const op1 = Math.pow(1 - u, 1.35) * 0.98;
                  const op2 = Math.pow(Math.max(0, 1 - u * 1.1), 1.6) * 0.65;
                  const ringColor = tp.accent ? "#ff4d5a" : "#ffffff";
                  return (
                    <React.Fragment key={idx}>
                      <div
                        style={{
                          position: "absolute",
                          left: `${(tp.x * 100).toFixed(2)}%`,
                          top: `${(tp.y * 100).toFixed(2)}%`,
                          width: 72,
                          height: 72,
                          marginLeft: -36,
                          marginTop: -36,
                          borderRadius: "50%",
                          border: `4px solid ${ringColor}`,
                          background: tp.accent ? "rgba(229,9,20,0.26)" : "rgba(255,255,255,0.2)",
                          boxShadow: `0 0 22px ${ringColor}`,
                          transform: `scale(${rScale1.toFixed(3)})`,
                          opacity: op1,
                          pointerEvents: "none",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: `${(tp.x * 100).toFixed(2)}%`,
                          top: `${(tp.y * 100).toFixed(2)}%`,
                          width: 48,
                          height: 48,
                          marginLeft: -24,
                          marginTop: -24,
                          borderRadius: "50%",
                          border: `2.5px solid #ffffff`,
                          transform: `scale(${rScale2.toFixed(3)})`,
                          opacity: op2,
                          pointerEvents: "none",
                        }}
                      />
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Subtle Top Phone Punch-Hole Camera Dot */}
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
                  border: "1.5px solid rgba(255,255,255,0.14)",
                  pointerEvents: "none",
                }}
              />

              {/* Subtle Specular Glass Edge Sheen */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: `${bezelSheen}%`,
                  width: "26%",
                  height: "100%",
                  background:
                    "linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)",
                  transform: "skewX(-18deg)",
                  pointerEvents: "none",
                }}
              />

              {/* Snappy Cut Transition Light Sweep */}
              {cutSweep > 0 && (
                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(229,9,20,0.22) 0%, rgba(12,13,20,0.55) 55%, rgba(255,255,255,0.14) 100%)",
                    opacity: cutSweep * 0.72,
                    pointerEvents: "none",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Celebratory Success Toast on Final Reveal */}
      {t >= 33.35 && t <= 37.25 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 162,
            transform: `translate(-50%, ${interpolate(toastIn, [0, 1], [34, 0])}px) scale(${0.88 + 0.12 * toastIn})`,
            opacity: toastIn * toastOut,
            padding: "14px 30px",
            borderRadius: 999,
            background: "linear-gradient(135deg, rgba(21,128,61,0.96), rgba(34,197,94,0.96))",
            border: "2px solid rgba(187,247,208,0.7)",
            boxShadow: "0 16px 40px rgba(0,0,0,0.65), 0 0 30px rgba(34,197,94,0.55)",
            color: "#ffffff",
            fontSize: 25,
            fontWeight: 900,
            letterSpacing: 0.6,
            whiteSpace: "nowrap",
            fontFamily: "'NunitoUI', 'Inter', system-ui, sans-serif",
            zIndex: 15,
          }}
        >
          ✓ LOGIN BERHASIL! LANGSUNG PILIH PROFIL 🍿
        </div>
      )}

      {/* Top Glassmorphic Step Callout Header */}
      <StepHeader t={t} />

      {/* Bottom Segmented 6-Step Progress Bar */}
      {t >= 2.0 && t <= 37.3 && <SegmentedProgress t={t} />}

      {/* Kinetic Intro Card (0.0s - 2.1s) */}
      <Sequence from={0} durationInFrames={63}>
        <IntroCard />
      </Sequence>

      {/* Celebratory Outro Card (37.2s - 39.5s) */}
      <Sequence from={Math.round(37.2 * FPS)} durationInFrames={TOTAL_FRAMES - Math.round(37.2 * FPS)}>
        <OutroCard />
      </Sequence>

      {/* Frame-synced Real Mobile SFX + Modern Groove BGM */}
      {!props.muteAudio && <Audio src={staticFile("android-edit/audio/android_edit_sfx.mp3")} />}
    </AbsoluteFill>
  );
};
