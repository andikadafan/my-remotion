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

export const Ch2AndCh3: React.FC<SceneProps> = ({ t, frame }) => {
  // SCENE 2.1 (96.50 - 107.85): Algo on left + Huge Open Floating Notebook on right (16:9)
  if (t < 107.85) {
    const lf = Math.round((t - 96.5) * 30);
    const bookOpen = interpolate(t, [97.8, 99.0], [0.2, 1], {
      easing: Easing.out(Easing.back(1.3)),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const showGalau = t >= 104.9;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />
        <B4TopTag label="DATA: DICATAT" sub="BAB 2 · BUKU CATATAN ALGO" accent={B4_COLORS.cyanGlow} localFrame={lf} />

        <AlgoOrb x={440} y={565} radius={118} mood="mysterious" lookX={1} />

        <g transform={`translate(1220, 575) scale(${bookOpen}, 1)`}>
          <path
            d="M -430 -250 Q -215 -275 0 -235 L 0 255 Q -215 220 -430 245 Z"
            fill={B4_COLORS.cream}
            stroke={B4_COLORS.ink}
            strokeWidth={6}
          />
          <path
            d="M 0 -235 Q 215 -275 430 -250 L 430 245 Q 215 220 0 255 Z"
            fill="#EAE0CE"
            stroke={B4_COLORS.ink}
            strokeWidth={6}
          />

          {t >= 100.5 && (
            <g transform="translate(-215, -20)">
              <rect x={-140} y={-110} width={280} height={150} rx={14} fill="#1E293B" stroke={B4_COLORS.ink} strokeWidth={4} />
              <text x={0} y={-22} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.cyanGlow}>
                VIDEO RESTORASI
              </text>
              <text x={0} y={20} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={26} fill={B4_COLORS.greenUi}>
                TONTON 100%
              </text>
              <text x={0} y={108} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.dangerRed}>
                TANPA LIKE ✕
              </text>
            </g>
          )}

          {showGalau && (
            <g transform="translate(215, -20)">
              <text x={0} y={-65} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={62} fill={B4_COLORS.ink}>
                02:00 PAGI
              </text>
              <path
                d="M 0 85 L -58 25 C -82 -5, -45 -45, -10 -15 L 4 8 L -8 28 L 8 48 L 0 85 Z"
                fill={B4_COLORS.dangerRed}
                stroke={B4_COLORS.ink}
                strokeWidth={4}
              />
              <path
                d="M 8 85 L 62 25 C 86 -5, 48 -45, 14 -15 L 12 8 L 0 28 L 16 48 L 8 85 Z"
                fill={B4_COLORS.coral}
                stroke={B4_COLORS.ink}
                strokeWidth={4}
              />
              <text x={0} y={142} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.ink}>
                JAM GALAU
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  // SCENE 2.2 (107.85 - 118.65): 4 Signals pointing into Raka silhouette in 16:9
  if (t < 118.65) {
    const lf = Math.round((t - 107.85) * 30);
    const signals = [
      { label: "LAMA TONTON", cue: 111.3, x: 390, y: 390, big: true },
      { label: "VIDEO DI-SKIP", cue: 113.0, x: 1530, y: 390, big: true },
      { label: "KIRIM TEMAN", cue: 114.8, x: 390, y: 745, big: true },
      { label: "LIKE (KECIL)", cue: 109.2, x: 1530, y: 745, big: false },
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0A101B" />
        <B4TopTag label="LIKE BUKAN SATU-SATUNYA" sub="SEMUA GERAKMU = SINYAL" localFrame={lf} />

        {signals.map((s, idx) => {
          if (t < s.cue) return null;
          return (
            <line
              key={`ln-${idx}`}
              x1={s.x}
              y1={s.y}
              x2={960}
              y2={565}
              stroke={s.big ? B4_COLORS.coral : "#64748B"}
              strokeWidth={s.big ? 6 : 3}
              strokeDasharray="12 8"
            />
          );
        })}

        <circle cx={960} cy={565} r={145} fill="#18263B" stroke={B4_COLORS.cyanGlow} strokeWidth={6} />
        <B4Stickman x={960} y={515} scale={1.15} role="raka" mood="skeptical" headOnly />

        {signals.map((s, idx) => {
          if (t < s.cue) return null;
          const sc = s.big ? 1 : 0.76;
          return (
            <g key={idx} transform={`translate(${s.x}, ${s.y}) scale(${sc})`}>
              <rect x={-185} y={-68} width={370} height={136} rx={20} fill="#162236" stroke={s.big ? B4_COLORS.coral : "#64748B"} strokeWidth={5} />
              <text x={0} y={15} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill={B4_COLORS.cream}>
                {s.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  // SCENE 2.3 (118.65 - 132.85): Chatting about shoes -> Shoe ads everywhere -> Digital footprints (16:9)
  if (t < 132.85) {
    const lf = Math.round((t - 118.65) * 30);
    const phase = t < 123.7 ? 0 : t < 128.4 ? 1 : 2;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgSlate} />
        <B4TopTag
          label={phase === 0 ? "NGOBROL SOAL SEPATU" : phase === 1 ? "SEPATU DI MANA-MANA!" : "JEJAK DIGITAL, BUKAN NGUPING"}
          sub="TARGET IKLAN"
          accent={phase === 1 ? B4_COLORS.coral : B4_COLORS.amberGlow}
          localFrame={lf}
        />

        {phase === 0 && (
          <g>
            <B4Stickman x={640} y={560} scale={1.3} role="raka" mood="calm" facing="right" rightArm={[42, 10, 92, -18]} />
            <B4Stickman x={1280} y={560} scale={1.3} role="plain" mood="trusting" facing="left" shadowSide="right" leftArm={[-42, 10, -92, -18]} />
            <g transform="translate(960, 380)">
              <rect x={-180} y={-90} width={360} height={165} rx={28} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={5} />
              <path d="M -85 20 L -65 -35 L 5 0 L 85 10 L 92 42 L -85 42 Z" fill={B4_COLORS.coral} stroke={B4_COLORS.ink} strokeWidth={5} />
              <line x1={-85} y1={32} x2={92} y2={32} stroke={B4_COLORS.headWhite} strokeWidth={6} />
            </g>
          </g>
        )}

        {phase === 1 && (
          <g>
            <B4Stickman x={960} y={560} scale={1.3} role="raka" mood="shocked" sweat />
            {[
              { x: 360, y: 360 },
              { x: 1560, y: 360 },
              { x: 320, y: 580 },
              { x: 1600, y: 580 },
              { x: 400, y: 800 },
              { x: 1520, y: 800 },
            ].map((ad, idx) => (
              <g key={idx} transform={`translate(${ad.x}, ${ad.y})`}>
                <rect x={-165} y={-76} width={330} height={152} rx={18} fill={B4_COLORS.amberGlow} stroke={B4_COLORS.ink} strokeWidth={5} />
                <path d="M -65 28 L -48 -18 L 12 8 L 72 18 L 76 42 L -65 42 Z" fill={B4_COLORS.dangerRed} stroke={B4_COLORS.ink} strokeWidth={4} />
                <text x={0} y={-28} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={34} fill={B4_COLORS.ink}>
                  DISKON SEPATU!
                </text>
              </g>
            ))}
          </g>
        )}

        {phase === 2 && (
          <g>
            <rect x={160} y={495} width={520} height={120} rx={22} fill="#1E293B" stroke={B4_COLORS.cyanGlow} strokeWidth={5} />
            <text x={420} y={568} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={36} fill={B4_COLORS.cream}>
              🔍 &quot;sepatu lari murah&quot;
            </text>
            {[0, 1, 2, 3, 4].map((step) => (
              <ellipse
                key={step}
                cx={760 + step * 115}
                cy={555 + (step % 2 === 0 ? -24 : 24)}
                rx={34}
                ry={20}
                fill={B4_COLORS.cyanGlow}
                opacity={t >= 128.6 + step * 0.45 ? 0.92 : 0.15}
              />
            ))}
            <rect x={1350} y={475} width={410} height={160} rx={22} fill={B4_COLORS.coral} stroke={B4_COLORS.ink} strokeWidth={5} />
            <text x={1555} y={572} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={56} fill={B4_COLORS.cream}>
              IKLAN SEPATU
            </text>
          </g>
        )}
      </g>
    );
  }

  // SCENE 2.4 (132.85 - 147.70): Data Leak across 16:9 - Cracked Phone on Left -> Scammer on Right
  if (t < 147.7) {
    const lf = Math.round((t - 132.85) * 30);
    const leakProgress = interpolate(t, [137.3, 144.5], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const cards = ["NO. HP", "EMAIL", "ALAMAT KOS", "DATA KTP"];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#070B12" />
        <B4TopTag
          label={t < 137.2 ? '"CUMA IKLAN KOK?"' : "DATA PRIBADI BOCOR!"}
          sub="RISIKO KEBOCORAN"
          accent={t < 137.2 ? B4_COLORS.cream : B4_COLORS.dangerRed}
          localFrame={lf}
        />

        <g transform="translate(360, 585)">
          <rect x={-145} y={-235} width={290} height={470} rx={32} fill="#182334" stroke={B4_COLORS.dangerRed} strokeWidth={6} />
          {t >= 137.2 && (
            <path d="M -90 -160 L 20 -40 L -35 30 L 85 150" fill="none" stroke={B4_COLORS.dangerRed} strokeWidth={6} />
          )}
        </g>

        {t >= 137.3 &&
          cards.map((c, idx) => {
            const p = Math.max(0, Math.min(1, leakProgress * 1.3 - idx * 0.16));
            const cx = interpolate(p, [0, 1], [420, 1180]);
            const cy = interpolate(p, [0, 1], [585, 380 + idx * 115]);
            return (
              <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${-8 + idx * 5})`}>
                <rect x={-140} y={-42} width={280} height={84} rx={12} fill={idx === 3 ? "#38BDF8" : B4_COLORS.cream} stroke={B4_COLORS.ink} strokeWidth={4.5} />
                <text x={0} y={13} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.ink}>
                  {c}
                </text>
              </g>
            );
          })}

        {t >= 141.0 && (
          <B4Stickman x={1560} y={535} scale={1.55} role="scammer" facing="left" rimColor={B4_COLORS.dangerRed} />
        )}
      </g>
    );
  }

  // SCENE 2.5 (147.70 - 158.55): Left/Right Widescreen Split-Screen Scammer vs Raka
  if (t < 158.55) {
    const lf = Math.round((t - 147.7) * 30);
    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#080D15" />
        <B4TopTag label="PENIPU TAHU NAMAMU" sub="MODUS PAKET TERTAHAN" accent={B4_COLORS.dangerRed} localFrame={lf} />

        {/* Left Panel: Scammer Lair */}
        <rect x={90} y={240} width={840} height={660} rx={26} fill="#18121E" stroke={B4_COLORS.dangerRed} strokeWidth={5} />
        <B4Stickman x={310} y={560} scale={1.25} role="scammer" rimColor={B4_COLORS.dangerRed} />
        <g transform="translate(685, 560)">
          <rect x={-195} y={-180} width={390} height={360} rx={18} fill="#0F172A" stroke={B4_COLORS.dangerRed} strokeWidth={4} />
          <text x={-160} y={-95} fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.coral}>✓ NAMA: RAKA</text>
          <text x={-160} y={-20} fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.coral}>✓ KOTA KOS</text>
          <text x={-160} y={55} fontFamily="B4Anton, sans-serif" fontSize={38} fill={B4_COLORS.coral}>✓ TOKO ONLINE</text>
          <text x={-160} y={130} fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={26} fill={B4_COLORS.amberGlow}>&quot;Paket Kakak tertahan...&quot;</text>
        </g>

        {/* Right Panel: Raka Trusting */}
        <rect x={990} y={240} width={840} height={660} rx={26} fill="#162438" stroke={B4_COLORS.cyanGlow} strokeWidth={5} />
        <text x={1410} y={330} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill={B4_COLORS.cream}>
          RAKA LANGSUNG PERCAYA!
        </text>
        <B4Stickman
          x={1410}
          y={490}
          scale={1.22}
          role="raka"
          mood="trusting"
          rimColor={B4_COLORS.cyanGlow}
          rightArm={[48, -10, 42, -72]}
        />
      </g>
    );
  }

  // SCENE 2.6 (158.55 - 170.30): B4 Left Poster + Right Permission Screen (KLIK SETUJU TANPA BACA)
  if (t < 170.3) {
    const lf = Math.round((t - 158.55) * 30);
    const clicked = t >= 164.2;
    const perms = [
      { name: "IZIN KONTAK", cue: 167.1 },
      { name: "IZIN LOKASI", cue: 167.9 },
      { name: "IZIN GALERI", cue: 168.7 },
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#070B12" />

        {/* Right Side: Terms & Permissions Card */}
        <g transform="translate(1360, 520)">
          <rect x={-360} y={-385} width={720} height={760} rx={34} fill="#152032" stroke={B4_COLORS.ink} strokeWidth={7} />
          {[0, 1, 2].map((ln) => (
            <rect key={ln} x={-300} y={-325 + ln * 32} width={600 - (ln === 2 ? 200 : 0)} height={13} rx={6.5} fill="#475569" />
          ))}

          <g transform={`translate(0, -145) scale(${clicked ? 0.95 : 1})`}>
            <rect x={-240} y={-55} width={480} height={110} rx={22} fill={B4_COLORS.greenUi} stroke={B4_COLORS.ink} strokeWidth={6} />
            <text x={0} y={18} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={56} fill={B4_COLORS.ink}>
              SETUJU SEMUA ✓
            </text>
          </g>

          {perms.map((p, idx) => {
            const on = t >= p.cue;
            return (
              <g key={idx} transform={`translate(0, ${20 + idx * 115})`}>
                <rect x={-280} y={-40} width={560} height={80} rx={16} fill="#0E1624" stroke={on ? B4_COLORS.dangerRed : "#334155"} strokeWidth={4} />
                <text x={-240} y={13} fontFamily="B4Anton, sans-serif" fontSize={38} fill={on ? B4_COLORS.cream : "#64748B"}>
                  {p.name}
                </text>
                <rect x={160} y={-22} width={90} height={44} rx={22} fill={on ? B4_COLORS.dangerRed : "#334155"} />
                <circle cx={on ? 228 : 184} cy={0} r={17} fill="#FFFFFF" />
              </g>
            );
          })}

          {t >= 163.5 && t < 166.8 && (
            <g transform="translate(185, -85) rotate(-22)">
              <line x1={0} y1={220} x2={0} y2={20} stroke="#435B7D" strokeWidth={30} strokeLinecap="round" opacity={0.6} />
              <line x1={0} y1={220} x2={0} y2={20} stroke={B4_COLORS.ink} strokeWidth={22} strokeLinecap="round" />
              <B4Glove x={0} y={0} angle={180} scale={2.0} pointing />
            </g>
          )}
        </g>

        <B4PosterHeader
          localFrame={lf}
          setupText="BUKAN ULAH HACKER FILM"
          payoffLine1="KLIK SETUJU"
          payoffLine2="TANPA BACA"
          payoffDelayFrames={6}
        />
      </g>
    );
  }

  // SCENE 3.1 (170.30 - 181.20): Hoax "MINYAK GORENG LANGKA BESOK!!!" (16:9)
  if (t < 181.2) {
    const lf = Math.round((t - 170.3) * 30);
    const shared = t >= 178.8;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#141018" />
        <B4TopTag label="BAB 3 · HOAX VIRAL" sub="KANTIN KAMPUS" accent={B4_COLORS.dangerRed} localFrame={lf} />

        <B4Stickman
          x={450}
          y={550}
          scale={1.45}
          role="raka"
          mood="panicked"
          sweat
          rightArm={[52, -18, 120, -45]}
        />

        <g transform="translate(1220, 565)">
          <rect x={-410} y={-250} width={820} height={500} rx={32} fill="#2A0F18" stroke={B4_COLORS.dangerRed} strokeWidth={7} />
          <text x={0} y={-90} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={68} fill={B4_COLORS.amberGlow}>
            ⚠️ DARURAT BESOK!
          </text>
          <text x={0} y={10} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={68} fill="#FFFFFF">
            MINYAK GORENG LANGKA!!!
          </text>
          <rect
            x={-240}
            y={90}
            width={480}
            height={105}
            rx={22}
            fill={shared ? B4_COLORS.amberGlow : B4_COLORS.dangerRed}
            stroke={B4_COLORS.ink}
            strokeWidth={5}
          />
          <text x={0} y={158} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill={shared ? B4_COLORS.ink : "#FFFFFF"}>
            {shared ? "TERKIRIM KE KELUARGA!" : "SHARE SEKARANG ➔"}
          </text>
        </g>
      </g>
    );
  }

  // SCENE 3.2 (181.20 - 190.10): Innocent Algo + BENAR/SALAH ??? vs Towering REAKSI (16:9)
  if (t < 190.1) {
    const lf = Math.round((t - 181.2) * 30);
    const barH = interpolate(t, [184.5, 188.5], [130, 590], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill={B4_COLORS.bgVoid} />
        <B4TopTag label="BENAR / SALAH: ???" sub="REAKSI: BANYAK!" accent={B4_COLORS.amberGlow} localFrame={lf} />

        <rect x={340} y={670} width={280} height={175} rx={16} fill="#1E293B" stroke="#64748B" strokeWidth={5} />
        <text x={480} y={780} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={76} fill="#94A3B8">???</text>
        <text x={480} y={905} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={44} fill={B4_COLORS.cream}>FAKTA</text>

        <AlgoOrb x={960} y={580} radius={125} mood="innocent" />

        <rect x={1300} y={845 - barH} width={280} height={barH} rx={16} fill={B4_COLORS.coral} stroke={B4_COLORS.ink} strokeWidth={5} />
        <text x={1440} y={905} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={44} fill={B4_COLORS.coral}>REAKSI ↑↑</text>
      </g>
    );
  }

  // SCENE 3.3 (190.10 - 202.05): Widescreen Map of Indonesia + Emotion Thermometer (16:9)
  if (t < 202.05) {
    const lf = Math.round((t - 190.1) * 30);
    const spread = interpolate(t, [190.5, 199.5], [1, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const thermoH = interpolate(t, [191.0, 200.0], [110, 520], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const islands = [
      "M 180 430 L 380 590 L 455 740 L 365 780 L 145 500 Z",
      "M 480 800 L 900 820 L 915 875 L 475 855 Z",
      "M 590 420 L 870 395 L 920 625 L 630 655 Z",
      "M 985 475 L 1140 460 L 1105 695 L 970 670 Z",
      "M 1260 565 L 1540 605 L 1565 780 L 1280 725 Z",
    ];

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#08101C" />
        <B4TopTag label="EMOSI = SEBAR CEPAT" sub="MARAH & TAKUT DIDORONG SISTEM" accent={B4_COLORS.dangerRed} localFrame={lf} />

        {islands.map((d, idx) => (
          <path key={idx} d={d} fill="#1B314B" stroke={B4_COLORS.cyanGlow} strokeWidth={4.5} />
        ))}

        {Array.from({ length: 28 }).map((_, i) => {
          if (i >= spread) return null;
          const hx = 240 + ((i * 193) % 1260);
          const hy = 440 + ((i * 107) % 390);
          return (
            <g key={i}>
              <circle cx={hx} cy={hy} r={28} fill={B4_COLORS.dangerRed} opacity={0.32} />
              <circle cx={hx} cy={hy} r={11} fill="#FF4D4D" stroke="#FFFFFF" strokeWidth={2} />
            </g>
          );
        })}

        <g transform="translate(1740, 595)">
          <rect x={-28} y={-320} width={56} height={580} rx={28} fill="#1E293B" stroke={B4_COLORS.ink} strokeWidth={5} />
          <rect x={-17} y={240 - thermoH} width={34} height={thermoH} rx={17} fill={B4_COLORS.dangerRed} />
          <circle cx={0} cy={255} r={46} fill={B4_COLORS.dangerRed} stroke={B4_COLORS.ink} strokeWidth={5} />
        </g>
      </g>
    );
  }

  // SCENE 3.4 (202.05 - 212.85): Arisan 10 Orang -> Widescreen Stadium 10 Juta
  if (t < 212.85) {
    const lf = Math.round((t - 202.05) * 30);
    const isStadium = t >= 208.5;
    const zoomScale = isStadium
      ? interpolate(t, [208.5, 210.0], [1, 0.3], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#0D1320" />
        <B4TopTag
          label={isStadium ? "INI: 10 JUTA ORANG!" : "ARISAN: 10 ORANG"}
          sub="ANALOGI GOSIP HEBOH"
          accent={isStadium ? B4_COLORS.dangerRed : B4_COLORS.amberGlow}
          localFrame={lf}
        />

        {isStadium && (
          <g opacity={interpolate(t, [208.6, 209.8], [0, 1], { extrapolateRight: "clamp" })}>
            {Array.from({ length: 9 }).map((_, r) =>
              Array.from({ length: 20 }).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={145 + c * 86}
                  cy={265 + r * 76}
                  r={10}
                  fill={(r + c) % 3 === 0 ? B4_COLORS.coral : B4_COLORS.amberGlow}
                  opacity={0.75}
                />
              ))
            )}
          </g>
        )}

        <g transform={`translate(960, 585) scale(${zoomScale})`}>
          <circle cx={0} cy={60} r={300} fill="#1B283D" stroke={B4_COLORS.amberGlow} strokeWidth={8} />
          <B4Stickman x={-165} y={15} scale={1.05} role="arisan" facing="right" mood="shocked" />
          <B4Stickman x={165} y={15} scale={1.05} role="arisan" facing="left" shadowSide="right" mood="shocked" />
          <ellipse
            cx={0}
            cy={-155}
            rx={165 + Math.sin(frame * 0.2) * 12}
            ry={88}
            fill={B4_COLORS.dangerRed}
            stroke={B4_COLORS.ink}
            strokeWidth={6}
          />
          <text x={0} y={-138} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={54} fill="#FFFFFF">
            GOSIP!
          </text>
        </g>
      </g>
    );
  }

  // SCENE 3.5 (212.85 - 226.00): Widescreen Left/Right Contrast: HOAX JUTAAN vs KLARIFIKASI 12 ORANG
  if (t < 226.0) {
    const lf = Math.round((t - 212.85) * 30);
    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#080C14" />
        <B4TopTag label="HOAX: JUTAAN · KLARIFIKASI: 12" sub="KONTRAS JANGKAUAN" accent={B4_COLORS.coral} localFrame={lf} />

        {/* Left Panel: Sea of Hoax Viewers */}
        <rect x={90} y={245} width={840} height={650} rx={24} fill="#2A121B" stroke={B4_COLORS.dangerRed} strokeWidth={5} />
        <text x={510} y={320} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={48} fill={B4_COLORS.dangerRed}>
          VIDEO HOAX · JUTAAN ORANG
        </text>
        {Array.from({ length: 44 }).map((_, i) => (
          <circle
            key={i}
            cx={160 + (i % 11) * 70}
            cy={415 + Math.floor(i / 11) * 120}
            r={26}
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={4}
          />
        ))}

        {/* Right Panel: Empty Hall with ONLY 12 Viewers + Algo Shrug */}
        <rect x={990} y={245} width={840} height={650} rx={24} fill="#121E2E" stroke={B4_COLORS.cyanGlow} strokeWidth={5} />
        <text x={1410} y={320} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={48} fill={B4_COLORS.cyanGlow}>
          KLARIFIKASI · CUMA 12 ORANG
        </text>
        {Array.from({ length: 12 }).map((_, i) => (
          <circle
            key={i}
            cx={1085 + i * 60}
            cy={795}
            r={22}
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={4}
          />
        ))}
        {t >= 220.4 && <AlgoOrb x={1410} y={555} radius={96} mood="innocent" />}
      </g>
    );
  }

  // SCENE 3.6 (226.00 - 237.85): Family Chat -> Algo glowing brighter (16:9)
  const lf = Math.round((t - 226.0) * 30);
  const algoSurge = t >= 233.2;

  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#0A101B" />
      <B4TopTag
        label={algoSurge ? "MESIN TAK PEDULI" : "SHARE KARENA PEDULI"}
        sub="IRONI GRUP KELUARGA"
        accent={algoSurge ? B4_COLORS.amberGlow : B4_COLORS.cream}
        localFrame={lf}
      />

      {!algoSurge ? (
        <g transform="translate(960, 565)">
          <rect x={-480} y={-295} width={960} height={590} rx={32} fill="#142234" stroke={B4_COLORS.greenUi} strokeWidth={5} />
          <text x={0} y={-215} textAnchor="middle" fontFamily="B4Anton, sans-serif" fontSize={46} fill={B4_COLORS.greenUi}>
            👨‍👩‍👦 GRUP KELUARGA BESAR
          </text>
          <rect x={-10} y={-145} width={440} height={115} rx={20} fill="#1E3A2F" stroke={B4_COLORS.greenUi} strokeWidth={3} />
          <text x={210} y={-76} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={30} fill={B4_COLORS.cream}>
            &quot;Hati-hati Ma, besok langka!&quot;
          </text>
          <rect x={-420} y={20} width={540} height={155} rx={20} fill="#1E293B" stroke={B4_COLORS.cream} strokeWidth={3} />
          <text x={-150} y={84} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={30} fill={B4_COLORS.amberGlow}>
            Mama: &quot;Makasih ya Nak!&quot;
          </text>
          <text x={-150} y={134} textAnchor="middle" fontFamily="B4Nunito, sans-serif" fontWeight={800} fontSize={30} fill={B4_COLORS.cream}>
            &quot;Mama share lagi ya 🙏&quot;
          </text>
        </g>
      ) : (
        <AlgoOrb x={960} y={565} radius={165} mood="intense" />
      )}
    </g>
  );
};
