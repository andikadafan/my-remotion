import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Angler } from "./components/Angler";
import { Fish } from "./components/Fish";
import { Scenery } from "./components/Scenery";
import { Water } from "./components/Water";

export const FishingAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Angler & Rod Motion
  let rodAngle = -30;
  let bodyLean = 0;
  let rodBend = 0;

  if (frame < 18) {
    // Wind up back
    rodAngle = interpolate(frame, [0, 18], [-30, -72], {
      easing: Easing.out(Easing.quad),
      extrapolateRight: "clamp",
    });
    bodyLean = interpolate(frame, [0, 18], [0, -10], {
      extrapolateRight: "clamp",
    });
  } else if (frame < 32) {
    // Cast forward
    rodAngle = interpolate(frame, [18, 30], [-72, -14], {
      easing: Easing.out(Easing.cubic),
      extrapolateRight: "clamp",
    });
    bodyLean = interpolate(frame, [18, 30], [-10, 10], {
      extrapolateRight: "clamp",
    });
  } else if (frame < 55) {
    // Settle to relaxed waiting posture
    rodAngle = interpolate(frame, [32, 55], [-14, -28], {
      extrapolateRight: "clamp",
    });
    bodyLean = interpolate(frame, [32, 55], [10, 2], {
      extrapolateRight: "clamp",
    });
  } else if (frame < 160) {
    // Relaxed waiting with tiny idle sway
    rodAngle = -28 + Math.sin(frame * 0.05) * 1.5;
    bodyLean = 2 + Math.sin(frame * 0.05) * 1;
  } else if (frame < 195) {
    // Fish pulls! Lean back and bend rod
    rodAngle = interpolate(frame, [160, 185], [-28, -52], {
      extrapolateRight: "clamp",
    });
    bodyLean = interpolate(frame, [160, 185], [2, -15], {
      extrapolateRight: "clamp",
    });
    rodBend =
      interpolate(frame, [160, 175], [0, 0.85], {
        extrapolateRight: "clamp",
      }) +
      Math.sin(frame * 0.8) * 0.1;
  } else if (frame < 245) {
    // Yank up and reel in!
    rodAngle = interpolate(frame, [195, 220], [-52, -64], {
      easing: Easing.out(Easing.back(1.2)),
      extrapolateRight: "clamp",
    });
    bodyLean = interpolate(frame, [195, 225], [-15, -6], {
      extrapolateRight: "clamp",
    });
    rodBend = interpolate(frame, [195, 235], [0.8, 0.35], {
      extrapolateRight: "clamp",
    });
  } else {
    // Holding up the catch proudly
    rodAngle = -56 + Math.sin(frame * 0.08) * 1.5;
    bodyLean = -5;
    rodBend = 0.25;
  }

  // 2. Bobber & Line End Position
  const waterTargetX = 800;
  const waterSurfaceY = 470;

  let bobberX = 610;
  let bobberY = 310;
  const showLine = frame >= 24;

  if (frame >= 24 && frame < 42) {
    // Flying arc to water
    const t = interpolate(frame, [24, 42], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    bobberX = interpolate(t, [0, 1], [610, waterTargetX]);
    bobberY = interpolate(t, [0, 1], [310, waterSurfaceY]) - Math.sin(t * Math.PI) * 110;
  } else if (frame >= 42 && frame < 135) {
    // Floating gently
    bobberX = waterTargetX + Math.sin(frame * 0.06) * 3;
    bobberY = waterSurfaceY + Math.sin(frame * 0.14) * 3;
  } else if (frame >= 135 && frame < 160) {
    // Nibbles! Two quick dips
    const nibble = Math.sin((frame - 135) * 0.5) * 8;
    bobberX = waterTargetX + Math.sin(frame * 0.2) * 4;
    bobberY = waterSurfaceY + Math.max(0, nibble);
  } else if (frame >= 160 && frame < 198) {
    // Pulled underwater!
    bobberX = waterTargetX + Math.sin(frame * 0.6) * 8;
    bobberY = interpolate(frame, [160, 172], [waterSurfaceY, 492], {
      extrapolateRight: "clamp",
    });
  } else if (frame >= 198 && frame < 245) {
    // Pulled out of water toward angler
    const t = interpolate(frame, [198, 245], [0, 1], {
      easing: Easing.out(Easing.cubic),
      extrapolateRight: "clamp",
    });
    bobberX = interpolate(t, [0, 1], [waterTargetX, 510]);
    bobberY = interpolate(t, [0, 1], [470, 345]) - Math.sin(t * Math.PI) * 110;
  } else if (frame >= 245) {
    bobberX = 510 + Math.sin(frame * 0.1) * 4;
    bobberY = 345;
  }

  // Line end goes slightly below the bobber (hook), or to the fish when caught
  let lineEndX = bobberX;
  let lineEndY = frame >= 42 && frame < 198 ? bobberY + 46 : bobberY + 25;

  // 3. Fish Animation
  let fishX = 1320;
  let fishY = 535;
  let fishRot = 0;
  let fishOpacity = 0;

  if (frame >= 55 && frame < 135) {
    // Swimming in from the right toward the hook
    fishOpacity = 1;
    fishX = interpolate(frame, [55, 125], [1320, waterTargetX + 28], {
      easing: Easing.out(Easing.quad),
      extrapolateRight: "clamp",
    });
    fishY = 535 + Math.sin(frame * 0.12) * 8;
    fishRot = Math.sin(frame * 0.12) * 4;
  } else if (frame >= 135 && frame < 198) {
    // Nibbling and biting the hook
    fishOpacity = 1;
    fishX = waterTargetX + 12 + Math.sin(frame * 0.5) * 6;
    fishY = bobberY + 48;
    fishRot = frame >= 160 ? -18 + Math.sin(frame * 0.7) * 10 : -8;
  } else if (frame >= 198 && frame < 245) {
    // Jumping out in a big arc!
    fishOpacity = 1;
    const t = interpolate(frame, [198, 245], [0, 1], {
      extrapolateRight: "clamp",
    });
    fishX = interpolate(t, [0, 1], [waterTargetX, 510]);
    fishY = interpolate(t, [0, 1], [510, 382]) - Math.sin(t * Math.PI) * 165;
    fishRot = interpolate(t, [0, 0.5, 1], [-55, 0, 75]);
    lineEndX = fishX;
    lineEndY = fishY - 10;
  } else if (frame >= 245) {
    // Hanging on the line
    fishOpacity = 1;
    fishX = 510 + Math.sin(frame * 0.1) * 4;
    fishY = 385;
    fishRot = 82 + Math.sin(frame * 0.12) * 6;
    lineEndX = fishX;
    lineEndY = fishY - 22;
  }

  const showAlert = frame >= 142 && frame < 192;
  const isHappy = frame >= 225;

  // Celebration badge & sparkles after catch
  const badgeScale =
    frame >= 242
      ? spring({
          frame: frame - 242,
          fps,
          config: { damping: 12, stiffness: 140 },
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#56B4E9" }}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <Scenery />

        {/* Water & Underwater */}
        <Water
          splashFrame={42}
          splashX={waterTargetX}
          exitSplashFrame={198}
          exitSplashX={waterTargetX}
        />

        {/* Fish (underwater or jumping) */}
        <Fish
          x={fishX}
          y={fishY}
          rotation={fishRot}
          scale={1.15}
          opacity={fishOpacity}
        />

        {/* Angler, Rod, Line & Bobber */}
        <Angler
          rodAngle={rodAngle}
          rodBend={rodBend}
          bodyLean={bodyLean}
          isHappy={isHappy}
          showAlert={showAlert}
          lineEndX={lineEndX}
          lineEndY={lineEndY}
          showLine={showLine}
          bobberX={bobberX}
          bobberY={bobberY}
        />

        {/* Sparkles around caught fish */}
        {frame >= 245 && (
          <g
            transform={`translate(510, 380) scale(${badgeScale})`}
            fill="#FFE066"
          >
            {[
              { x: -55, y: -35 },
              { x: 52, y: -25 },
              { x: -45, y: 40 },
              { x: 48, y: 38 },
            ].map((sp, i) => {
              const pulse = 0.7 + Math.sin(frame * 0.25 + i) * 0.3;
              return (
                <path
                  key={i}
                  d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
                  transform={`translate(${sp.x}, ${sp.y}) scale(${pulse})`}
                />
              );
            })}
          </g>
        )}

        {/* Catch Badge */}
        {frame >= 242 && (
          <g transform={`translate(640, 120) scale(${badgeScale})`}>
            <rect
              x={-165}
              y={-34}
              width={330}
              height={68}
              rx={34}
              fill="#FFFFFF"
              stroke="#F77F00"
              strokeWidth={4}
            />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fontSize={30}
              fontWeight="bold"
              fill="#1D3557"
              fontFamily="sans-serif"
            >
              Strike! Dapat Ikan!
            </text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
