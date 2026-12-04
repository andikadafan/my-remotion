import React from "react";
import { useCurrentFrame } from "remotion";

interface AnglerProps {
  /** Angle of the rod in degrees (negative = tilted up/back, positive = forward) */
  rodAngle: number;
  /** How much the rod tip bends downward/toward the water (0 to 1) */
  rodBend: number;
  /** Character torso lean angle in degrees */
  bodyLean: number;
  /** Whether the angler is cheering/smiling wide */
  isHappy: boolean;
  /** Whether to show an exclamation mark above head */
  showAlert: boolean;
  /** World coordinates of the bobber/hook end of the line */
  lineEndX: number;
  lineEndY: number;
  /** Whether the line should be shown */
  showLine: boolean;
  /** Bobber position (if in water or flying) */
  bobberX: number;
  bobberY: number;
}

export const Angler: React.FC<AnglerProps> = ({
  rodAngle,
  rodBend,
  bodyLean,
  isHappy,
  showAlert,
  lineEndX,
  lineEndY,
  showLine,
  bobberX,
  bobberY,
}) => {
  const frame = useCurrentFrame();

  // Gentle breathing motion
  const breath = Math.sin(frame * 0.08) * 1.5;
  // Subtle foot swing
  const footSwing = Math.sin(frame * 0.1) * 5;

  // Pivot point for the character on the dock edge
  const hipX = 365;
  const hipY = 418;

  // Rod base (in angler's hands)
  const handOffsetX = 24;
  const handOffsetY = -28;

  // Compute rod tip in world space so the fishing line connects seamlessly!
  const rodLength = 235;
  const rad = ((rodAngle + bodyLean) * Math.PI) / 180;
  const radBody = (bodyLean * Math.PI) / 180;

  // Rotate handOffset around hip
  const handX =
    hipX + handOffsetX * Math.cos(radBody) - handOffsetY * Math.sin(radBody);
  const handY =
    hipY +
    breath +
    handOffsetX * Math.sin(radBody) +
    handOffsetY * Math.cos(radBody);

  // Rod tip without bend
  const straightTipX = handX + Math.cos(rad) * rodLength;
  const straightTipY = handY + Math.sin(rad) * rodLength;

  // Apply bend downward & slightly inward when fish pulls
  const tipX = straightTipX - rodBend * 22;
  const tipY = straightTipY + rodBend * 75;

  // Control point for curved rod
  const ctrlX = handX + Math.cos(rad) * (rodLength * 0.58);
  const ctrlY = handY + Math.sin(rad) * (rodLength * 0.58) + rodBend * 12;

  // Line sag when relaxed vs taut when bent
  const midLineX = (tipX + lineEndX) / 2;
  const sag = (1 - rodBend) * 14;
  const midLineY = (tipY + lineEndY) / 2 + sag;

  return (
    <g>
      {/* Dangling Legs sitting over dock edge */}
      <g strokeLinecap="round">
        {/* Back leg */}
        <path
          d={`M ${hipX + 8} ${hipY + 8} L ${hipX + 26} ${hipY + 22} L ${hipX + 24 + footSwing} ${hipY + 56}`}
          fill="none"
          stroke="#2B4C7E"
          strokeWidth={15}
        />
        {/* Front leg */}
        <path
          d={`M ${hipX + 2} ${hipY + 10} L ${hipX + 22} ${hipY + 25} L ${hipX + 20 - footSwing * 0.6} ${hipY + 58}`}
          fill="none"
          stroke="#3A66A8"
          strokeWidth={15}
        />
        {/* Boots */}
        <ellipse
          cx={hipX + 28 + footSwing}
          cy={hipY + 60}
          rx={10}
          ry={6}
          fill="#5C3D2E"
        />
        <ellipse
          cx={hipX + 24 - footSwing * 0.6}
          cy={hipY + 62}
          rx={10}
          ry={6}
          fill="#7F5539"
        />
      </g>

      {/* Upper Body Group (leans with bodyLean) */}
      <g transform={`translate(${hipX}, ${hipY + breath}) rotate(${bodyLean})`}>
        {/* Torso / Shirt & Fishing Vest */}
        <path
          d="M -16 8 L -14 -45 Q 0 -54 16 -45 L 18 8 Z"
          fill="#E9C46A"
        />
        {/* Vest */}
        <path
          d="M -15 8 L -13 -42 L -4 -42 L -2 8 Z"
          fill="#52796F"
        />
        <path
          d="M 4 -42 L 15 -42 L 17 8 L 4 8 Z"
          fill="#52796F"
        />

        {/* Head */}
        <g transform="translate(2, -68)">
          {/* Neck */}
          <rect x={-6} y={14} width={12} height={12} fill="#F4C095" />
          {/* Face */}
          <circle cx={0} cy={0} r={20} fill="#F4C095" />
          {/* Eye */}
          {isHappy ? (
            <path
              d="M 6 -4 Q 10 -9 14 -4"
              fill="none"
              stroke="#2B2D42"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ) : (
            <circle cx={10} cy={-4} r={2.8} fill="#2B2D42" />
          )}
          {/* Smile */}
          {isHappy ? (
            <path
              d="M 4 5 Q 10 13 16 5 Z"
              fill="#D62828"
              stroke="#2B2D42"
              strokeWidth={1.5}
            />
          ) : (
            <path
              d="M 6 6 Q 11 10 15 6"
              fill="none"
              stroke="#2B2D42"
              strokeWidth={2}
              strokeLinecap="round"
            />
          )}
          {/* Straw Hat */}
          <path d="M -22 -12 Q 0 -38 22 -12 Z" fill="#F4D35E" stroke="#C9A227" strokeWidth={2} />
          <path d="M -19 -14 L 19 -14" stroke="#E07A5F" strokeWidth={4} />
          <ellipse cx={0} cy={-12} rx={30} ry={6} fill="#F4D35E" stroke="#C9A227" strokeWidth={2} />
        </g>

        {/* Arm holding rod */}
        <path
          d={`M 2 -38 L 16 -22 L ${handOffsetX} ${handOffsetY}`}
          fill="none"
          stroke="#E9C46A"
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Hand */}
        <circle cx={handOffsetX} cy={handOffsetY} r={6.5} fill="#F4C095" />
      </g>

      {/* Fishing Rod (world space using computed hand & bent tip) */}
      <path
        d={`M ${handX} ${handY} Q ${ctrlX} ${ctrlY} ${tipX} ${tipY}`}
        fill="none"
        stroke="#4A2C2A"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {/* Reel */}
      <circle cx={handX + Math.cos(rad) * 26} cy={handY + Math.sin(rad) * 26 + 5} r={6} fill="#A0AEC0" stroke="#4A5568" strokeWidth={1.5} />

      {/* Fishing Line */}
      {showLine && (
        <path
          d={`M ${tipX} ${tipY} Q ${midLineX} ${midLineY} ${lineEndX} ${lineEndY}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.8}
          opacity={0.85}
        />
      )}

      {/* Bobber (Pelampung) */}
      {showLine && (
        <g transform={`translate(${bobberX}, ${bobberY})`}>
          <circle cx={0} cy={0} r={7.5} fill="#E63946" />
          <path d="M -7.5 0 A 7.5 7.5 0 0 0 7.5 0 Z" fill="#FFFFFF" />
          <line x1={0} y1={-11} x2={0} y2={-6} stroke="#E63946" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}

      {/* Exclamation Alert (!) when fish bites */}
      {showAlert && (
        <g transform={`translate(${hipX + 18}, ${hipY - 122})`}>
          <circle cx={0} cy={0} r={18} fill="#FFE066" stroke="#E07A5F" strokeWidth={3} />
          <text
            x={0}
            y={7}
            textAnchor="middle"
            fontSize={24}
            fontWeight="bold"
            fill="#D62828"
            fontFamily="sans-serif"
          >
            !
          </text>
        </g>
      )}
    </g>
  );
};
