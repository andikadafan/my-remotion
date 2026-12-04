import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export const B4_COLORS = {
  ink: "#0F131A",
  bgVoid: "#080C13",
  bgSlate: "#131C2B",
  bgWall: "#1B283C",
  bgWallLight: "#263852",
  shadowSlate: "#7B889B",
  headWhite: "#F4F6FA",
  cream: "#F5EDE0",
  coral: "#E86A58",
  coralBright: "#FF5E4D",
  cyanGlow: "#5CE1E6",
  amberGlow: "#FFD166",
  greenSafe: "#38B000",
  greenUi: "#2ECC71",
  dangerRed: "#E63946",
};

/** Compact rounded white cartoon glove (B4 white-glove style lock) */
export const B4Glove: React.FC<{
  x: number;
  y: number;
  angle?: number;
  scale?: number;
  pointing?: boolean;
}> = ({ x, y, angle = 0, scale = 1, pointing = false }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${scale})`}>
      {/* Wrist cuff */}
      <ellipse
        cx={0}
        cy={0}
        rx={12}
        ry={7}
        fill={B4_COLORS.headWhite}
        stroke={B4_COLORS.ink}
        strokeWidth={4}
      />
      {pointing ? (
        <g>
          {/* Palm */}
          <ellipse
            cx={0}
            cy={14}
            rx={15}
            ry={13}
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={4}
          />
          {/* Extended index finger */}
          <rect
            x={-6}
            y={18}
            width={12}
            height={22}
            rx={6}
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={4}
          />
          {/* Thumb */}
          <ellipse
            cx={-14}
            cy={13}
            rx={7}
            ry={5}
            transform="rotate(-25 -14 13)"
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={3.8}
          />
        </g>
      ) : (
        <g>
          {/* Rounded cartoon palm */}
          <path
            d="M -15 4 C -18 18, -12 28, 0 28 C 13 28, 18 18, 14 4 Z"
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {/* Thumb */}
          <ellipse
            cx={-14}
            cy={12}
            rx={8}
            ry={5.5}
            transform="rotate(-28 -14 12)"
            fill={B4_COLORS.headWhite}
            stroke={B4_COLORS.ink}
            strokeWidth={3.8}
          />
          {/* Subtle finger crease lines */}
          <line x1={-4} y1={18} x2={-4} y2={26} stroke={B4_COLORS.ink} strokeWidth={2.8} strokeLinecap="round" />
          <line x1={5} y1={18} x2={5} y2={26} stroke={B4_COLORS.ink} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export type FaceMood =
  | "calm"
  | "tired"
  | "shocked"
  | "panicked"
  | "skeptical"
  | "trusting"
  | "sad"
  | "jawdrop";

export type RoleIdentity = "raka" | "mama" | "scammer" | "suit" | "plain" | "arisan";

export interface StickmanPoseProps {
  x: number;
  y: number;
  scale?: number;
  role?: RoleIdentity;
  mood?: FaceMood;
  facing?: "right" | "left";
  rimColor?: string;
  shadowSide?: "left" | "right";
  headRadius?: number;
  torsoLen?: number;
  /** Shoulder -> Elbow -> Wrist offsets relative to shoulder */
  leftArm?: [number, number, number, number];
  rightArm?: [number, number, number, number];
  /** Pelvis -> Knee -> Foot offsets relative to pelvis */
  leftLeg?: [number, number, number, number];
  rightLeg?: [number, number, number, number];
  pointingRight?: boolean;
  sweat?: boolean;
  headOnly?: boolean;
}

/**
 * B4 Stickman adhering strictly to B4 white-glove anatomy lock:
 * - Round white head + cel shadow crescent + rim light
 * - Single black torso meeting common pelvis with two distinct legs
 * - Coherent shoulder-elbow-wrist segments + attached white cartoon gloves
 */
export const B4Stickman: React.FC<StickmanPoseProps> = ({
  x,
  y,
  scale = 1,
  role = "raka",
  mood = "calm",
  facing = "right",
  rimColor,
  shadowSide = "left",
  headRadius = 56,
  torsoLen = 135,
  leftArm = [-38, 52, -56, 108],
  rightArm = [42, 48, 68, 96],
  leftLeg = [-28, 68, -36, 142],
  rightLeg = [28, 68, 38, 142],
  pointingRight = false,
  sweat = false,
  headOnly = false,
}) => {
  const dir = facing === "right" ? 1 : -1;
  const shoulderY = headRadius + 14;
  const pelvisY = headRadius + torsoLen;

  if (role === "scammer") {
    // Hooded dark silhouette (like B4 portrait threat figure)
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <path
          d="M -95 190 L -72 45 C -75 -45, -42 -92, 0 -95 C 46 -92, 78 -45, 74 45 L 98 190 Z"
          fill="#0B0F17"
          stroke={rimColor || B4_COLORS.dangerRed}
          strokeWidth={4}
        />
        {/* Inner hood shadow */}
        <ellipse cx={8 * dir} cy={-12} rx={42} ry={48} fill="#04060A" />
        {/* Glowing menacing narrow eyes */}
        <path
          d={`M ${-18 + 8 * dir} -18 L ${-4 + 8 * dir} -12 L ${-18 + 8 * dir} -10 Z`}
          fill={rimColor || B4_COLORS.dangerRed}
        />
        <path
          d={`M ${22 + 8 * dir} -18 L ${8 + 8 * dir} -12 L ${22 + 8 * dir} -10 Z`}
          fill={rimColor || B4_COLORS.dangerRed}
        />
      </g>
    );
  }

  const [leX, leY, lwX, lwY] = leftArm;
  const [reX, reY, rwX, rwY] = rightArm;
  const [lkX, lkY, lfX, lfY] = leftLeg;
  const [rkX, rkY, rfX, rfY] = rightLeg;

  const leftGloveAngle = (Math.atan2(lwY - leY, lwX - leX) * 180) / Math.PI - 90;
  const rightGloveAngle = (Math.atan2(rwY - reY, rwX - reX) * 180) / Math.PI - 90;

  const eyeBaseX = 15 * dir;
  const limbRim = rimColor || "#435B7D";

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {!headOnly && (
        <>
          {/* Subtle Rim Contour Under-Stroke so Black Stick Limbs Stay 100% Legible in Dark B4 Scenes */}
          <g
            fill="none"
            stroke={limbRim}
            strokeWidth={17}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55}
          >
            <path d={`M 0 ${shoulderY} L ${leX} ${shoulderY + leY} L ${lwX} ${shoulderY + lwY}`} />
            <path d={`M 0 ${pelvisY} L ${lkX} ${pelvisY + lkY} L ${lfX} ${pelvisY + lfY}`} />
            <path d={`M 0 ${pelvisY} L ${rkX} ${pelvisY + rkY} L ${rfX} ${pelvisY + rfY}`} />
            <line x1={0} y1={headRadius - 2} x2={0} y2={pelvisY} />
            <path d={`M 0 ${shoulderY} L ${reX} ${shoulderY + reY} L ${rwX} ${shoulderY + rwY}`} />
          </g>

          {/* Back Arm */}
          <path
            d={`M 0 ${shoulderY} L ${leX} ${shoulderY + leY} L ${lwX} ${shoulderY + lwY}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <B4Glove x={lwX} y={shoulderY + lwY} angle={leftGloveAngle} scale={0.92} />

          {/* Common Pelvis -> Two Distinct Legs */}
          <path
            d={`M 0 ${pelvisY} L ${lkX} ${pelvisY + lkY} L ${lfX} ${pelvisY + lfY}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={lfX + 8 * dir} cy={pelvisY + lfY + 4} rx={16} ry={7} fill={B4_COLORS.ink} />

          <path
            d={`M 0 ${pelvisY} L ${rkX} ${pelvisY + rkY} L ${rfX} ${pelvisY + rfY}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={rfX + 8 * dir} cy={pelvisY + rfY + 4} rx={16} ry={7} fill={B4_COLORS.ink} />

          {/* Single Coherent Black Stick Torso */}
          <line
            x1={0}
            y1={headRadius - 2}
            x2={0}
            y2={pelvisY}
            stroke={B4_COLORS.ink}
            strokeWidth={13}
            strokeLinecap="round"
          />

          {/* Optional Suit Tie (Scene 4.5 denier) */}
          {role === "suit" && (
            <polygon
              points={`0,${headRadius + 8} -9,${headRadius + 52} 0,${headRadius + 68} 9,${headRadius + 52}`}
              fill={B4_COLORS.dangerRed}
              stroke={B4_COLORS.ink}
              strokeWidth={3}
            />
          )}

          {/* Front Arm */}
          <path
            d={`M 0 ${shoulderY} L ${reX} ${shoulderY + reY} L ${rwX} ${shoulderY + rwY}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <B4Glove
            x={rwX}
            y={shoulderY + rwY}
            angle={rightGloveAngle}
            scale={0.95}
            pointing={pointingRight}
          />
        </>
      )}

      {/* Head Group */}
      <g>
        <defs>
          <clipPath id={`headClip-${x}-${y}-${role}`}>
            <circle cx={0} cy={0} r={headRadius} />
          </clipPath>
        </defs>

        {/* Mama neat back bun */}
        {role === "mama" && (
          <circle
            cx={-headRadius * 0.78 * dir}
            cy={-8}
            r={22}
            fill="#2B3340"
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
          />
        )}
        {role === "arisan" && (
          <circle
            cx={-headRadius * 0.75 * dir}
            cy={-14}
            r={19}
            fill="#4A354B"
            stroke={B4_COLORS.ink}
            strokeWidth={4}
          />
        )}

        {/* Base White Round Head */}
        <circle cx={0} cy={0} r={headRadius} fill={B4_COLORS.headWhite} />

        {/* Cel-shaded Crescent Shadow */}
        <g clipPath={`url(#headClip-${x}-${y}-${role})`}>
          <path
            d={
              shadowSide === "left"
                ? `M ${-headRadius - 10} ${-headRadius - 10} L ${-headRadius * 0.18} ${-headRadius - 10} L ${-headRadius * 0.35} 0 L ${-headRadius * 0.12} ${headRadius + 10} L ${-headRadius - 10} ${headRadius + 10} Z`
                : `M ${headRadius + 10} ${-headRadius - 10} L ${headRadius * 0.18} ${-headRadius - 10} L ${headRadius * 0.35} 0 L ${headRadius * 0.12} ${headRadius + 10} L ${headRadius + 10} ${headRadius + 10} Z`
            }
            fill={B4_COLORS.shadowSlate}
            opacity={0.62}
          />
          {/* Rim highlight from screen glow */}
          {rimColor && (
            <circle
              cx={dir * 8}
              cy={-4}
              r={headRadius - 2}
              fill="none"
              stroke={rimColor}
              strokeWidth={7}
              opacity={0.85}
            />
          )}
        </g>

        {/* Bold Black Ink Head Contour */}
        <circle
          cx={0}
          cy={0}
          r={headRadius}
          fill="none"
          stroke={B4_COLORS.ink}
          strokeWidth={5.5}
        />

        {/* Raka minimal tousled hair tuft */}
        {role === "raka" && (
          <path
            d={`M ${-18 * dir} ${-headRadius + 3} Q ${-6 * dir} ${-headRadius - 22} ${8 * dir} ${-headRadius - 6} Q ${20 * dir} ${-headRadius - 20} ${26 * dir} ${-headRadius + 4}`}
            fill={B4_COLORS.ink}
            stroke={B4_COLORS.ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        )}

        {/* Mama soft hair bang */}
        {role === "mama" && (
          <path
            d={`M ${-headRadius * 0.65} ${-headRadius * 0.55} Q 0 ${-headRadius * 0.95} ${headRadius * 0.68} ${-headRadius * 0.5}`}
            fill="none"
            stroke="#2B3340"
            strokeWidth={10}
            strokeLinecap="round"
          />
        )}

        {/* Facial Expression */}
        <g transform={`translate(${eyeBaseX}, 0)`}>
          {/* Eyes */}
          {mood === "shocked" || mood === "panicked" || mood === "jawdrop" ? (
            <>
              <ellipse cx={-13} cy={-8} rx={8} ry={11} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={3.5} />
              <ellipse cx={13} cy={-8} rx={8} ry={11} fill={B4_COLORS.headWhite} stroke={B4_COLORS.ink} strokeWidth={3.5} />
              <circle cx={-12} cy={-8} r={3.8} fill={B4_COLORS.ink} />
              <circle cx={14} cy={-8} r={3.8} fill={B4_COLORS.ink} />
              {/* Raised brows */}
              <path d="M -22 -24 Q -13 -31 -4 -23" fill="none" stroke={B4_COLORS.ink} strokeWidth={3.2} strokeLinecap="round" />
              <path d="M 4 -23 Q 13 -31 22 -24" fill="none" stroke={B4_COLORS.ink} strokeWidth={3.2} strokeLinecap="round" />
            </>
          ) : mood === "tired" ? (
            <>
              <ellipse cx={-12} cy={-6} rx={5} ry={6} fill={B4_COLORS.ink} />
              <ellipse cx={13} cy={-6} rx={5} ry={6} fill={B4_COLORS.ink} />
              {/* Heavy eyelids + dark eye bags */}
              <line x1={-20} y1={-11} x2={-4} y2={-9} stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
              <line x1={5} y1={-9} x2={21} y2={-11} stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M -18 3 Q -12 7 -6 3" fill="none" stroke="#5C6B82" strokeWidth={2.5} />
              <path d="M 7 3 Q 13 7 19 3" fill="none" stroke="#5C6B82" strokeWidth={2.5} />
            </>
          ) : mood === "skeptical" ? (
            <>
              <ellipse cx={-12} cy={-6} rx={4.5} ry={6.5} fill={B4_COLORS.ink} />
              <ellipse cx={13} cy={-6} rx={4.5} ry={6.5} fill={B4_COLORS.ink} />
              <line x1={-20} y1={-16} x2={-4} y2={-12} stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
              <path d="M 5 -16 Q 13 -22 21 -15" fill="none" stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx={-12} cy={-7} rx={4.8} ry={7.5} fill={B4_COLORS.ink} />
              <ellipse cx={13} cy={-7} rx={4.8} ry={7.5} fill={B4_COLORS.ink} />
              {mood === "sad" && (
                <>
                  <line x1={-20} y1={-16} x2={-5} y2={-20} stroke={B4_COLORS.ink} strokeWidth={3} strokeLinecap="round" />
                  <line x1={6} y1={-20} x2={20} y2={-16} stroke={B4_COLORS.ink} strokeWidth={3} strokeLinecap="round" />
                </>
              )}
            </>
          )}

          {/* Mouth */}
          {mood === "jawdrop" ? (
            <ellipse cx={2} cy={18} rx={11} ry={15} fill="#2B1418" stroke={B4_COLORS.ink} strokeWidth={3.5} />
          ) : mood === "shocked" || mood === "panicked" ? (
            <ellipse cx={2} cy={16} rx={9} ry={10} fill="#2B1418" stroke={B4_COLORS.ink} strokeWidth={3.5} />
          ) : mood === "trusting" ? (
            <path d="M -8 13 Q 2 21 12 13" fill="none" stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
          ) : mood === "tired" || mood === "sad" ? (
            <path d="M -9 18 Q 2 11 12 18" fill="none" stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
          ) : (
            <line x1={-7} y1={15} x2={9} y2={15} stroke={B4_COLORS.ink} strokeWidth={3.5} strokeLinecap="round" />
          )}
        </g>

        {/* Cold Sweat Drop */}
        {sweat && (
          <path
            d={`M ${-28 * dir} -18 Q ${-34 * dir} -4 ${-28 * dir} 2 Q ${-22 * dir} -4 ${-28 * dir} -18 Z`}
            fill="#66E0FF"
            stroke={B4_COLORS.ink}
            strokeWidth={2.5}
          />
        )}
      </g>
    </g>
  );
};

export type AlgoMood = "friendly" | "mysterious" | "innocent" | "warning" | "intense" | "dimming";

/**
 * Algo: Bola cahaya bermata besar (Original character from storyboard)
 * Drawn with B4 cel-shaded stark contrast + luminous aura
 */
export const AlgoOrb: React.FC<{
  x: number;
  y: number;
  radius?: number;
  mood?: AlgoMood;
  lookX?: number;
  lookY?: number;
  opacity?: number;
}> = ({
  x,
  y,
  radius = 82,
  mood = "friendly",
  lookX = 0,
  lookY = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const floatY = Math.sin(frame * 0.1) * 7;
  const pulse = 1 + Math.sin(frame * 0.14) * 0.04;
  const isBlinking = frame % 85 >= 81;

  const coreColor =
    mood === "mysterious" || mood === "warning"
      ? "#FF7A59"
      : mood === "intense"
        ? "#FFE066"
        : mood === "dimming"
          ? "#6C809A"
          : "#67F0F7";

  const midGlow =
    mood === "mysterious" || mood === "warning"
      ? "#E84A38"
      : mood === "intense"
        ? "#F77F00"
        : "#219EBC";

  return (
    <g transform={`translate(${x}, ${y + floatY})`} opacity={opacity}>
      {/* Outer Soft Aura */}
      <circle cx={0} cy={0} r={radius * 1.85 * pulse} fill={midGlow} opacity={mood === "dimming" ? 0.12 : 0.22} />
      <circle cx={0} cy={0} r={radius * 1.35 * pulse} fill={coreColor} opacity={mood === "dimming" ? 0.18 : 0.34} />

      {/* Orbiting Digital Ring */}
      <ellipse
        cx={0}
        cy={0}
        rx={radius * 1.25}
        ry={radius * 0.36}
        transform={`rotate(${-16 + Math.sin(frame * 0.04) * 6})`}
        fill="none"
        stroke={coreColor}
        strokeWidth={3}
        strokeDasharray="18 12"
        opacity={0.7}
      />

      {/* Crisp B4 Outlined Sphere Core */}
      <circle
        cx={0}
        cy={0}
        r={radius}
        fill={coreColor}
        stroke={B4_COLORS.ink}
        strokeWidth={5.5}
      />
      {/* Specular highlight */}
      <ellipse
        cx={-radius * 0.34}
        cy={-radius * 0.38}
        rx={radius * 0.26}
        ry={radius * 0.14}
        transform={`rotate(-32 ${-radius * 0.34} ${-radius * 0.38})`}
        fill="#FFFFFF"
        opacity={0.75}
      />

      {/* Big Expressive Eyes */}
      <g transform={`translate(${lookX * 10}, ${lookY * 8})`}>
        {isBlinking ? (
          <>
            <line x1={-radius * 0.48} y1={-6} x2={-radius * 0.12} y2={-6} stroke={B4_COLORS.ink} strokeWidth={5} strokeLinecap="round" />
            <line x1={radius * 0.12} y1={-6} x2={radius * 0.48} y2={-6} stroke={B4_COLORS.ink} strokeWidth={5} strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Left Big Eye */}
            <ellipse
              cx={-radius * 0.3}
              cy={-8}
              rx={radius * 0.23}
              ry={radius * 0.28}
              fill="#FFFFFF"
              stroke={B4_COLORS.ink}
              strokeWidth={4.5}
            />
            <circle cx={-radius * 0.27 + lookX * 5} cy={-6 + lookY * 4} r={radius * 0.12} fill={B4_COLORS.ink} />
            <circle cx={-radius * 0.32} cy={-14} r={radius * 0.045} fill="#FFFFFF" />

            {/* Right Big Eye */}
            <ellipse
              cx={radius * 0.3}
              cy={-8}
              rx={radius * 0.23}
              ry={radius * 0.28}
              fill="#FFFFFF"
              stroke={B4_COLORS.ink}
              strokeWidth={4.5}
            />
            <circle cx={radius * 0.33 + lookX * 5} cy={-6 + lookY * 4} r={radius * 0.12} fill={B4_COLORS.ink} />
            <circle cx={radius * 0.28} cy={-14} r={radius * 0.045} fill="#FFFFFF" />

            {/* Mysterious / Warning Half-Lids */}
            {(mood === "mysterious" || mood === "warning") && (
              <>
                <path
                  d={`M ${-radius * 0.54} ${-radius * 0.22} L ${-radius * 0.05} ${-radius * 0.12} L ${-radius * 0.05} ${-radius * 0.38} L ${-radius * 0.54} ${-radius * 0.38} Z`}
                  fill={coreColor}
                  stroke={B4_COLORS.ink}
                  strokeWidth={3.5}
                />
                <path
                  d={`M ${radius * 0.05} ${-radius * 0.12} L ${radius * 0.54} ${-radius * 0.22} L ${radius * 0.54} ${-radius * 0.38} L ${radius * 0.05} ${-radius * 0.38} Z`}
                  fill={coreColor}
                  stroke={B4_COLORS.ink}
                  strokeWidth={3.5}
                />
              </>
            )}
          </>
        )}

        {/* Mouth */}
        {mood === "friendly" || mood === "dimming" ? (
          <path
            d={`M ${-radius * 0.22} ${radius * 0.28} Q 0 ${radius * 0.48} ${radius * 0.22} ${radius * 0.28}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        ) : mood === "mysterious" ? (
          <path
            d={`M ${-radius * 0.18} ${radius * 0.32} Q ${radius * 0.08} ${radius * 0.44} ${radius * 0.28} ${radius * 0.22}`}
            fill="none"
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        ) : mood === "innocent" ? (
          <circle cx={0} cy={radius * 0.32} r={radius * 0.08} fill={B4_COLORS.ink} />
        ) : (
          <line
            x1={-radius * 0.2}
            y1={radius * 0.32}
            x2={radius * 0.2}
            y2={radius * 0.32}
            stroke={B4_COLORS.ink}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

/**
 * B4 Landscape Hook Poster Treatment (`b4-hook-v1` for 16:9 1920x1080)
 * Left-side half-shadow scrim fading into right-side story picture,
 * Setup line in Nunito + Whole-payoff block in Anton with 1.035 -> 1.0 settle & coral accent
 */
export const B4PosterHeader: React.FC<{
  localFrame: number;
  setupText: string;
  payoffLine1: string;
  payoffLine2?: string;
  payoffDelayFrames?: number;
  accentColor?: string;
}> = ({
  localFrame,
  setupText,
  payoffLine1,
  payoffLine2,
  payoffDelayFrames = 8,
  accentColor = B4_COLORS.coral,
}) => {
  const setupOpacity = interpolate(localFrame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const setupY = interpolate(localFrame, [0, 6], [-12, 0], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pf = localFrame - payoffDelayFrames;
  const payoffOpacity = interpolate(pf, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const payoffScale = interpolate(pf, [0, 6], [1.035, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineDraw = interpolate(pf, [3, 12], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      {/* Left-side half-shadow scrim fading smoothly into right story illustration */}
      <defs>
        <linearGradient id="b4LeftScrim16x9" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#060A11" stopOpacity={0.97} />
          <stop offset="44%" stopColor="#080E18" stopOpacity={0.92} />
          <stop offset="68%" stopColor="#080E18" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1320} height={1080} fill="url(#b4LeftScrim16x9)" />

      {/* Setup group (Nunito rounded heavy, left-aligned at x=120) */}
      <g transform={`translate(120, ${325 + setupY})`} opacity={setupOpacity}>
        <text
          x={3}
          y={4}
          textAnchor="start"
          fontFamily="B4Nunito, sans-serif"
          fontWeight={800}
          fontSize={40}
          letterSpacing={2}
          fill="#04060A"
        >
          {setupText}
        </text>
        <text
          x={0}
          y={0}
          textAnchor="start"
          fontFamily="B4Nunito, sans-serif"
          fontWeight={800}
          fontSize={40}
          letterSpacing={2}
          fill={B4_COLORS.cream}
        >
          {setupText}
        </text>
      </g>

      {/* Whole Payoff Block (Anton narrow heavy + offset shadow) */}
      <g
        transform={`translate(120, 470) scale(${payoffScale})`}
        opacity={payoffOpacity}
      >
        <text
          x={6}
          y={8}
          textAnchor="start"
          fontFamily="B4Anton, Impact, sans-serif"
          fontSize={114}
          letterSpacing={2}
          fill="#04060A"
        >
          {payoffLine1}
        </text>
        <text
          x={0}
          y={0}
          textAnchor="start"
          fontFamily="B4Anton, Impact, sans-serif"
          fontSize={114}
          letterSpacing={2}
          fill={accentColor}
        >
          {payoffLine1}
        </text>

        {payoffLine2 && (
          <>
            <text
              x={6}
              y={128}
              textAnchor="start"
              fontFamily="B4Anton, Impact, sans-serif"
              fontSize={106}
              letterSpacing={2}
              fill="#04060A"
            >
              {payoffLine2}
            </text>
            <text
              x={0}
              y={120}
              textAnchor="start"
              fontFamily="B4Anton, Impact, sans-serif"
              fontSize={106}
              letterSpacing={2}
              fill={B4_COLORS.cream}
            >
              {payoffLine2}
            </text>
          </>
        )}

        {/* Hand-drawn Coral Accent Underline */}
        <line
          x1={0}
          y1={payoffLine2 ? 162 : 42}
          x2={380 * lineDraw}
          y2={payoffLine2 ? 162 : 42}
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

/**
 * B4 Single-Line Semantic Subtitle Bar (16:9 1920x1080 standard: ~52-56px rounded bold, bottom safe margin)
 */
export const B4CaptionOverlay: React.FC<{
  text: string | null;
  cueStartFrame: number;
}> = ({ text, cueStartFrame }) => {
  const frame = useCurrentFrame();
  if (!text) return null;

  const dt = frame - cueStartFrame;
  const opacity = interpolate(dt, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftY = interpolate(dt, [0, 5], [8, 0], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fontSize = text.length > 48 ? 46 : text.length > 38 ? 50 : 54;

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 54,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        opacity,
        transform: `translate3d(0, ${liftY}px, 0)`,
      }}
    >
      <span
        style={{
          fontFamily: "B4Nunito, sans-serif",
          fontWeight: 800,
          fontSize,
          lineHeight: 1.15,
          whiteSpace: "nowrap",
          color: "#FFFDF7",
          WebkitTextStroke: "9px #12161F",
          paintOrder: "stroke fill",
          textShadow: "0 5px 14px rgba(0, 0, 0, 0.78)",
          letterSpacing: "0.3px",
        }}
      >
        {text}
      </span>
    </div>
  );
};
