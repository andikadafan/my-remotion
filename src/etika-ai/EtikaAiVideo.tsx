import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { B4CaptionOverlay } from "./components/B4Primitives";
import { ensureB4Fonts } from "./fonts";
import { Ch2AndCh3 } from "./scenes/Ch2AndCh3";
import { Ch4AndCh5 } from "./scenes/Ch4AndCh5";
import { IntroAndCh1 } from "./scenes/IntroAndCh1";
import { CAPTIONS } from "./timeline";

export const EtikaAiVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  useEffect(() => {
    ensureB4Fonts();
  }, []);

  const activeCue = useMemo(() => {
    for (let i = 0; i < CAPTIONS.length; i++) {
      const c = CAPTIONS[i];
      if (t >= c.startSec && t <= c.endSec) {
        return c;
      }
    }
    return null;
  }, [t]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#080C13" }}>
      {/* Original User Voice-Over (native speed 1.00x, frame 0 onset) */}
      <Audio src={staticFile("voiceover.mp3")} volume={1} />

      {/* Story-led B4 BGM + CC0 SFX + 0.5s Twist Drops */}
      <Audio src={staticFile("audio/sfx-bgm-stem.mp3")} volume={1} />

      {/* 16:9 B4 Outlined 2D Widescreen Story Canvas */}
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        {t < 96.5 ? (
          <IntroAndCh1 t={t} frame={frame} />
        ) : t < 237.85 ? (
          <Ch2AndCh3 t={t} frame={frame} />
        ) : (
          <Ch4AndCh5 t={t} frame={frame} />
        )}
      </svg>

      {/* Single-Line Semantic B4 Subtitle Bar */}
      <B4CaptionOverlay
        text={activeCue ? activeCue.text : null}
        cueStartFrame={activeCue ? Math.round(activeCue.startSec * fps) : 0}
      />
    </AbsoluteFill>
  );
};
