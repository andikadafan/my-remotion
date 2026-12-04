// "Petir Terbang" (Bigeokjincheolloe) — 83s vertical cartoon 3D story short in Remotion + Three.js.
// Post-processing order (cartoon-3d-short painted look):
//   InkPass -> LensBlur (pre + main) -> ZoomBlur -> BloomEffect (emissive HDR) -> ToneMapping (NEUTRAL) -> GradeEffect (MSAA 4)
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, Effect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { Uniform } from "three";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, SHOTS, SH, layersAt, dofAt, zoomBlurAt, flashAt, TEXT_CUES } from "./story";

export const PETIR_FRAMES = TOTAL;

class ZoomBlur extends Effect {
  constructor() {
    super(
      "ZoomBlur",
      /* glsl */ `
      uniform float strength;
      uniform float gold;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec4 col = inputColor;
        if (strength >= 1e-4) {
          vec2 d = (vec2(0.5) - uv) * strength;
          vec4 acc = vec4(0.0);
          for (int i = 0; i < 12; i++) acc += texture2D(inputBuffer, uv + d * (float(i) / 11.0));
          col = acc / 12.0;
        }
        vec3 lifted = mix(col.rgb, col.rgb * vec3(1.08, 1.01, 0.88) + vec3(0.018, 0.01, 0.0), gold);
        outputColor = vec4(lifted, col.a);
      }`,
      { uniforms: new Map([["strength", new Uniform(0)], ["gold", new Uniform(0)]]) }
    );
  }
}

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; zoom: boolean; dpr?: number; fast?: boolean };
type InputProps = { post?: Partial<PostToggles>; showText?: boolean; muteAudio?: boolean };

const getProps = (): InputProps => (getInputProps() as InputProps) ?? {};
const toggles = (): PostToggles => ({
  ink: true, lens: true, pre: true, bloom: true, grade: true, zoom: true, fast: false,
  ...(getProps().post ?? {}),
});

const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.55,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.62,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fxSeen = new Set<string>();
const fxLog = <T extends object>(name: string, o: T): T => {
  const x = o as unknown as Record<string, unknown>;
  const key = typeof x.render === "function" ? "render" : "update";
  const orig = x[key] as ((...a: unknown[]) => unknown) | undefined;
  x[key] = function (this: unknown, ...a: unknown[]) {
    if (!fxSeen.has(name)) {
      fxSeen.add(name);
      console.log(`[FX] ${name} active`);
    }
    return orig ? orig.apply(this, a) : undefined;
  };
  return o;
};

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);

  const fx = useMemo(() => {
    const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    fxLog("lens", lens.main);
    return {
      ink: fxLog("ink", new InkPass(scene, camera as THREE.PerspectiveCamera)),
      lens,
      zoom: fxLog("zoom", new ZoomBlur()),
      bloom: fxLog("bloom", makeBloom()),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: fxLog("grade", new GradeEffect(GRADES.night, GRADE_STRENGTH.night)),
    };
  }, [camera, scene]);

  useEffect(() => () => fx.ink.dispose(), [fx]);

  const post = useMemo(() => {
    const passes: [boolean, object][] = [
      [on.ink, fx.ink],
      [on.lens && on.pre, fx.lens.pre],
      [on.lens, fx.lens.main],
      [on.zoom, fx.zoom],
      [on.bloom, fx.bloom],
      [true, fx.tone],
      [on.grade, fx.grade],
    ];
    return (
      <EffectComposer multisampling={on.fast ? 0 : 4}>
        {passes.filter(([use]) => use).map(([, o], i) => <primitive key={i} object={o} dispose={null} />)}
      </EffectComposer>
    );
  }, [fx, on]);

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  fx.zoom.uniforms.get("strength")!.value = zoomBlurAt(f);
  fx.zoom.uniforms.get("gold")!.value = id >= SH.s10_ruins ? 1 : 0;

  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  const dpr = getProps().post?.dpr;
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        {...(dpr ? { dpr } : {})}
        shadows="soft"
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 42, near: 0.15, far: 1500 }}
      >
        <Inner id={id} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Storyboard punch text overlay kept cleanly inside the Shorts safe zone (top ~11%) */
const PunchText: React.FC<{ f: number }> = ({ f }) => {
  const cue = TEXT_CUES.find((c) => f >= c.f0 && f < c.f1);
  if (!cue) return null;
  const a = f - cue.f0;
  const b = cue.f1 - f;
  const pop = a < 7 ? 0.65 + 0.35 * (a / 7) + 0.12 * Math.sin((a / 7) * Math.PI) : 1;
  const out = b < 6 ? b / 6 : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: "11%", pointerEvents: "none" }}>
      <div
        style={{
          transform: `scale(${pop * (0.9 + 0.1 * out)})`,
          opacity: Math.min(1, a / 4) * out,
          textAlign: "center",
          maxWidth: "82%",
          fontFamily: "'Arial Black', Impact, 'Noto Sans', sans-serif",
          fontWeight: 900,
          letterSpacing: 3,
          lineHeight: 1.08,
        }}
      >
        <div
          style={{
            fontSize: cue.top.length > 15 ? 72 : 86,
            color: cue.accent ?? "#fff8e8",
            WebkitTextStroke: "5px #241726",
            paintOrder: "stroke fill",
            textShadow: "0 8px 0 #241726, 0 14px 28px rgba(10,6,18,0.65)",
          }}
        >
          {cue.top}
        </div>
        {cue.sub && (
          <div
            style={{
              marginTop: 6,
              fontSize: cue.sub.startsWith("(") ? 46 : 74,
              color: "#fffaf0",
              WebkitTextStroke: "4px #241726",
              paintOrder: "stroke fill",
              textShadow: "0 6px 0 #241726, 0 10px 22px rgba(10,6,18,0.65)",
            }}
          >
            {cue.sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const PetirTerbang: React.FC = () => {
  const f = useCurrentFrame();
  const props = getProps();
  const showText = props.showText !== false;
  const flash = flashAt(f);

  return (
    <AbsoluteFill style={{ background: "#0b1124" }}>
      {layersAt(f).map((l, i) => (
        <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />
      ))}
      {/* Subtle cinematic vignette keeping focus centred */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 74% 62% at 50% 48%, rgba(0,0,0,0) 54%, rgba(12,6,22,0.38) 100%)",
          pointerEvents: "none",
        }}
      />
      {showText && <PunchText f={f} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#fffaf0", opacity: flash, pointerEvents: "none" }} />}
      {!props.muteAudio && <Audio src={staticFile("petir-terbang/audio/mix.mp3")} />}
    </AbsoluteFill>
  );
};
