import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface WaterProps {
  splashFrame: number;
  splashX: number;
  exitSplashFrame: number;
  exitSplashX: number;
}

export const Water: React.FC<WaterProps> = ({
  splashFrame,
  splashX,
  exitSplashFrame,
  exitSplashX,
}) => {
  const frame = useCurrentFrame();

  // Gentle horizontal wave offset
  const waveShift1 = Math.sin(frame * 0.06) * 20;
  const waveShift2 = Math.cos(frame * 0.05) * 25;

  // Seaweed sway
  const sway1 = Math.sin(frame * 0.05) * 14;
  const sway2 = Math.cos(frame * 0.06) * 12;

  // Expanding ripples helper
  const renderRipple = (triggerFrame: number, x: number, maxR = 65) => {
    const dt = frame - triggerFrame;
    if (dt < 0 || dt > 36) return null;
    const rx = interpolate(dt, [0, 36], [8, maxR]);
    const ry = interpolate(dt, [0, 36], [3, maxR * 0.28]);
    const opacity = interpolate(dt, [0, 36], [0.9, 0]);
    return (
      <g opacity={opacity}>
        <ellipse
          cx={x}
          cy={472}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2.5}
        />
        {dt > 6 && (
          <ellipse
            cx={x}
            cy={472}
            rx={rx * 0.6}
            ry={ry * 0.6}
            fill="none"
            stroke="#E0F7FA"
            strokeWidth={1.8}
          />
        )}
      </g>
    );
  };

  // Water droplets burst helper
  const renderDroplets = (triggerFrame: number, x: number) => {
    const dt = frame - triggerFrame;
    if (dt < 0 || dt > 22) return null;
    const progress = dt / 22;
    const opacity = 1 - progress;
    const drops = [
      { vx: -36, vy: -58 },
      { vx: -16, vy: -75 },
      { vx: 14, vy: -72 },
      { vx: 38, vy: -52 },
    ];
    return (
      <g opacity={opacity}>
        {drops.map((d, idx) => {
          const dx = d.vx * progress;
          const dy = d.vy * progress + 95 * progress * progress;
          return (
            <circle
              key={idx}
              cx={x + dx}
              cy={468 + dy}
              r={4 - progress * 2}
              fill="#E0F7FA"
            />
          );
        })}
      </g>
    );
  };

  // Rising bubbles underwater
  const bubbles = [
    { x: 640, speed: 1.4, offset: 0, r: 5 },
    { x: 780, speed: 1.1, offset: 40, r: 4 },
    { x: 920, speed: 1.6, offset: 85, r: 6 },
    { x: 1080, speed: 1.2, offset: 25, r: 4 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B9EB3" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#1B6B8A" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0E3B52" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Main Water Body */}
      <rect x={0} y={465} width={1280} height={255} fill="url(#waterGrad)" />

      {/* Lakebed */}
      <path
        d="M 0 685 Q 320 665 640 690 Q 960 708 1280 680 L 1280 720 L 0 720 Z"
        fill="#1D3557"
      />

      {/* Swaying Seaweed */}
      <g fill="none" stroke="#2A9D8F" strokeWidth={8} strokeLinecap="round" opacity={0.75}>
        <path d={`M 560 705 Q ${550 + sway1} 645 ${565 + sway1 * 1.2} 595`} />
        <path d={`M 585 708 Q ${595 - sway2} 655 ${580 - sway2} 615`} />
        <path d={`M 980 705 Q ${970 + sway2} 640 ${990 + sway2 * 1.2} 585`} />
        <path d={`M 1010 705 Q ${1020 - sway1} 660 ${1005 - sway1} 620`} />
      </g>

      {/* Underwater Bubbles */}
      {bubbles.map((b, i) => {
        const y = 695 - ((frame * b.speed + b.offset) % 210);
        const wobbleX = b.x + Math.sin(frame * 0.1 + i) * 6;
        return (
          <circle
            key={i}
            cx={wobbleX}
            cy={y}
            r={b.r}
            fill="none"
            stroke="#A8E6CF"
            strokeWidth={1.5}
            opacity={0.55}
          />
        );
      })}

      {/* Surface Waves */}
      <path
        d={`M -60 465 Q ${160 + waveShift1} 455 ${380 + waveShift1} 465 T ${820 + waveShift1} 465 T ${1280 + waveShift1} 465 L 1340 480 L -60 480 Z`}
        fill="#48CAE4"
        opacity={0.45}
      />
      <path
        d={`M -60 472 Q ${200 + waveShift2} 480 ${440 + waveShift2} 472 T ${900 + waveShift2} 472 T ${1340 + waveShift2} 472`}
        fill="none"
        stroke="#ADE8F4"
        strokeWidth={3}
        opacity={0.7}
      />

      {/* Light shimmers on water */}
      {[540, 740, 960, 1120].map((x, idx) => (
        <line
          key={idx}
          x1={x + Math.sin(frame * 0.08 + idx) * 12}
          y1={490 + idx * 14}
          x2={x + 48 + Math.sin(frame * 0.08 + idx) * 12}
          y2={490 + idx * 14}
          stroke="#CAF0F8"
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.35}
        />
      ))}

      {/* Splash Ripples & Droplets */}
      {renderRipple(splashFrame, splashX, 60)}
      {renderDroplets(splashFrame, splashX)}
      {renderRipple(exitSplashFrame, exitSplashX, 85)}
      {renderDroplets(exitSplashFrame, exitSplashX)}
    </g>
  );
};
