import React from "react";
import { Easing, interpolate } from "remotion";
import {
  AlgoOrb,
  B4_COLORS,
  B4Glove,
  B4PosterHeader,
  B4Stickman,
} from "../components/B4Primitives";
import { B4TopTag } from "./IntroAndCh1";

interface SceneProps {
  t: number;
  frame: number;
}

export const Ch4AndCh5: React.FC<SceneProps> = ({ t, frame }) => {
  // SCENE 4.1 (237.85 - 249.85): Raka on left + Video Call from "Mama" in Hospital on right (16:9)
  if (t < 249.85) {
    const lf = Math.round((t - 237.85) * 30);
    const answered = t >= 244.3;
    const buzzX = !answered ? Math.sin(frame * 1.4) * 10 : 0;
    const glitchFlicker = frame % 19 < 3;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0B0F19" />
        <B4TopTag label="VIDEO CALL: MAMA" sub="BAB 4 · DEEPFAKE" accent={B4_COLORS.dangerRed} localFrame={lf} />

        {/* Raka in Kantin on Left */}
        <B4Stickman
          x={470}
          y={555}
          scale={1.4}
          role="raka"
          mood={answered ? "panicked" : "shocked"}
          sweat={answered}
          facing="right"
          rimColor={B4_COLORS.dangerRed}
        />

        {/* Smartphone Screen on Right */}
        <g transform={`translate(${1220 + buzzX}, 555)`}>
          <rect x={-320} y={-340} width={640} height={680} rx={44} fill="#182232" stroke={B4_COLORS.dangerRed} strokeWidth={7} />
          <rect x={-290} y={-300} width={580} height={600} rx={28} fill="#1A2938" />

          {!answered ? (
            <g>
              <circle cx={0} cy={-60} r={105} fill="#25384F" stroke={B4_COLORS.greenUi} strokeWidth={6} />
              <B4Stickman x={0} y={-60} scale={1.3} role="mama" mood="sad" headOnly />
              <text x={0} y={135} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={54} fill={B4_COLORS.cream}>
                MAMA MENELPON...
              </text>
            </g>
          ) : (
            <g>
              <rect x={-275} y={-285} width={550} height={570} rx={24} fill="#243442" />
              <line x1={185} y1={-220} x2={185} y2={160} stroke="#94A3B8" strokeWidth={8} />
              <rect x={152} y={-200} width={66} height={96} rx={16} fill="#BAE6FD" opacity={0.7} />
              <rect x={-235} y={-250} width={80} height={80} rx={12} fill="#FFFFFF" opacity={0.85} />
              <path d="M -195 -234 L -195 -186 M -219 -210 L -171 -210" stroke={B4_COLORS.dangerRed} strokeWidth={12} />

              <B4Stickman x={0} y={-35} scale={1.65} role="mama" mood="panicked" sweat headOnly />

              {glitchFlicker && (
                <g>
                  <rect x={-125} y={-58} width={250} height={14} fill={B4_COLORS.cyanGlow} opacity={0.8} />
                  <rect x={-105} y={-18} width={220} height={10} fill={B4_COLORS.dangerRed} opacity={0.8} />
                </g>
              )}

              <rect x={-245} y={145} width={490} height={96} rx={16} fill="#2A0F18" stroke={B4_COLORS.dangerRed} strokeWidth={4} />
              <text x={0} y={208} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={40} fill={B4_COLORS.amberGlow}>
                &quot;TOLONG TRANSFER SEKARANG!&quot;
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  // SCENE 4.2 (249.85 - 260.55): Kirim Rp5.000.000 -> Algo intercepts -> Mama melts into pixels -> Raka jawdrop
  if (t < 260.55) {
    const lf = Math.round((t - 249.85) * 30);
    const algoBlocks = t >= 252.8;
    const rakaJawdrop = t >= 258.9;

    if (rakaJawdrop) {
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#070B12" />
          <B4TopTag label="RAKA MELONGO!" sub="NYARIS TERTIPU AI" accent={B4_COLORS.amberGlow} localFrame={lf} />
          <B4Stickman x={960} y={505} scale={2.15} role="raka" mood="jawdrop" sweat rimColor={B4_COLORS.coral} />
        </g>
      );
    }

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#080C14" />
        <B4TopTag
          label={algoBlocks ? "TUNGGU! ITU DEEPFAKE!" : "PANIK MAU TRANSFER"}
          sub="WAJAH & SUARA BUATAN AI"
          accent={B4_COLORS.dangerRed}
          localFrame={lf}
        />

        {/* Left: Mama Face Melting into Pixel Grid */}
        <g transform="translate(560, 540)">
          <circle cx={0} cy={0} r={160} fill={algoBlocks ? "#162438" : B4_COLORS.headWhite} stroke={B4_COLORS.cyanGlow} strokeWidth={6} />
          {!algoBlocks ? (
            <B4Stickman x={0} y={0} scale={2.05} role="mama" mood="panicked" headOnly />
          ) : (
            <g>
              {Array.from({ length: 24 }).map((_, i) => {
                const px = -125 + (i % 6) * 50;
                const py = -95 + Math.floor(i / 6) * 50 + (t - 252.8) * (16 + (i % 5) * 11);
                return (
                  <rect
                    key={i}
                    x={px}
                    y={py}
                    width={38}
                    height={38}
                    fill={i % 2 === 0 ? B4_COLORS.cyanGlow : B4_COLORS.dangerRed}
                    opacity={0.85}
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* Right: KIRIM Rp 5.000.000 Button + Algo Blocking Gloved Hand */}
        <g transform="translate(1320, 600)">
          <rect x={-320} y={-72} width={640} height={144} rx={24} fill={algoBlocks ? "#334155" : B4_COLORS.dangerRed} stroke={B4_COLORS.ink} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={56} fill="#FFFFFF">
            KIRIM Rp 5.000.000
          </text>
        </g>

        {algoBlocks && <AlgoOrb x={1180} y={450} radius={100} mood="warning" lookX={1} />}
        <g transform={`translate(${algoBlocks ? 1510 : 1410}, ${algoBlocks ? 730 : 660}) rotate(-18)`}>
          <line x1={0} y1={240} x2={0} y2={20} stroke="#435B7D" strokeWidth={32} strokeLinecap="round" opacity={0.6} />
          <line x1={0} y1={240} x2={0} y2={20} stroke={B4_COLORS.ink} strokeWidth={24} strokeLinecap="round" />
          <B4Glove x={0} y={0} angle={180} scale={2.15} pointing />
        </g>
      </g>
    );
  }

  // SCENE 4.3 (260.55 - 272.05): Old Film Studio vs Social Media -> AI -> Clone (16:9)
  if (t < 272.05) {
    const lf = Math.round((t - 260.55) * 30);
    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#09101B" />
        <B4TopTag label="CUPLIKAN MEDSOS = BAHAN" sub="CARA KERJA DEEPFAKE" accent={B4_COLORS.cyanGlow} localFrame={lf} />

        {/* Upper Bar: Old Film Studio (Crossed Out) */}
        <g transform="translate(960, 340)">
          <rect x={-480} y={-85} width={960} height={170} rx={22} fill="#182232" stroke="#64748B" strokeWidth={4} />
          <text x={0} y={14} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill="#94A3B8">
            DULU: BUTUH STUDIO FILM BESAR &amp; KRU
          </text>
          <line x1={-410} y1={-60} x2={410} y2={60} stroke={B4_COLORS.dangerRed} strokeWidth={9} strokeLinecap="round" />
        </g>

        {/* Lower Horizontal Pipeline */}
        <g transform="translate(960, 675)">
          <line x1={-360} y1={0} x2={360} y2={0} stroke={B4_COLORS.cyanGlow} strokeWidth={6} strokeDasharray="16 10" />
          <rect x={-640} y={-130} width={310} height={260} rx={20} fill="#1E293B" stroke={B4_COLORS.amberGlow} strokeWidth={5} />
          <text x={-485} y={-5} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={40} fill={B4_COLORS.amberGlow}>
            VIDEO + SUARA
          </text>
          <text x={-485} y={48} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.cream}>
            MEDSOS
          </text>

          <rect x={-145} y={-150} width={290} height={300} rx={26} fill="#1F1638" stroke={B4_COLORS.cyanGlow} strokeWidth={6} />
          <text x={0} y={28} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={84} fill={B4_COLORS.cyanGlow}>
            MESIN AI
          </text>

          <rect x={330} y={-130} width={310} height={260} rx={20} fill="#2A121C" stroke={B4_COLORS.dangerRed} strokeWidth={5} />
          <B4Stickman x={485} y={-22} scale={1.15} role="mama" mood="calm" headOnly />
          <text x={485} y={102} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={36} fill={B4_COLORS.dangerRed}>
            TIRUAN PALSU
          </text>
        </g>
      </g>
    );
  }

  // SCENE 4.4 (272.05 - 285.10): Scammer presses PANIK button flanked by Algo & Raka (16:9)
  if (t < 285.1) {
    const lf = Math.round((t - 272.05) * 30);
    const pressPanic = t >= 280.8;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#080C14" />
        <B4TopTag label="PENIPU TAK PERLU PINTAR" sub="CUKUP BIKIN KAMU TAKUT" accent={B4_COLORS.dangerRed} localFrame={lf} />

        <AlgoOrb x={390} y={595} radius={105} mood="innocent" lookX={1} />

        <B4Stickman x={960} y={470} scale={1.55} role="scammer" rimColor={B4_COLORS.dangerRed} />
        <g transform={`translate(960, 745) scale(${pressPanic ? 0.94 : 1})`}>
          <ellipse cx={0} cy={22} rx={210} ry={60} fill="#450A0A" stroke={B4_COLORS.ink} strokeWidth={6} />
          <ellipse cx={0} cy={pressPanic ? 8 : -12} rx={195} ry={55} fill={B4_COLORS.dangerRed} stroke={B4_COLORS.ink} strokeWidth={6} />
          <text x={0} y={pressPanic ? 26 : 6} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={58} fill="#FFFFFF">
            TOMBOL PANIK
          </text>
        </g>

        <B4Stickman x={1530} y={555} scale={1.35} role="raka" mood="panicked" sweat facing="left" shadowSide="right" />
      </g>
    );
  }

  // SCENE 4.5 (285.10 - 300.75): Liar's Dividend - ASLI/PALSU -> Suit man "Itu AI" -> B4 Left Poster Twist
  if (t < 300.75) {
    const lf = Math.round((t - 285.1) * 30);
    const swap = Math.floor((t - 285.1) * 2.5) % 2 === 0;
    const greyOut = t >= 295.5;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#070B12" />

        <g transform={`translate(${greyOut ? 360 : 0}, 0)`}>
          {[
            { x: 640, label: greyOut ? "ASLI?" : swap ? "ASLI" : "PALSU" },
            { x: 1280, label: greyOut ? "PALSU?" : swap ? "PALSU" : "ASLI" },
          ].map((scr, idx) => (
            <g key={idx} transform={`translate(${scr.x}, 460)`}>
              <rect x={-230} y={-150} width={460} height={300} rx={22} fill="#152032" stroke="#64748B" strokeWidth={5} />
              <rect
                x={-160}
                y={-52}
                width={320}
                height={104}
                rx={14}
                fill={greyOut ? "#334155" : scr.label === "ASLI" ? B4_COLORS.greenSafe : B4_COLORS.dangerRed}
              />
              <text x={0} y={18} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={58} fill={greyOut ? "#94A3B8" : "#FFFFFF"}>
                {scr.label}
              </text>
            </g>
          ))}

          {t >= 292.0 && (
            <g transform="translate(960, 740)">
              <B4Stickman
                x={-180}
                y={-30}
                scale={1.15}
                role="suit"
                mood="skeptical"
                rightArm={[48, -22, 115, -55]}
                pointingRight
              />
              <rect x={-20} y={-95} width={380} height={100} rx={20} fill={B4_COLORS.cream} stroke={B4_COLORS.ink} strokeWidth={5} />
              <text x={170} y={-30} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill={B4_COLORS.ink}>
                &quot;AH, ITU CUMA AI!&quot;
              </text>
            </g>
          )}
        </g>

        {greyOut ? (
          <B4PosterHeader
            localFrame={Math.round((t - 295.5) * 30)}
            setupText="SISI GELAP DEEPFAKE"
            payoffLine1="KEBENARAN DIANGGAP"
            payoffLine2="BOHONG"
            payoffDelayFrames={4}
          />
        ) : (
          <B4TopTag label="MANA ASLI, MANA PALSU?" sub="REKAMAN ASLI IKUT DIBANTAH" localFrame={lf} />
        )}
      </g>
    );
  }

  // SCENE 5.1 (300.75 - 315.60): 3 Widescreen Spotlights -> B4 Left Poster DIOPTIMALKAN UNTUK APA?
  if (t < 315.6) {
    const isQuestion = t >= 310.5;
    const spotIdx = t < 304.8 ? 0 : t < 308.4 ? 1 : 2;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#05080F" />

        {!isQuestion ? (
          <g>
            <B4TopTag label="JADI, SIAPA YANG SALAH?" sub="BAB 5 · ETIKA AI" localFrame={Math.round((t - 300.75) * 30)} />
            {[
              { x: 420, title: "ALGO?" },
              { x: 960, title: "PERUSAHAAN?" },
              { x: 1500, title: "KITA?" },
            ].map((sp, idx) => {
              const active = spotIdx === idx;
              return (
                <g key={idx} opacity={active ? 1 : 0.22}>
                  <polygon
                    points={`${sp.x},210 ${sp.x - 210},900 ${sp.x + 210},900`}
                    fill={B4_COLORS.amberGlow}
                    opacity={active ? 0.18 : 0.04}
                  />
                  {idx === 0 && <AlgoOrb x={sp.x} y={600} radius={88} mood="innocent" />}
                  {idx === 1 && (
                    <rect x={sp.x - 90} y={440} width={180} height={350} fill="#243854" stroke={B4_COLORS.cream} strokeWidth={5} />
                  )}
                  {idx === 2 && <B4Stickman x={sp.x} y={535} scale={1.1} role="raka" mood="tired" />}
                  <text x={sp.x} y={865} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={48} fill={B4_COLORS.cream}>
                    {sp.title}
                  </text>
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            <AlgoOrb x={1380} y={540} radius={165} mood="friendly" lookX={-0.7} />
            <B4PosterHeader
              localFrame={Math.round((t - 310.5) * 30)}
              setupText="INTI ETIKA AI:"
              payoffLine1="DIOPTIMALKAN"
              payoffLine2="UNTUK APA?"
              payoffDelayFrames={4}
              accentColor={B4_COLORS.cyanGlow}
            />
          </g>
        )}
      </g>
    );
  }

  // SCENE 5.2 (315.60 - 327.60): 3 Widescreen Practical Action Cards ("01 / 02 / 03")
  if (t < 327.6) {
    const lf = Math.round((t - 315.6) * 30);
    const rules = [
      { num: "01", title: "CURIGA EMOSI", desc: "Waspada konten marah & takut", cue: 317.0, col: B4_COLORS.coral, x: 380 },
      { num: "02", title: "CEK SUMBER", desc: "Pastikan fakta sebelum share", cue: 322.05, col: B4_COLORS.cyanGlow, x: 960 },
      { num: "03", title: "TOLAK IZIN", desc: "Matikan izin aplikasi tak perlu", cue: 324.2, col: B4_COLORS.greenUi, x: 1540 },
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#080E18" />
        <B4TopTag label="3 LANGKAH KECIL" sub="KENDALI DI TANGANMU" accent={B4_COLORS.cream} localFrame={lf} />

        {rules.map((r, idx) => {
          if (t < r.cue) return null;
          const ySlide = interpolate(t - r.cue, [0, 0.28], [80, 0], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const op = interpolate(t - r.cue, [0, 0.2], [0, 1], { extrapolateRight: "clamp" });
          return (
            <g key={idx} transform={`translate(${r.x}, ${565 + ySlide})`} opacity={op}>
              <rect x={-260} y={-240} width={520} height={480} rx={28} fill="#142033" stroke={r.col} strokeWidth={6} />
              <text x={0} y={-75} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={124} fill={r.col}>
                {r.num}
              </text>
              <text x={0} y={45} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={56} fill={B4_COLORS.cream}>
                {r.title}
              </text>
              <text x={0} y={120} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={28} fill="#94A3B8">
                {r.desc}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  // SCENE 5.3 (327.60 - 332.75): Algo smiles softly, dims and shrinks into app icon (16:9)
  if (t < 332.75) {
    const shrink = interpolate(t, [329.2, 332.4], [1, 0.28], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const orbOp = interpolate(t, [330.2, 332.4], [1, 0.25], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const iconOp = interpolate(t, [330.8, 332.4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#060A11" />
        <rect x={680} y={160} width={560} height={740} rx={48} fill="#111A28" stroke="#263852" strokeWidth={6} />

        <g transform="translate(960, 530)" opacity={iconOp}>
          <rect x={-95} y={-95} width={190} height={190} rx={42} fill="#1E293B" stroke="#64748B" strokeWidth={5} />
          <polygon points="-24,-40 44,0 -24,40" fill={B4_COLORS.cream} />
        </g>

        <g transform={`translate(960, 530) scale(${shrink})`}>
          <AlgoOrb x={0} y={0} radius={155} mood="dimming" opacity={orbOp} />
        </g>
      </g>
    );
  }

  // SCENE 5.4 (332.75 - 341.00): B4 Left Poster + Right Screen with SCROLL vs TUTUP + 2s Hold (16:9)
  const lf = Math.round((t - 332.75) * 30);
  const hoverX = Math.sin((t - 332.75) * 1.8) * 35;

  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#05080E" />

      {/* Right Side Choice Screen */}
      <g transform="translate(1360, 520)">
        <rect x={-410} y={-320} width={820} height={640} rx={40} fill="#111B2B" stroke={B4_COLORS.ink} strokeWidth={8} />

        <g transform="translate(-195, -35)">
          <rect x={-165} y={-115} width={330} height={230} rx={24} fill="#2A141D" stroke={B4_COLORS.coral} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={64} fill={B4_COLORS.coral}>
            SCROLL
          </text>
        </g>

        <g transform="translate(195, -35)">
          <rect x={-165} y={-115} width={330} height={230} rx={24} fill="#122B26" stroke={B4_COLORS.cyanGlow} strokeWidth={6} />
          <text x={0} y={20} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={64} fill={B4_COLORS.cyanGlow}>
            TUTUP
          </text>
        </g>

        <g transform={`translate(${hoverX}, 205) rotate(-12)`}>
          <line x1={0} y1={220} x2={0} y2={20} stroke="#435B7D" strokeWidth={32} strokeLinecap="round" opacity={0.65} />
          <line x1={0} y1={220} x2={0} y2={20} stroke={B4_COLORS.ink} strokeWidth={24} strokeLinecap="round" />
          <B4Glove x={0} y={0} angle={180} scale={2.3} pointing />
        </g>
      </g>

      <B4PosterHeader
        localFrame={lf}
        setupText="PILIHANMU SEKARANG:"
        payoffLine1="TERUS SCROLL"
        payoffLine2="ATAU TUTUP?"
        payoffDelayFrames={5}
      />
    </g>
  );
};
