// Unified Three.js scene for "Petir Terbang" (Bigeokjincheolloe):
// Sky dome (night moon / golden dawn), stars, painted clouds, dynamic warm practical point lights
// (forge hearth, campfire flicker, macro spiral ember, explosion flash), static sets, hero 3D bomb,
// 6x X-Ray cutaway with animated spiral fuse, and cast billboard pool.
import * as THREE from "three";
import { V, Ray } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { buildSets, SetsParts } from "./sets";
import {
  FPS, SHOTS, SH, EV, ShotDef, camAt, bombWorldAt, fuseProgressAt,
} from "./story";
import { CAMP_FIRE, FORGE_HEARTH, CUT_CENTER, CAMP_BOMB_STOP } from "./layout";

const discTex = () => ctex("moonDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 56, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

const haloTex = () => ctex("moonHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.52 * Math.exp(-((u / 0.25) ** 2)) + 0.32 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
    im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const starTex = () => ctex("nightStars", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 320; i++) {
    const a = 0.35 + r() * 0.65;
    g.fillStyle = `rgba(235,242,255,${a.toFixed(2)})`;
    g.beginPath(); g.arc(r() * 1024, r() * 512, 0.9 + r() * 1.7, 0, 7); g.fill();
  }
});

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a; f < s.b; f += 15) {
    const c = camAt(s.id, f), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = Math.min(fw.length(), 40);
    if (len < 0.01) continue;
    fw.normalize();
    out.push({ o, d: fw, len, core: true });
  }
  return out;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private warmLight: THREE.PointLight;
  private fillLight: THREE.PointLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private stars: THREE.Mesh;
  private fog = new THREE.Fog("#141c3c", 16, 160);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private parts: SetsParts;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() },
        c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() },
        c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    const st = starTex(); st.wrapS = THREE.RepeatWrapping; st.repeat.set(4, 1);
    this.stars = new THREE.Mesh(
      new THREE.SphereGeometry(1000, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide })
    );
    this.stars.renderOrder = -0.8; this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
    R.add(this.stars);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(4.5, 4.2, 3.6), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 4;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#3a4a80", "#2a2440", 0.55);
    this.sun = new THREE.DirectionalLight("#c8d6ff", 1.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    // Warm practical light (moves per set: campfire, forge hearth, fuse ember, or explosion!)
    this.warmLight = new THREE.PointLight("#ff9438", 3.5, 22, 1.5);
    this.fillLight = new THREE.PointLight("#ffbe78", 1.2, 16, 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.warmLight, this.fillLight);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3, d = 580 + (i % 3) * 60;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.night[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false })
      );
      const w = 140 + (i % 4) * 32;
      m.position.set(Math.cos(a) * d, 115 + (i % 4) * 36, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }

    this.parts = buildSets(R, sightLines());
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 5) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS;
    const s = SHOTS[id - 1];
    const L = LIGHTS[s.light];
    const K = LOOK[s.light];
    const night = s.light === "night";

    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.look);
    cam.rotateZ(c.roll);
    cam.fov = c.fov;
    cam.near = 0.15;
    cam.far = 1500;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    cam.layers.enable(NOINK);

    const focus = V(...c.look);
    const dist = cam.position.distanceTo(focus);

    // ---- Lighting & Two-Tone Uniforms ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;

    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 8, 10, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 420;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;
    TONE.uPool.value.set(0, 0, 0, 0);

    // Warm lift for forge interior, campfire clearing, and crisp bright X-ray cutaway!
    if (s.set === "forge") {
      TONE.uLitCol.value.set(1.18, 0.86, 0.56);
      TONE.uShadeCol.value.set(0.28, 0.20, 0.24);
      TONE.uShadeLift.value.set(0.08, 0.055, 0.045);
      this.warmLight.position.set(FORGE_HEARTH[0] + 1.5, 2.2, FORGE_HEARTH[2] + 1.8);
      this.warmLight.intensity = 4.2 + 0.4 * Math.sin(t * 8);
      this.fillLight.position.set(c.pos[0], c.pos[1] + 0.8, c.pos[2] - 0.5);
      this.fillLight.intensity = 1.6;
    } else if (s.set === "cutaway") {
      // Clean, crisp educational lighting on the 3D X-Ray cutaway + warm ember glow!
      TONE.uLitCol.value.set(1.32, 1.24, 1.15);
      TONE.uShadeCol.value.set(0.28, 0.30, 0.42);
      TONE.uShadeLift.value.set(0.09, 0.08, 0.12);
      const emberLocal = this.parts.updateFuse(fuseProgressAt(f), f);
      this.warmLight.position.set(CUT_CENTER[0] + emberLocal.x, CUT_CENTER[1] + emberLocal.y, CUT_CENTER[2] + emberLocal.z + 0.5);
      this.warmLight.intensity = 5.0 + 0.8 * Math.sin(t * 14);
      this.fillLight.position.set(CUT_CENTER[0] - 1.5, CUT_CENTER[1] + 1.8, CUT_CENTER[2] + 3.2);
      this.fillLight.intensity = 2.2;
    } else if (id === SH.s9_boom) {
      TONE.uLitCol.value.set(2.0, 1.15, 0.48);
      TONE.uShadeCol.value.set(0.35, 0.18, 0.15);
      this.warmLight.position.set(CAMP_BOMB_STOP[0], 3.0, CAMP_BOMB_STOP[2]);
      this.warmLight.intensity = 14.0;
      this.fillLight.intensity = 0;
    } else if (s.set === "camp" && night) {
      // Night camp illuminated warmly by the campfire + cool moonlight!
      TONE.uLitCol.value.set(0.75, 0.58, 0.65);
      TONE.uShadeCol.value.set(0.14, 0.14, 0.26);
      TONE.uShadeLift.value.set(0.055, 0.045, 0.075);
      this.warmLight.position.set(CAMP_FIRE[0], 1.4, CAMP_FIRE[2]);
      this.warmLight.intensity = 4.6 + 0.5 * Math.sin(t * 9.5);
      this.fillLight.position.set(c.pos[0], c.pos[1] + 1.0, c.pos[2] + 1.0);
      this.fillLight.intensity = 0.8;
    } else {
      // Night fortress aerial or golden dawn!
      if (night) {
        TONE.uLitCol.value.set(0.42, 0.48, 0.78);
        TONE.uShadeCol.value.set(0.10, 0.11, 0.22);
        TONE.uShadeLift.value.set(0.035, 0.04, 0.08);
      }
      this.warmLight.intensity = 0;
      this.fillLight.intensity = 0;
    }

    // Character card shading uniforms (bright enough to read vividly on mobile even at night!)
    if (night) {
      CHAR.uCharTint.value.set(0.88, 0.86, 0.98);
      if (s.set === "forge" || s.set === "camp") CHAR.uCharTint.value.set(1.02, 0.90, 0.80);
      CHAR.uCharShade.value = 0.82;
    } else {
      CHAR.uCharTint.value.set(...L.charTint);
      CHAR.uCharShade.value = L.charShade;
    }
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    // ---- Sky, Stars, Sun/Moon, Fog, Clouds ----
    const sk = K.sky;
    const u = this.skyMat.uniforms;
    sk.c.forEach((col, i) => untone(col, u[`c${i}`].value));
    u.e.value.set(
      THREE.MathUtils.degToRad(sk.e[1]),
      THREE.MathUtils.degToRad(sk.e[2]),
      THREE.MathUtils.degToRad(sk.e[3]),
      THREE.MathUtils.degToRad(sk.e[4])
    );
    this.sky.position.copy(cam.position);
    this.stars.position.copy(cam.position);
    this.stars.visible = night && s.set !== "cutaway";

    const showDisc = s.set !== "forge" && s.set !== "cutaway";
    this.sunDisc.visible = showDisc;
    this.sunHalo.visible = showDisc;
    if (showDisc) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunHalo.position.copy(cam.position).addScaledVector(sunDir, 880);
      this.sunDisc.scale.setScalar(night ? 52 : 76);
      this.sunHalo.scale.setScalar(night ? 180 : 320);
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(night ? "#eef4ff" : "#ffcf8c").multiplyScalar(night ? 1.8 : 2.8);
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(night ? "#8ea8e8" : "#ffae62");
    }

    if (s.set === "cutaway" || s.set === "forge") {
      scene.fog = null;
    } else {
      this.fog.color.set(L.fog);
      this.fog.near = L.fogNear;
      this.fog.far = L.fogFar;
      scene.fog = this.fog;
    }

    const cm = this.cloudMaps[s.light];
    this.clouds.forEach((m, i) => {
      m.visible = s.set !== "forge" && s.set !== "cutaway";
      (m.material as THREE.MeshBasicMaterial).map = cm[i % 4];
      m.lookAt(cam.position);
    });

    // ---- Dynamic World Parts: Hero Bomb, Cutaway, Ruins vs Intact, Explosion, Swaying Banners ----
    const bState = bombWorldAt(id, f);
    this.parts.heroBomb.visible = bState.visible;
    this.parts.heroBomb.position.set(...bState.pos);
    this.parts.heroBomb.rotation.set(bState.rotX, 0.35, 0);
    this.parts.heroFuseSpark.visible = bState.lit;
    if (bState.lit) this.parts.heroFuseSpark.scale.setScalar(0.85 + 0.35 * Math.sin(f * 2.1));

    this.parts.cutawayGroup.visible = s.set === "cutaway";
    const postBoom = id === SH.s10_ruins || id === SH.s10_dawn || (id === SH.s9_boom && f >= EV.S9_BOOM + 12);
    this.parts.campIntact.visible = !postBoom;
    this.parts.campRuins.visible = postBoom;
    this.parts.updateBoom(id === SH.s9_boom ? f - EV.S9_BOOM : -1);

    // Gentle wind wave on samurai war banners
    this.parts.banners.forEach((bn, i) => {
      bn.rotation.y = Math.sin(t * 2.8 + i * 1.4) * 0.22;
      bn.rotation.z = Math.sin(t * 2.1 + i) * 0.06;
    });

    // ---- Stage & Render 2D Cartoon Cast + Effect Cards ----
    const staged = stage(id, f, this.parts.torchPositions, this.parts.lanternPositions);
    for (let i = 0; i < staged.actors.length; i++) {
      const pl = staged.actors[i];
      const a = this.actor(i);
      a.r = this.pool.req(pl.key, 600, 1000, 1, pl.draw);
      a.mesh.visible = true;
      a.mesh.position.set(pl.x, pl.y, pl.z);
      const sc = pl.scale ?? 1;
      a.mesh.scale.set((pl.mirror ? -1 : 1) * sc, sc * (pl.sy ?? 1), 1);
      // Yaw-only billboard facing camera (classic cartoon-3d-short look!)
      const yaw = Math.atan2(cam.position.x - pl.x, cam.position.z - pl.z);
      a.mesh.rotation.set(0, yaw, pl.roll ?? 0);
    }
    for (let i = staged.actors.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    for (let i = 0; i < staged.fxs.length; i++) {
      const fx = staged.fxs[i];
      const m = this.fx(i);
      m.r = this.pool.req(fx.key, fx.cw, fx.ch, fx.cw / 256, fx.draw);
      m.use(fx.mode, fx.tint ?? 1, fx.opacity ?? 1);
      m.mesh.visible = true;
      m.mesh.position.set(fx.x, fx.y, fx.z);
      m.mesh.scale.set(fx.w, fx.h, 1);
      if (fx.flat) {
        m.mesh.rotation.set(-Math.PI / 2, 0, 0);
      } else {
        m.mesh.lookAt(cam.position);
        if (fx.roll) m.mesh.rotateZ(fx.roll);
      }
    }
    for (let i = staged.fxs.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (let i = 0; i < staged.actors.length; i++) this.actors[i].bind();
    for (let i = 0; i < staged.fxs.length; i++) this.fxs[i].bind();

    return focus;
  }
}
