import React from "react";
import { Easing, interpolate } from "remotion";
import {
  AlgoOrb,
  B4_COLORS,
  B4Glove,
  B4PosterHeader,
  B4Stickman,
} from "../components/B4Primitives";

interface SceneProps {
  t: number;
  frame: number;
}

/** Top widescreen editorial B4 badge for 16:9 (1920x1080) body scenes */
export const B4TopTag: React.FC<{
  label: string;
  sub?: string;
  accent?: string;
  localFrame: number;
}> = ({ label, sub, accent = B4_COLORS.coral, localFrame }) => {
  const op = interpolate(localFrame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(localFrame, [0, 6], [1.035, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mainSize = label.length > 24 ? 64 : label.length > 18 ? 70 : 76;
  return (
    <g transform={`translate(960, 138) scale(${scale})`} opacity={op}>
      {sub && (
        <text
          x={0}
          y={-82}
          textAnchor="middle"
          fontFamily="B4Nunito, sans-serif"
          fontWeight={800}
          fontSize={30}
          letterSpacing={2}
          fill="#C2CFE0"
        >
          {sub}
        </text>
      )}
      <text
        x={5}
        y={6}
        textAnchor="middle"
        fontFamily="B4Anton, Impact, sans-serif"
        fontSize={mainSize}
        letterSpacing={2}
        fill="#04060A"
      >
        {label}
      </text>
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily="B4Anton, Impact, sans-serif"
        fontSize={mainSize}
        letterSpacing={2}
        fill={accent}
      >
        {label}
      </text>
      <line
        x1={-180}
        y1={24}
        x2={180}
        y2={24}
        stroke={accent}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </g>
  );
};

export const IntroAndCh1: React.FC<SceneProps> = ({ t, frame }) => {
  // SCENE 0.1 (0.00 - 6.35): Widescreen Indonesian morning city (right focal zone) + B4 Landscape Hook (left scrim)
  if (t < 6.35) {
    const lf = frame;
    const zoom = interpolate(t, [1.8, 4.3], [1, 1.38], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const litProgress = interpolate(t, [2.0, 5.6], [0, 42], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const buildings = [
      { x: 760, y: 380, w: 230, h: 700, cols: 3, rows: 7 },
      { x: 1030, y: 240, w: 280, h: 840, cols: 4, rows: 8 },
      { x: 1350, y: 320, w: 250, h: 760, cols: 3, rows: 7 },
      { x: 1640, y: 410, w: 220, h: 670, cols: 3, rows: 6 },
    ];

    let winIdx = 0;

    return (
      <g>
        <defs>
          <linearGradient id="dawnSky16x9" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090F1A" />
            <stop offset="52%" stopColor="#1A2A44" />
            <stop offset="84%" stopColor="#3D3B5E" />
            <stop offset="100%" stopColor="#D97B59" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#dawnSky16x9)" />

        {/* Zooming Widescreen Cityscape (Focal Right Half) */}
        <g
          transform={`translate(1360, 620) scale(${zoom}) translate(-1360, -620)`}
        >
          {/* Distant Jakarta/Monas Silhouette */}
          <path
            d="M 520 760 L 760 760 L 760 580 L 920 580 L 920 720 L 1210 720 L 1228 410 L 1246 410 L 1264 720 L 1540 720 L 1540 550 L 1760 550 L 1760 760 L 1920 760 L 1920 1080 L 520 1080 Z"
            fill="#141F33"
          />
          <ellipse cx={1237} cy={394} rx={12} ry={18} fill="#FFB703" />

          {/* Foreground Apartment & Kos Buildings */}
          {buildings.map((b, bi) => (
            <g key={bi}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill="#182336"
                stroke={B4_COLORS.ink}
                strokeWidth={5}
              />
              <rect x={b.x} y={b.y} width={24} height={b.h} fill="#0F1724" />
              {Array.from({ length: b.rows }).map((_, r) =>
                Array.from({ length: b.cols }).map((__, c) => {
                  const idx = winIdx++;
                  const isLit = idx < litProgress;
                  const wx = b.x + 34 + c * ((b.w - 50) / b.cols);
                  const wy = b.y + 38 + r * 86;
                  const glowCol = idx % 3 === 0 ? B4_COLORS.coral : B4_COLORS.cyanGlow;
                  return (
                    <g key={`${r}-${c}`}>
                      <rect
                        x={wx}
                        y={wy}
                        width={36}
                        height={52}
                        rx={4}
                        fill={isLit ? glowCol : "#0B101A"}
                        stroke={B4_COLORS.ink}
                        strokeWidth={3}
                      />
                      {isLit && (
                        <circle
                          cx={wx + 18}
                          cy={wy + 28}
                          r={8}
                          fill="#FFFFFF"
                          opacity={0.85}
                        />
                      )}
                    </g>
                  );
                })
              )}
            </g>
          ))}
        </g>

        {/* B4 Landscape Left Half-Shadow Scrim + Hook Typography (`b4-hook-v1`) */}
        <B4PosterHeader
          localFrame={lf}
          setupText="KALAU BESOK ALGORITMA"
          payoffLine1="BISA NGOMONG"
          payoffLine2="JUJUR?"
          payoffDelayFrames={10}
        />
      </g>
    );
  }

  // SCENE 0.2 (6.35 - 15.70): Raka reclining face-up in widescreen kos -> Phone close-up, Algo appears
  if (t < 15.7) {
    const lf = Math.round((t - 6.35) * 30);
    const isCloseUp = t >= 9.45;

    if (!isCloseUp) {
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgSlate} />
          {/* Widescreen Kos Room Wall & Window */}
          <rect x={180} y={195} width={1560} height={735} rx={12} fill={B4_COLORS.bgWall} stroke={B4_COLORS.ink} strokeWidth={5} />
          <rect x={1260} y={265} width={340} height={290} fill="#2A4466" stroke={B4_COLORS.ink} strokeWidth={5} />
          <line x1={1430} y1={265} x2={1430} y2={555} stroke={B4_COLORS.ink} strokeWidth={5} />

          {/* Desk on Right */}
          <rect x={1230} y={690} width={410} height={24} rx={6} fill="#3E2C23" stroke={B4_COLORS.ink} strokeWidth={4} />
          <line x1={1265} y1={714} x2={1265} y2={925} stroke={B4_COLORS.ink} strokeWidth={8} />
          <line x1={1605} y1={714} x2={1605} y2={925} stroke={B4_COLORS.ink} strokeWidth={8} />

          {/* Kos Bed / Headboard / Mattress on Left-Center */}
          <rect x={258} y={595} width={34} height={330} rx={10} fill="#25344D" stroke={B4_COLORS.ink} strokeWidth={5} />
          <rect x={260} y={745} width={860} height={180} rx={18} fill="#3B4D6B" stroke={B4_COLORS.ink} strokeWidth={5} />
          <ellipse cx={375} cy={715} rx={88} ry={38} fill="#E2E8F0" stroke={B4_COLORS.ink} strokeWidth={5} />

          {/* Light cone from phone onto Raka's face */}
          <polygon
            points="555,550 375,590 430,690"
            fill={B4_COLORS.cyanGlow}
            opacity={0.25}
          />

          {/* Raka reclining face-up on pillow & mattress holding glowing phone */}
          <g transform="translate(395, 650) rotate(-72)">
            <B4Stickman
              x={0}
              y={0}
              role="raka"
              mood="calm"
              facing="right"
              rimColor={B4_COLORS.cyanGlow}
              leftArm={[38, 48, 114, 42]}
              rightArm={[26, 58, 118, 55]}
              leftLeg={[42, 82, 12, 172]}
              rightLeg={[54, 90, 18, 182]}
            />
          </g>

          {/* Glowing Phone held in Raka's white-gloved hands */}
          <rect
            x={542}
            y={512}
            width={46}
            height={90}
            rx={9}
            transform="rotate(22 565 557)"
            fill={B4_COLORS.cyanGlow}
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
          />

          <B4TopTag label='"CUMA 5 MENIT"' sub="KAMAR KOS · PAGI" localFrame={lf} />
        </g>
      );
    }

    // Widescreen Close-up: Raka amazed on left + Giant Phone Screen with Algo on right-center
    const cf = Math.round((t - 9.45) * 30);
    const algoScale = interpolate(t, [10.2, 11.4], [0, 1], {
      easing: Easing.out(Easing.back(1.4)),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const showName = t >= 14.1;
    const nameScale = interpolate(t, [14.1, 14.5], [1.1, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />

        {/* Raka Amazed on Left Illuminated by Screen */}
        <B4Stickman
          x={470}
          y={520}
          scale={1.55}
          role="raka"
          mood="shocked"
          facing="right"
          rimColor={B4_COLORS.cyanGlow}
          rightArm={[48, 8, 98, -18]}
        />

        {/* Giant Smartphone Frame on Right-Center */}
        <rect
          x={860}
          y={200}
          width={560}
          height={740}
          rx={48}
          fill="#1A2230"
          stroke={B4_COLORS.ink}
          strokeWidth={8}
        />
        <rect
          x={890}
          y={242}
          width={500}
          height={656}
          rx={32}
          fill="#0D1726"
          stroke={B4_COLORS.cyanGlow}
          strokeWidth={4}
        />

        {/* Algo inside phone */}
        <g transform={`translate(1140, 515) scale(${algoScale})`}>
          <AlgoOrb x={0} y={0} radius={115} mood="friendly" lookX={-0.6} />
        </g>

        {showName && (
          <g transform={`translate(1140, 775) scale(${nameScale})`}>
            <rect
              x={-155}
              y={-48}
              width={310}
              height={88}
              rx={18}
              fill={B4_COLORS.coral}
              stroke={B4_COLORS.ink}
              strokeWidth={5}
            />
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fontFamily="B4Anton, Impact, sans-serif"
              fontSize={64}
              letterSpacing={4}
              fill={B4_COLORS.cream}
            >
              ALGO
            </text>
          </g>
        )}

        <B4TopTag label="KENALIN: ALGO" sub="LAYAR HP MENYALA" accent={B4_COLORS.cyanGlow} localFrame={cf} />
      </g>
    );
  }

  // SCENE 0.3 (15.70 - 27.05): 4 Confessions arranged around Algo in Widescreen 16:9
  if (t < 27.05) {
    const lf = Math.round((t - 15.7) * 30);
    const items = [
      { num: "01", title: "SCROLL", cue: 18.7, x: 420, y: 380, color: B4_COLORS.coral },
      { num: "02", title: "DATA", cue: 20.3, x: 1500, y: 380, color: B4_COLORS.cyanGlow },
      { num: "03", title: "HOAX", cue: 22.18, x: 420, y: 745, color: B4_COLORS.amberGlow },
      { num: "04", title: "DEEPFAKE", cue: 24.1, x: 1500, y: 745, color: B4_COLORS.dangerRed },
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />
        <B4TopTag label="4 PENGAKUAN JUJUR" sub="HARI INI ALGO BUKA SUARA" localFrame={lf} />

        {items.map((it, idx) => {
          if (t < it.cue) return null;
          return (
            <line
              key={idx}
              x1={960}
              y1={560}
              x2={it.x}
              y2={it.y}
              stroke={it.color}
              strokeWidth={5}
              strokeDasharray="14 10"
              opacity={0.75}
            />
          );
        })}

        <AlgoOrb
          x={960}
          y={560}
          radius={118}
          mood="friendly"
          lookX={t < 18.7 ? 0 : t < 20.3 ? -1 : t < 22.18 ? 1 : t < 24.1 ? -1 : 1}
          lookY={t < 18.7 ? 0 : t < 22.18 ? -0.6 : 0.6}
        />

        {items.map((it, idx) => {
          if (t < it.cue) return null;
          const sc = interpolate(t - it.cue, [0, 0.25], [0.4, 1], {
            easing: Easing.out(Easing.back(1.6)),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <g key={idx} transform={`translate(${it.x}, ${it.y}) scale(${sc})`}>
              <rect
                x={-230}
                y={-125}
                width={460}
                height={250}
                rx={24}
                fill="#162133"
                stroke={it.color}
                strokeWidth={5}
              />
              {idx === 0 && (
                <g transform="translate(-135, 0)">
                  <rect x={-32} y={-50} width={64} height={100} rx={12} fill="#0B111C" stroke={it.color} strokeWidth={4} />
                  <path d="M 0 24 L 0 -24 M -14 -10 L 0 -24 L 14 -10" fill="none" stroke={B4_COLORS.cream} strokeWidth={5.5} strokeLinecap="round" />
                </g>
              )}
              {idx === 1 && (
                <g transform="translate(-135, 0)">
                  <rect x={-42} y={-48} width={84} height={96} rx={8} fill="#233854" stroke={it.color} strokeWidth={4} />
                  <line x1={-22} y1={-18} x2={22} y2={-18} stroke={B4_COLORS.cream} strokeWidth={5} />
                  <line x1={-22} y1={4} x2={22} y2={4} stroke={B4_COLORS.cream} strokeWidth={5} />
                  <line x1={-22} y1={26} x2={8} y2={26} stroke={it.color} strokeWidth={5} />
                </g>
              )}
              {idx === 2 && (
                <g transform="translate(-135, 0)">
                  <polygon points="-42,-10 24,-42 24,24 -42,-4" fill={it.color} stroke={B4_COLORS.ink} strokeWidth={4} />
                  <rect x={-36} y={0} width={16} height={32} rx={4} fill={B4_COLORS.cream} stroke={B4_COLORS.ink} strokeWidth={3} />
                </g>
              )}
              {idx === 3 && (
                <g transform="translate(-135, 0)">
                  <circle cx={0} cy={0} r={44} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={4} />
                  <path d="M 0 -44 A 44 44 0 0 1 0 44 Z" fill="#1F2C40" />
                  <line x1={0} y1={-48} x2={0} y2={48} stroke={it.color} strokeWidth={4} strokeDasharray="7 5" />
                </g>
              )}
              <text
                x={42}
                y={18}
                textAnchor="middle"
                fontFamily="B4Anton, Impact, sans-serif"
                fontSize={52}
                letterSpacing={2}
                fill={B4_COLORS.cream}
              >
                {`${it.num} · ${it.title}`}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  // SCENE 0.4 (27.05 - 30.25): Close-up Algo mysterious smile, screen darkens
  if (t < 30.25) {
    const push = interpolate(t, [27.05, 30.25], [1, 1.24], {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const darkAlpha = interpolate(t, [27.05, 29.8], [0.1, 0.52], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#05080D" />
        <g transform={`translate(960, 525) scale(${push})`}>
          <AlgoOrb x={0} y={0} radius={180} mood="mysterious" />
        </g>
        <rect x={0} y={0} width={1920} height={1080} fill="#000000" opacity={darkAlpha} />
      </g>
    );
  }

  // SCENE 1.1 (30.25 - 38.65): Raka reclining face-up in kos at 23.00 -> thumb taps notification
  if (t < 38.65) {
    const lf = Math.round((t - 30.25) * 30);
    const isThumbShot = t >= 35.5;

    if (!isThumbShot) {
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#0E1522" />
          <rect x={180} y={195} width={1560} height={735} rx={12} fill="#152033" stroke={B4_COLORS.ink} strokeWidth={5} />

          {/* Wall Clock 23:00 */}
          <g transform="translate(1180, 380)">
            <circle cx={0} cy={0} r={96} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={6} />
            <line x1={0} y1={0} x2={-32} y2={-46} stroke={B4_COLORS.ink} strokeWidth={7} strokeLinecap="round" />
            <line x1={0} y1={0} x2={0} y2={-72} stroke={B4_COLORS.coral} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={0} r={8} fill={B4_COLORS.ink} />
          </g>

          {/* Bed, Headboard & Raka reclining face-up at 23:00 */}
          <rect x={258} y={595} width={34} height={330} rx={10} fill="#1E2B40" stroke={B4_COLORS.ink} strokeWidth={5} />
          <rect x={260} y={745} width={860} height={180} rx={16} fill="#2A3B54" stroke={B4_COLORS.ink} strokeWidth={5} />
          <ellipse cx={375} cy={715} rx={88} ry={38} fill="#CBD5E1" stroke={B4_COLORS.ink} strokeWidth={5} />
          <polygon
            points="555,550 375,590 430,690"
            fill={B4_COLORS.cyanGlow}
            opacity={0.22}
          />
          <g transform="translate(395, 650) rotate(-72)">
            <B4Stickman
              x={0}
              y={0}
              role="raka"
              mood="calm"
              facing="right"
              rimColor={B4_COLORS.cyanGlow}
              leftArm={[38, 48, 114, 42]}
              rightArm={[26, 58, 118, 55]}
              leftLeg={[42, 82, 12, 172]}
              rightLeg={[54, 90, 18, 182]}
            />
          </g>
          <rect
            x={542}
            y={512}
            width={46}
            height={90}
            rx={9}
            transform="rotate(22 565 557)"
            fill={B4_COLORS.cyanGlow}
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
          />
          <B4TopTag label="23.00 MALAM" sub="BAB 1 · DOOMSCROLLING" localFrame={lf} />
        </g>
      );
    }

    const tapT = interpolate(t, [35.7, 36.0, 36.3], [0, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />
        <rect x={670} y={205} width={580} height={730} rx={48} fill="#182232" stroke={B4_COLORS.ink} strokeWidth={8} />
        <rect x={698} y={245} width={524} height={650} rx={32} fill="#0F1826" />
        <g transform={`translate(960, 540) scale(${1 - tapT * 0.08})`}>
          <rect x={-95} y={-95} width={190} height={190} rx={42} fill="#1E2D45" stroke={B4_COLORS.cyanGlow} strokeWidth={6} />
          <polygon points="-24,-40 46,0 -24,40" fill={B4_COLORS.coral} />
          <circle cx={78} cy={-78} r={34} fill={B4_COLORS.dangerRed} stroke={B4_COLORS.ink} strokeWidth={5} />
          <text x={78} y={-64} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={40} fill="#FFFFFF">1</text>
        </g>
        {t >= 35.8 && (
          <circle
            cx={960}
            cy={560}
            r={interpolate(t, [35.8, 36.6], [30, 175], { extrapolateRight: "clamp" })}
            fill="none"
            stroke={B4_COLORS.cyanGlow}
            strokeWidth={5}
            opacity={interpolate(t, [35.8, 36.6], [0.9, 0], { extrapolateRight: "clamp" })}
          />
        )}
        <g transform={`translate(${1065 - tapT * 48}, ${760 - tapT * 95}) rotate(-28)`}>
          <line x1={0} y1={240} x2={0} y2={20} stroke="#435B7D" strokeWidth={30} strokeLinecap="round" opacity={0.6} />
          <line x1={0} y1={240} x2={0} y2={20} stroke={B4_COLORS.ink} strokeWidth={22} strokeLinecap="round" />
          <B4Glove x={0} y={0} angle={180} scale={2.1} pointing />
        </g>
        <B4TopTag label="NIAT: CEK 5 MENIT" sub="23.00 · BUKA NOTIFIKASI" localFrame={lf} />
      </g>
    );
  }

  // SCENE 1.2 (38.65 - 48.65): Time-lapse 23:00 -> 01:00 in Widescreen Kos Room
  if (t < 48.65) {
    const lf = Math.round((t - 38.65) * 30);
    const spinProgress = interpolate(t, [38.7, 40.3], [0, 1], {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const minAngle = spinProgress * 720;
    const hourAngle = -30 + spinProgress * 60;
    const moonX = interpolate(spinProgress, [0, 1], [1265, 1465]);

    const isShocked = t >= 42.1;
    const algoSmirk = t >= 45.0;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0A101B" />
        <rect x={160} y={195} width={1600} height={740} rx={16} fill="#1B2940" stroke={B4_COLORS.ink} strokeWidth={6} />

        {/* Kos Window with shifting Moon */}
        <rect x={1210} y={245} width={340} height={260} fill="#132238" stroke={B4_COLORS.ink} strokeWidth={6} />
        <circle cx={moonX} cy={335} r={38} fill="#FFF3B0" />
        <circle cx={moonX + 14} cy={325} r={32} fill="#132238" />
        <line x1={1380} y1={245} x2={1380} y2={505} stroke={B4_COLORS.ink} strokeWidth={6} />

        {/* Wall Clock spinning to 01:00 */}
        <g transform="translate(880, 365)">
          <circle cx={0} cy={0} r={105} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={6} />
          <line
            x1={0}
            y1={0}
            x2={Math.sin((hourAngle * Math.PI) / 180) * 56}
            y2={-Math.cos((hourAngle * Math.PI) / 180) * 56}
            stroke={B4_COLORS.ink}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={0}
            x2={Math.sin((minAngle * Math.PI) / 180) * 80}
            y2={-Math.cos((minAngle * Math.PI) / 180) * 80}
            stroke={B4_COLORS.dangerRed}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={0} cy={0} r={8} fill={B4_COLORS.ink} />
        </g>

        {/* Bed & Shocked Raka on Left vs Algo on Right */}
        <rect x={240} y={765} width={820} height={150} rx={16} fill="#25364F" stroke={B4_COLORS.ink} strokeWidth={6} />
        <B4Stickman
          x={520}
          y={isShocked ? 485 : 525}
          scale={1.1}
          role="raka"
          mood={isShocked ? "shocked" : "tired"}
          sweat={isShocked}
          rimColor={B4_COLORS.cyanGlow}
          leftArm={isShocked ? [-45, -18, -58, -62] : [-30, 48, -42, 95]}
          rightArm={[48, 22, 95, -5]}
          leftLeg={[35, 42, 95, 52]}
          rightLeg={[42, 58, 108, 68]}
        />

        <rect x={1280} y={640} width={170} height={275} rx={22} fill="#141F30" stroke={B4_COLORS.cyanGlow} strokeWidth={5} />
        <AlgoOrb
          x={1365}
          y={545}
          radius={84}
          mood={algoSmirk ? "mysterious" : "friendly"}
          lookX={-1}
        />

        <B4TopTag
          label={spinProgress < 0.8 ? "23.00 ..." : "23.00 → 01.00 PAGI!"}
          sub={algoSmirk ? '"ITU MEMANG CARA KERJAKU"' : "PERASAAN BARU 5 MENIT?!"}
          accent={spinProgress < 0.8 ? B4_COLORS.cream : B4_COLORS.coral}
          localFrame={lf}
        />
      </g>
    );
  }

  // SCENE 1.3 (48.65 - 61.65): Smartphone held in hand + realistic finger swiping vertical feed (16:9)
  if (t < 61.65) {
    const lf = Math.round((t - 48.65) * 30);

    const cycleDur = 2.1;
    const elapsed = Math.max(0, t - 49.0);
    const swipeIndex = Math.floor(elapsed / cycleDur);
    const phase = (elapsed % cycleDur) / cycleDur;

    const isTouching = phase < 0.42;
    const dragProgress = interpolate(phase, [0, 0.42], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const cardHeight = 640;
    const feedTranslateY = -(swipeIndex + dragProgress) * cardHeight;

    const handY = isTouching
      ? interpolate(phase, [0, 0.42], [790, 495], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(phase, [0.42, 0.72, 1], [495, 650, 790], {
          easing: Easing.inOut(Easing.quad),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

    const handX = isTouching
      ? 1095
      : 1095 + Math.sin(((phase - 0.42) / 0.58) * Math.PI) * 44;
    const handScale = isTouching ? 1.85 : 1.98;

    const feedCards = [
      { title: "VIDEO #1", badge: "TANPA TOMBOL SELESAI", col: B4_COLORS.coral, icon: "✕" },
      { title: "VIDEO #2", badge: "TIAP GESER = VIDEO BARU", col: B4_COLORS.cyanGlow, icon: "▶" },
      { title: "VIDEO #3", badge: "BAKAL LUCU ATAU BIASA?", col: B4_COLORS.amberGlow, icon: "?" },
      { title: "VIDEO #4", badge: "VIDEO BARU LAGI...", col: B4_COLORS.coral, icon: "?" },
      { title: "VIDEO #5", badge: "BAGUS ATAU ZONK?", col: B4_COLORS.cyanGlow, icon: "?" },
      { title: "VIDEO #6", badge: "TAK PERNAH HABIS...", col: B4_COLORS.amberGlow, icon: "∞" },
      { title: "VIDEO #7", badge: "GESER TERUS...", col: B4_COLORS.coral, icon: "?" },
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />

        <B4TopTag
          label={t < 54.0 ? "TANPA HALAMAN TERAKHIR" : "GESER TERUS TANPA HENTI"}
          sub={t < 54.0 ? "NGGAK ADA TOMBOL SELESAI" : "BAGUS ATAU BIASA AJA?"}
          accent={t < 54.0 ? B4_COLORS.coral : B4_COLORS.cyanGlow}
          localFrame={lf}
        />

        {/* Left Hand Grip Fingers Holding Smartphone Side */}
        <g fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={5}>
          <rect x={682} y={490} width={48} height={32} rx={15} />
          <rect x={678} y={538} width={52} height={32} rx={15} />
          <rect x={682} y={586} width={48} height={32} rx={15} />
          <rect x={688} y={634} width={42} height={30} rx={14} />
        </g>

        {/* Centered Smartphone Body */}
        <rect
          x={710}
          y={205}
          width={500}
          height={725}
          rx={44}
          fill="#1A2538"
          stroke={B4_COLORS.ink}
          strokeWidth={7}
        />
        <rect x={900} y={224} width={120} height={11} rx={5.5} fill="#0A0F18" />

        <defs>
          <clipPath id="scene13PhoneScreen16x9">
            <rect x={735} y={248} width={450} height={640} rx={28} />
          </clipPath>
        </defs>

        <rect
          x={735}
          y={248}
          width={450}
          height={640}
          rx={28}
          fill="#0C1422"
          stroke={B4_COLORS.cyanGlow}
          strokeWidth={3.5}
        />

        <g clipPath="url(#scene13PhoneScreen16x9)">
          <g transform={`translate(735, ${248 + feedTranslateY})`}>
            {feedCards.map((card, idx) => {
              const cy = idx * cardHeight;
              return (
                <g key={idx} transform={`translate(0, ${cy})`}>
                  <rect
                    x={12}
                    y={12}
                    width={426}
                    height={cardHeight - 24}
                    rx={22}
                    fill={idx % 2 === 0 ? "#152338" : "#1B2038"}
                    stroke={card.col}
                    strokeWidth={3}
                  />
                  <circle
                    cx={210}
                    cy={245}
                    r={88}
                    fill="#0D1624"
                    stroke={card.col}
                    strokeWidth={5}
                  />
                  <text
                    x={210}
                    y={278}
                    textAnchor="middle"
                    fontFamily="B4Anton, sans-serif"
                    fontSize={92}
                    fill={card.col}
                  >
                    {card.icon}
                  </text>
                  <text
                    x={210}
                    y={405}
                    textAnchor="middle"
                    fontFamily="B4Anton, sans-serif"
                    fontSize={44}
                    letterSpacing={2}
                    fill={B4_COLORS.cream}
                  >
                    {card.title}
                  </text>
                  <rect
                    x={38}
                    y={435}
                    width={344}
                    height={56}
                    rx={14}
                    fill="#0B111C"
                    stroke={card.col}
                    strokeWidth={2.5}
                  />
                  <text
                    x={210}
                    y={472}
                    textAnchor="middle"
                    fontFamily="B4Nunito, sans-serif"
                    fontWeight={800}
                    fontSize={22}
                    fill={card.col}
                  >
                    {card.badge}
                  </text>
                  <g transform="translate(402, 340)" opacity={0.85}>
                    <circle cx={0} cy={0} r={16} fill="#263852" />
                    <circle cx={0} cy={52} r={16} fill="#263852" />
                    <circle cx={0} cy={104} r={16} fill="#263852" />
                  </g>
                  <rect x={38} y={545} width={210} height={14} rx={7} fill="#475569" />
                  <rect x={38} y={572} width={140} height={11} rx={5.5} fill="#334155" />
                </g>
              );
            })}
          </g>

          {/* Touch Drag Trail & Contact Ripple right under Index Fingertip */}
          {isTouching && (
            <g>
              <line
                x1={handX - 32}
                y1={handY - 66}
                x2={handX - 32}
                y2={Math.min(860, handY + 70)}
                stroke={B4_COLORS.cyanGlow}
                strokeWidth={9}
                strokeLinecap="round"
                opacity={0.45}
              />
              <circle
                cx={handX - 32}
                cy={handY - 66}
                r={24}
                fill={B4_COLORS.cyanGlow}
                opacity={0.38}
              />
            </g>
          )}
        </g>

        {/* Right Hand + Forearm Physically Scrolling the Smartphone Screen */}
        <g transform={`translate(${handX}, ${handY}) rotate(-26)`}>
          <line
            x1={0}
            y1={310}
            x2={0}
            y2={20}
            stroke="#435B7D"
            strokeWidth={30}
            strokeLinecap="round"
            opacity={0.65}
          />
          <line
            x1={0}
            y1={310}
            x2={0}
            y2={20}
            stroke={B4_COLORS.ink}
            strokeWidth={22}
            strokeLinecap="round"
          />
          <B4Glove x={0} y={0} angle={180} scale={handScale} pointing />
        </g>
      </g>
    );
  }

  // SCENE 1.4 (61.65 - 71.15): Widescreen Slot Machine Analogy
  if (t < 71.15) {
    const lf = Math.round((t - 61.65) * 30);
    const leverPull =
      t >= 64.5 && t < 65.4
        ? Math.sin(((t - 64.5) / 0.9) * Math.PI)
        : t >= 68.2 && t < 69.1
          ? Math.sin(((t - 68.2) / 0.9) * Math.PI)
          : 0;

    const state =
      t < 66.5 ? "SPIN" : t < 68.3 ? "HAHA" : t < 69.3 ? "SPIN" : "BIASA";

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0B111C" />
        <B4TopTag label="ANALOGI: MESIN SLOT" sub="KETIDAKPASTIAN = KETAGIHAN" accent={B4_COLORS.amberGlow} localFrame={lf} />

        {/* Raka watching on left */}
        <B4Stickman x={430} y={550} scale={1.35} role="raka" mood={state === "HAHA" ? "trusting" : "tired"} facing="right" />

        {/* Casino Slot Machine in Center-Right */}
        <g transform="translate(1060, 575) scale(0.84)">
          <rect
            x={-310}
            y={-390}
            width={620}
            height={780}
            rx={48}
            fill="#2B1E38"
            stroke={B4_COLORS.ink}
            strokeWidth={8}
          />
          <rect
            x={-260}
            y={-325}
            width={520}
            height={105}
            rx={20}
            fill={state === "HAHA" ? B4_COLORS.amberGlow : "#1A1224"}
            stroke={B4_COLORS.ink}
            strokeWidth={5}
          />
          <text
            x={0}
            y={-253}
            textAnchor="middle"
            fontFamily="B4Anton, sans-serif"
            fontSize={56}
            fill={state === "HAHA" ? B4_COLORS.ink : B4_COLORS.coral}
          >
            {state === "HAHA" ? "JACKPOT TAWA!" : state === "BIASA" ? "ZONK · BIASA AJA" : "PUTAR FEED..."}
          </text>

          <rect x={-260} y={-180} width={520} height={350} rx={24} fill="#0D1522" stroke={B4_COLORS.cyanGlow} strokeWidth={5} />
          {[-165, 0, 165].map((rx, idx) => {
            const jitter = state === "SPIN" ? Math.sin(frame * 0.9 + idx * 2) * 32 : 0;
            return (
              <g key={idx} transform={`translate(${rx}, ${-5 + jitter})`}>
                <rect x={-68} y={-120} width={136} height={240} rx={14} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={4} />
                <text
                  x={0}
                  y={20}
                  textAnchor="middle"
                  fontFamily="B4Anton, sans-serif"
                  fontSize={state === "BIASA" ? 42 : 52}
                  fill={state === "HAHA" ? B4_COLORS.coral : B4_COLORS.ink}
                >
                  {state === "HAHA" ? "HAHA" : state === "BIASA" ? "MEH" : "???"}
                </text>
              </g>
            );
          })}

          <rect x={310} y={-60} width={44} height={110} rx={10} fill="#475569" stroke={B4_COLORS.ink} strokeWidth={5} />
          <line
            x1={352}
            y1={0}
            x2={395}
            y2={-210 + leverPull * 360}
            stroke="#CBD5E1"
            strokeWidth={14}
            strokeLinecap="round"
          />
          <circle
            cx={395}
            cy={-210 + leverPull * 360}
            r={34}
            fill={B4_COLORS.dangerRed}
            stroke={B4_COLORS.ink}
            strokeWidth={5}
          />
          <B4Glove x={402} y={-185 + leverPull * 360} angle={15} scale={1.7} />
        </g>
      </g>
    );
  }

  // SCENE 1.5 (71.15 - 81.60): Algo Watch-Time Timer (16:9 side-by-side)
  if (t < 81.6) {
    const lf = Math.round((t - 71.15) * 30);
    const timerSec = interpolate(t, [76.5, 79.5], [0, 3.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const lockedLike = t >= 78.5;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />
        <B4TopTag label="TUJUAN ALGO: WAKTU TONTON" sub="SATU ANGKA UTAMA" accent={B4_COLORS.cyanGlow} localFrame={lf} />

        <AlgoOrb x={620} y={555} radius={135} mood="friendly" lookX={1} />

        <g transform="translate(1240, 565)">
          <rect
            x={-260}
            y={-280}
            width={520}
            height={560}
            rx={32}
            fill="#162234"
            stroke={lockedLike ? B4_COLORS.greenUi : B4_COLORS.cyanGlow}
            strokeWidth={6}
          />
          <text x={0} y={-185} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={32} fill="#94A3B8">
            DURASI BERHENTI
          </text>
          <text
            x={0}
            y={-65}
            textAnchor="middle"
            fontFamily="B4Anton, sans-serif"
            fontSize={120}
            fill={lockedLike ? B4_COLORS.greenUi : B4_COLORS.cream}
          >
            {`${timerSec.toFixed(1)}s`}
          </text>
          <rect
            x={-185}
            y={60}
            width={370}
            height={110}
            rx={18}
            fill={lockedLike ? "#123824" : "#0D1522"}
            stroke={lockedLike ? B4_COLORS.greenUi : "#334155"}
            strokeWidth={4}
          />
          <text
            x={0}
            y={128}
            textAnchor="middle"
            fontFamily="B4Anton, sans-serif"
            fontSize={48}
            fill={lockedLike ? B4_COLORS.greenUi : "#64748B"}
          >
            {lockedLike ? "✓ DICATAT: SUKA!" : "MEMANTAU..."}
          </text>
        </g>
      </g>
    );
  }

  // SCENE 1.6 (81.60 - 96.50): Tired Raka -> Widescreen System Watch-Time Diagram + B4 Left Poster Twist
  const lf = Math.round((t - 81.6) * 30);
  const showDiagram = t >= 87.8;
  const showTwist = t >= 92.15;

  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#070B12" />

      {!showDiagram ? (
        <g>
          <B4TopTag label="ALGO NGGAK BENCI KAMU" sub="HANYA MENGEJAR ANGKA" localFrame={lf} />
          <B4Stickman
            x={960}
            y={505}
            scale={2.05}
            role="raka"
            mood="tired"
            rimColor={B4_COLORS.cyanGlow}
            leftArm={[-32, 48, -45, 95]}
            rightArm={[32, 48, 45, 95]}
          />
        </g>
      ) : (
        <g>
          {/* Giant Rising Watch-Time Ring on Right Side */}
          <g transform={`translate(${showTwist ? 1360 : 960}, 550)`}>
            <circle cx={0} cy={0} r={235} fill="#121C2C" stroke={B4_COLORS.coral} strokeWidth={14} />
            <path d="M -88 58 L 0 -92 L 88 58" fill="none" stroke={B4_COLORS.coral} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <text x={0} y={142} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={52} fill={B4_COLORS.cream}>
              WAKTU TONTON ↑
            </text>
          </g>

          {/* Tiny Dead Unlit STOP Button in Corner */}
          <g transform="translate(1730, 860)" opacity={0.34}>
            <rect x={-95} y={-40} width={190} height={80} rx={14} fill="#111827" stroke="#475569" strokeWidth={3} />
            <text x={0} y={12} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={34} fill="#64748B">
              STOP (MATI)
            </text>
          </g>

          {showTwist ? (
            <B4PosterHeader
              localFrame={Math.round((t - 92.15) * 30)}
              setupText="BUKAN KAMU YANG LEMAH"
              payoffLine1="SISTEM TAK PUNYA"
              payoffLine2="TOMBOL BERHENTI"
              payoffDelayFrames={4}
            />
          ) : (
            <B4TopTag label="DESAIN UTAMA SISTEM" sub="TIDAK ADA REM OTOMATIS" localFrame={Math.round((t - 87.8) * 30)} />
          )}
        </g>
      )}
    </g>
  );
};
