import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

export const OtisElevatorAnimation: React.FC = () => {
  const frame = useCurrentFrame();

  // Platform Vertical Position & Physics
  // In scene 4 -> 5: at frame 540, rope is cut.
  // Between 540 and 565, platform drops rapidly, then brake clamps at 565!
  const dropProgress = interpolate(frame, [540, 565, 570], [0, 85, 80], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cameraShake =
    frame >= 540 && frame <= 575
      ? Math.sin(frame * 2.5) * interpolate(frame, [540, 565, 575], [8, 15, 0], { extrapolateRight: "clamp" })
      : 0;

  // Camera zoom & pan
  const cameraScale = interpolate(
    frame,
    [0, 150, 330, 480, 540, 570, 750, 900],
    [1.0, 1.1, 1.0, 1.25, 1.35, 1.2, 1.05, 1.0],
    { extrapolateRight: "clamp" }
  );

  // Brake Pawls Outward Engagement
  const brakeEngage = interpolate(frame, [560, 568], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Axe swing
  const axeRotation = interpolate(frame, [510, 538, 545], [-45, 65, 20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Top hat tip in Scene 6
  const hatTip = interpolate(frame, [760, 790, 840], [0, -25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtitle Lines
  let captionText = "";
  let captionSub = "";
  if (frame < 150) {
    captionText = "1854: SEORANG PRIA NEKAT NAIK KE TINGGI 4 LANTAI";
    captionSub = "Lalu menyuruh asistennya menebas tali dengan KAPAK...";
  } else if (frame < 330) {
    captionText = "LIFT SAAT ITU ADALAH 'PETI MATI GANTUNG'";
    captionSub = "Tali tambang sering putus dan penumpang remuk di lantai bawah.";
  } else if (frame < 480) {
    captionText = "ELISHA OTIS MEMBUKTIKANNYA DI DEPAN RIBUAN ORANG";
    captionSub = "New York Crystal Palace Exhibition 1854";
  } else if (frame < 540) {
    captionText = "ASISTEN MENGAYUNKAN KAPAK SEKUAT TENAGA...";
    captionSub = "Tali utama dalam hitungan detik akan tertebas!";
  } else if (frame < 630) {
    captionText = "TALI PUTUS! SANGKAR ANJLOK... LALU BERHENTI MATI!";
    captionSub = "Hanya anjlok 10 cm sebelum terkunci!";
  } else if (frame < 750) {
    captionText = "RAHASIANYA: PER DAUN KERETA KUDA";
    captionSub = "Tanpa tegangan tali, per menghentak keluar menggigit rel gerigi!";
  } else {
    captionText = '"SEMUA AMAN, TUAN-TUAN!"';
    captionSub = "Dan sejak detik itu, gedung pencakar langit lahir ke dunia.";
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0d1117",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        color: "#ffffff",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* Background Architectural Atmosphere */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, #1e293b 0%, #0a0d14 100%)",
          opacity: 0.9,
        }}
      />

      {/* Decorative Victorian Grid & Lattice */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.15,
        }}
      >
        <defs>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#60a5fa" strokeWidth="1" />
            <path d="M 0 0 L 80 80 M 80 0 L 0 80" fill="none" stroke="#3b82f6" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Main 3D Animation Viewport */}
      <div
        style={{
          position: "absolute",
          top: "12%",
          width: "100%",
          height: "70%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${cameraScale}) translateY(${cameraShake}px)`,
          transition: "transform 0.05s ease-out",
        }}
      >
        {/* Elevator Shaft Structure */}
        <div
          style={{
            position: "relative",
            width: 440,
            height: 900,
            borderLeft: "14px solid #475569",
            borderRight: "14px solid #475569",
            boxShadow: "0 0 50px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Jagged Ratchet Teeth on Guide Rails */}
          <div
            style={{
              position: "absolute",
              left: -32,
              top: 0,
              bottom: 0,
              width: 18,
              backgroundImage:
                "linear-gradient(45deg, #64748b 25%, transparent 25%), linear-gradient(-45deg, #64748b 25%, transparent 25%)",
              backgroundSize: "18px 24px",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -32,
              top: 0,
              bottom: 0,
              width: 18,
              backgroundImage:
                "linear-gradient(135deg, #64748b 25%, transparent 25%), linear-gradient(-135deg, #64748b 25%, transparent 25%)",
              backgroundSize: "18px 24px",
            }}
          />

          {/* Hoisting Cable */}
          <div
            style={{
              position: "absolute",
              top: 0,
              width: 12,
              height: 380 + (frame < 540 ? 0 : 40),
              backgroundColor: frame >= 540 ? "transparent" : "#d97706",
              boxShadow: "0 0 10px rgba(217, 119, 6, 0.6)",
              backgroundImage: "repeating-linear-gradient(45deg, #b45309, #b45309 6px, #f59e0b 6px, #f59e0b 12px)",
              zIndex: 5,
            }}
          >
            {/* Cut / Snap Spark Particles */}
            {frame >= 538 && frame <= 560 && (
              <div
                style={{
                  position: "absolute",
                  bottom: -20,
                  left: -30,
                  width: 70,
                  height: 70,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #fef08a 0%, #f97316 60%, transparent 80%)",
                  filter: "blur(2px)",
                  animation: "pulse 0.1s infinite",
                }}
              />
            )}
          </div>

          {/* The Axe Assistant (Scene 4: f480 - f560) */}
          {frame >= 480 && frame <= 580 && (
            <div
              style={{
                position: "absolute",
                top: 320,
                right: 50,
                zIndex: 20,
                transform: `rotate(${axeRotation}deg)`,
                transformOrigin: "bottom right",
              }}
            >
              {/* Wooden Handle */}
              <div
                style={{
                  width: 12,
                  height: 120,
                  backgroundColor: "#78350f",
                  borderRadius: 4,
                  position: "relative",
                }}
              >
                {/* Steel Axe Head */}
                <div
                  style={{
                    position: "absolute",
                    top: -10,
                    left: -36,
                    width: 48,
                    height: 40,
                    backgroundColor: "#e2e8f0",
                    clipPath: "polygon(0 0, 100% 20%, 100% 80%, 0 100%)",
                    boxShadow: "0 0 12px rgba(255,255,255,0.8)",
                  }}
                />
              </div>
            </div>
          )}

          {/* Elevator Platform Frame */}
          <div
            style={{
              position: "absolute",
              top: 380 + dropProgress,
              width: 380,
              height: 280,
              border: "10px solid #b45309",
              borderRadius: 6,
              background: "rgba(15, 23, 42, 0.4)",
              boxShadow: "0 20px 40px rgba(0,0,0,0.7)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              zIndex: 10,
            }}
          >
            {/* Top Beam with Leaf Spring Mechanism */}
            <div
              style={{
                width: "100%",
                height: 24,
                backgroundColor: "#78350f",
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {/* Leaf Spring (curves when tensioned, flattens when released) */}
              <div
                style={{
                  position: "absolute",
                  top: -8,
                  width: 220,
                  height: 14,
                  backgroundColor: "#64748b",
                  borderRadius: frame < 540 ? "50% 50% 0 0" : "2px",
                  transition: "all 0.1s ease-out",
                  border: "2px solid #334155",
                }}
              />

              {/* Safety Brake Pawls (Shoots Outward) */}
              <div
                style={{
                  position: "absolute",
                  left: -15 - brakeEngage * 22,
                  width: 28,
                  height: 16,
                  backgroundColor: "#f87171",
                  border: "2px solid #991b1b",
                  boxShadow: brakeEngage > 0.5 ? "0 0 15px #ef4444" : "none",
                  borderRadius: "4px 0 0 4px",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: -15 - brakeEngage * 22,
                  width: 28,
                  height: 16,
                  backgroundColor: "#f87171",
                  border: "2px solid #991b1b",
                  boxShadow: brakeEngage > 0.5 ? "0 0 15px #ef4444" : "none",
                  borderRadius: "0 4px 4px 0",
                }}
              />
            </div>

            {/* Elisha Otis Character Figure */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                position: "relative",
                marginTop: 20,
              }}
            >
              {/* Top Hat */}
              <div
                style={{
                  width: 44,
                  height: 48,
                  backgroundColor: "#18181b",
                  borderRadius: "4px 4px 0 0",
                  position: "relative",
                  transform: `rotate(${hatTip}deg)`,
                  transformOrigin: "bottom center",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.5)",
                }}
              >
                {/* Hat Brim */}
                <div
                  style={{
                    position: "absolute",
                    bottom: -4,
                    left: -12,
                    width: 68,
                    height: 8,
                    backgroundColor: "#09090b",
                    borderRadius: 4,
                  }}
                />
              </div>

              {/* Head / Face */}
              <div
                style={{
                  width: 48,
                  height: 52,
                  backgroundColor: "#fed7aa",
                  borderRadius: "50%",
                  marginTop: 6,
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {/* Beard / Mustache */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 4,
                    width: 38,
                    height: 20,
                    backgroundColor: "#71717a",
                    borderRadius: "0 0 20px 20px",
                  }}
                />
                {/* Eyes */}
                <div
                  style={{
                    position: "absolute",
                    top: 18,
                    width: 30,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ width: 6, height: 6, backgroundColor: "#09090b", borderRadius: "50%" }} />
                  <div style={{ width: 6, height: 6, backgroundColor: "#09090b", borderRadius: "50%" }} />
                </div>
              </div>

              {/* Victorian Formal Suit & Bowtie */}
              <div
                style={{
                  width: 80,
                  height: 95,
                  backgroundColor: "#1e1b4b",
                  borderRadius: "12px 12px 0 0",
                  marginTop: 4,
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div style={{ width: 14, height: 14, backgroundColor: "#dc2626", transform: "rotate(45deg)", marginTop: 8 }} />
              </div>
            </div>

            {/* Platform Floor Planks */}
            <div
              style={{
                width: "100%",
                height: 20,
                backgroundColor: "#78350f",
                backgroundImage: "repeating-linear-gradient(90deg, #92400e, #92400e 28px, #78350f 28px, #78350f 32px)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Top Header Badge */}
      <div
        style={{
          marginTop: 60,
          zIndex: 30,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "#dc2626",
            padding: "8px 24px",
            borderRadius: 30,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 2,
            boxShadow: "0 10px 25px rgba(220, 38, 38, 0.5)",
          }}
        >
          SEJARAH TEKNIK 1854
        </div>
        <div
          style={{
            fontSize: 42,
            fontWeight: 900,
            marginTop: 12,
            letterSpacing: 1,
            textShadow: "0 4px 20px rgba(0,0,0,0.9)",
            color: "#f8fafc",
          }}
        >
          PENEMUAN REM LIFT PERTAMA
        </div>
      </div>

      {/* Bottom Subtitle / Captions (Shorts Safe Zone) */}
      <div
        style={{
          marginBottom: 100,
          width: "90%",
          padding: "24px 32px",
          backgroundColor: "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(12px)",
          borderRadius: 24,
          border: "2px solid rgba(255,255,255,0.15)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
          zIndex: 40,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: "#facc15",
            letterSpacing: 0.5,
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          {captionText}
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 500,
            color: "#e2e8f0",
            lineHeight: 1.3,
          }}
        >
          {captionSub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
