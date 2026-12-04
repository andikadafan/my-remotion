import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export const Scenery: React.FC = () => {
  const frame = useCurrentFrame();

  // Slow drifting clouds
  const cloud1X = interpolate(frame, [0, 300], [-180, 1380]);
  const cloud2X = interpolate(frame, [0, 300], [450, 1450]);
  const cloud3X = interpolate(frame, [0, 300], [900, 200]);

  // Birds gliding across the sky
  const bird1X = interpolate(frame, [0, 300], [1350, -120]);
  const bird2X = interpolate(frame, [0, 300], [1420, -50]);
  const birdFlap = Math.sin(frame * 0.25) * 6;

  // Sun gentle pulse
  const sunScale = 1 + Math.sin(frame * 0.04) * 0.03;

  return (
    <g>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#56B4E9" />
          <stop offset="55%" stopColor="#A8E0F7" />
          <stop offset="100%" stopColor="#FCE7B2" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7CC" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FFE066" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFE066" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6BA38E" />
          <stop offset="100%" stopColor="#4B7F6E" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4E9465" />
          <stop offset="100%" stopColor="#2F6B45" />
        </linearGradient>
        <linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9C6644" />
          <stop offset="100%" stopColor="#7F5539" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={1280} height={470} fill="url(#skyGrad)" />

      {/* Sun */}
      <g transform={`translate(980, 115) scale(${sunScale})`}>
        <circle cx={0} cy={0} r={95} fill="url(#sunGlow)" />
        <circle cx={0} cy={0} r={42} fill="#FFF3B0" />
      </g>

      {/* Clouds */}
      <g transform={`translate(${cloud1X}, 85)`} opacity={0.9}>
        <ellipse cx={0} cy={0} rx={55} ry={22} fill="#FFFFFF" />
        <ellipse cx={-30} cy={6} rx={35} ry={18} fill="#FFFFFF" />
        <ellipse cx={35} cy={8} rx={38} ry={16} fill="#FFFFFF" />
      </g>

      <g transform={`translate(${cloud2X}, 145) scale(0.8)`} opacity={0.85}>
        <ellipse cx={0} cy={0} rx={60} ry={22} fill="#FFFFFF" />
        <ellipse cx={-35} cy={6} rx={36} ry={17} fill="#FFFFFF" />
        <ellipse cx={38} cy={7} rx={40} ry={16} fill="#FFFFFF" />
      </g>

      <g transform={`translate(${cloud3X}, 60) scale(0.65)`} opacity={0.75}>
        <ellipse cx={0} cy={0} rx={55} ry={20} fill="#FFFFFF" />
        <ellipse cx={-28} cy={5} rx={32} ry={15} fill="#FFFFFF" />
        <ellipse cx={30} cy={6} rx={35} ry={14} fill="#FFFFFF" />
      </g>

      {/* Distant Birds */}
      <g
        transform={`translate(${bird1X}, 120)`}
        stroke="#3A5A6B"
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      >
        <path d={`M -14 ${birdFlap} Q -7 -8 0 0 Q 7 -8 14 ${birdFlap}`} />
      </g>
      <g
        transform={`translate(${bird2X}, 145) scale(0.8)`}
        stroke="#3A5A6B"
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      >
        <path d={`M -14 ${-birdFlap} Q -7 -8 0 0 Q 7 -8 14 ${-birdFlap}`} />
      </g>

      {/* Distant Hills */}
      <path
        d="M 0 430 Q 220 310 470 380 Q 750 280 1020 370 Q 1160 330 1280 390 L 1280 470 L 0 470 Z"
        fill="url(#hillBack)"
      />
      <path
        d="M 0 440 Q 160 365 360 415 Q 620 355 860 420 Q 1080 370 1280 430 L 1280 470 L 0 470 Z"
        fill="url(#hillFront)"
      />

      {/* Shoreline grass & reeds on the left */}
      <path
        d="M 0 430 Q 140 420 260 465 L 0 465 Z"
        fill="#3A7D44"
      />
      {/* Reeds */}
      <g stroke="#2D6A4F" strokeWidth={4} strokeLinecap="round">
        <line x1={45} y1={455} x2={35} y2={375} />
        <line x1={60} y1={455} x2={65} y2={365} />
        <line x1={75} y1={455} x2={88} y2={385} />
      </g>
      {/* Cattails */}
      <ellipse cx={35} cy={382} rx={5} ry={13} fill="#6F4E37" transform="rotate(-8 35 382)" />
      <ellipse cx={65} cy={372} rx={5} ry={14} fill="#6F4E37" transform="rotate(4 65 372)" />

      {/* Wooden Dock / Pier */}
      {/* Support Posts */}
      <rect x={110} y={445} width={22} height={150} rx={3} fill="#5C3D2E" />
      <rect x={250} y={445} width={22} height={150} rx={3} fill="#5C3D2E" />
      <rect x={390} y={445} width={22} height={150} rx={3} fill="#5C3D2E" />

      {/* Dock Horizontal Beam & Planks */}
      <rect x={0} y={432} width={435} height={24} rx={4} fill="url(#woodGrad)" />
      <rect x={0} y={452} width={435} height={8} fill="#5C3D2E" />
      {/* Plank dividers */}
      {[55, 110, 165, 220, 275, 330, 385].map((x) => (
        <line
          key={x}
          x1={x}
          y1={432}
          x2={x}
          y2={452}
          stroke="#5C3D2E"
          strokeWidth={2}
        />
      ))}

      {/* Bucket on the dock */}
      <g transform="translate(175, 392)">
        <polygon points="4,0 38,0 34,40 8,40" fill="#B8C4CC" stroke="#6C7A89" strokeWidth={2} />
        <ellipse cx={21} cy={0} rx={17} ry={5} fill="#8D99AE" stroke="#6C7A89" strokeWidth={2} />
        <path d="M 4 4 Q 21 -14 38 4" fill="none" stroke="#4A5568" strokeWidth={2.5} />
      </g>

      {/* Tackle box */}
      <g transform="translate(115, 405)">
        <rect x={0} y={0} width={46} height={27} rx={4} fill="#D94E41" stroke="#9B2C2C" strokeWidth={2} />
        <rect x={0} y={0} width={46} height={9} rx={3} fill="#F56565" />
        <rect x={18} y={6} width={10} height={6} rx={1} fill="#F6E05E" />
        <path d="M 14 0 L 14 -6 L 32 -6 L 32 0" fill="none" stroke="#4A5568" strokeWidth={2.5} />
      </g>
    </g>
  );
};
