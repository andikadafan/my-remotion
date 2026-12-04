import React from "react";
import { useCurrentFrame } from "remotion";

interface FishProps {
  x: number;
  y: number;
  rotation: number;
  scale?: number;
  flipX?: boolean;
  opacity?: number;
}

export const Fish: React.FC<FishProps> = ({
  x,
  y,
  rotation,
  scale = 1,
  flipX = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const tailWag = Math.sin(frame * 0.45) * 14;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${flipX ? -scale : scale}, ${scale})`}
      opacity={opacity}
    >
      {/* Tail Fin */}
      <g transform={`translate(26, 0) rotate(${tailWag})`}>
        <polygon points="0,0 20,-14 16,0 20,14" fill="#F77F00" />
      </g>

      {/* Top Dorsal Fin */}
      <path d="M -8 -14 Q 4 -28 16 -12 Z" fill="#F77F00" />

      {/* Body */}
      <ellipse cx={0} cy={0} rx={28} ry={16} fill="#FCBF49" />
      {/* Stripes */}
      <path d="M -6 -14 Q -2 0 -6 14" stroke="#F77F00" strokeWidth={4} fill="none" />
      <path d="M 8 -14 Q 12 0 8 14" stroke="#F77F00" strokeWidth={4} fill="none" />

      {/* Belly highlight */}
      <ellipse cx={-4} cy={6} rx={16} ry={6} fill="#FFE8A3" opacity={0.7} />

      {/* Side Fin */}
      <path d="M 0 3 Q 10 12 14 4 Z" fill="#F77F00" />

      {/* Eye */}
      <circle cx={-15} cy={-4} r={4.2} fill="#FFFFFF" />
      <circle cx={-16} cy={-4} r={2.2} fill="#1D3557" />
    </g>
  );
};
