// Painted 3D world for "Petir Terbang" (Bigeokjincheolloe — 1592 Joseon vs 10,000 Samurai):
//   1. Ancient Joseon city fortress wall + watchtower + sloping hillside (fort)
//   2. Vast nocturnal valley of 60+ samurai war tents, 80+ HDR torches, hero campfire clearing + toggleable blast crater (camp)
//   3. Cozy densely dressed Joseon blacksmith forge with glowing hearth, anvil, table, shelves, kegs & door (forge)
//   4. Real 3D Hero Bomb (rolling/resting) + 6x Hero X-Ray Cutaway with 3D helical spiral fuse & animated burning ember (cutaway)
//   5. 3D Explosion fireball, shockwave ring & flying embers for exact frame 2214!
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam, Ray, setSight } from "./build";
import { stoneHD, roofHD, cobbleHD, grassHD, planksHD, beam, brick, ctex, rng } from "./paint";
import { NOINK } from "./ink";
import {
  O, at, WALL_Y, WALL_Z, FORGE_TABLE, FORGE_TABLE_H, FORGE_DOOR, FORGE_HEARTH,
  CAMP_FIRE, CAMP_BOMB_STOP, CRATE_L, CRATE_R, CUT_CENTER, hillY, V3,
} from "./layout";

const box = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 2) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);

const up = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);

const cyl = (b: Batch, m: THREE.Material, x: number, y0: number, z: number, rt: number, rb: number, h: number, seg = 12) =>
  b.add(new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y0 + h / 2, z), m);

// Custom painted textures (never flat colours!)
const ironTex = () => ctex("castIron", 512, 512, (g, r) => {
  g.fillStyle = "#31323b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, rad = 2 + r() * 11;
    g.fillStyle = r() > 0.5 ? "rgba(80,84,102,0.14)" : "rgba(18,16,24,0.22)";
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(14,12,20,0.45)"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
});

const tentTex = (key: string, base: string, stripe: string) => ctex("tent_" + key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = stripe; g.fillRect(0, 0, 256, 36); g.fillRect(0, 210, 256, 46);
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(20,14,24,${(0.03 + r() * 0.06).toFixed(2)})`;
    g.fillRect(r() * 256, r() * 256, 12 + r() * 24, 3);
  }
  // samurai mon circle crest
  g.strokeStyle = "#f2e5c6"; g.lineWidth = 7;
  g.beginPath(); g.arc(128, 122, 34, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#f2e5c6"; g.beginPath(); g.arc(128, 122, 12, 0, Math.PI * 2); g.fill();
});

const dirtTex = () => ctex("dirtPath", 512, 512, (g, r) => {
  g.fillStyle = "#5c4a38"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 800; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(116,92,66,0.24)" : "rgba(42,30,22,0.24)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 18, 3 + r() * 9, r() * 3, 0, Math.PI * 2); g.fill();
  }
});

const crateTex = () => ctex("crateWood", 256, 256, (g) => {
  g.fillStyle = "#8a5e38"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#3c2414"; g.lineWidth = 10;
  for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.strokeRect(10, 10, 236, 236);
  g.beginPath(); g.moveTo(14, 14); g.lineTo(242, 242); g.stroke();
});

// Helical 3D curve for the slow-burning fuse inside the wooden tube (juktong)
export const spiralPoint = (u: number): THREE.Vector3 => {
  const turns = 5.5;
  const ang = u * Math.PI * 2 * turns;
  const r = 0.42;
  const y = 0.58 - u * 1.12;
  return new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r);
};

class SpiralCurve extends THREE.Curve<THREE.Vector3> {
  private u0: number;
  private u1: number;
  constructor(u0: number, u1: number) { super(); this.u0 = u0; this.u1 = u1; }
  getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    return target.copy(spiralPoint(this.u0 + (this.u1 - this.u0) * t));
  }
}

export type SetsParts = {
  heroBomb: THREE.Group;
  heroFuseSpark: THREE.Mesh;
  cutawayGroup: THREE.Group;
  emberMesh: THREE.Mesh;
  emberHalo: THREE.Mesh;
  fuseLiveMat: THREE.MeshLambertMaterial;
  fuseMeshUnburned: THREE.Mesh;
  fuseMeshBurned: THREE.Mesh;
  updateFuse: (progress: number, f: number) => THREE.Vector3;
  boomGroup: THREE.Group;
  updateBoom: (ageFrames: number) => void;
  campIntact: THREE.Group;
  campRuins: THREE.Group;
  torchPositions: V3[];
  lanternPositions: V3[];
  banners: THREE.Mesh[];
};

export const buildSets = (root: THREE.Object3D, rays: Ray[]): SetsParts => {
  setSight(rays);
  const b = new Batch();
  const bIntact = new Batch();
  const bRuins = new Batch();

  const M = {
    grass: lam("grassNight", () => ({ map: grassHD(), color: "#7f9662" })),
    dirt: lam("dirtHill", () => ({ map: dirtTex() })),
    cobble: lam("cobbleFort", () => ({ map: cobbleHD() })),
    fortStone: lam("fortStone", () => ({ map: stoneHD("fortWall", ["#a9a296", "#9d9689", "#b5aea2", "#8e877a"], "#635c52") })),
    darkWood: lam("darkWood", () => ({ map: beam(), color: "#7a583c" })),
    planks: lam("forgePlanks", () => ({ map: planksHD(), color: "#a8825a" })),
    roofTile: lam("joseonRoof", () => ({ map: roofHD("#4e586a"), side: THREE.DoubleSide })),
    brick: lam("forgeBrick", () => ({ map: brick(), color: "#b87a62" })),
    plaster: lam("forgeWall", () => ({ map: stoneHD("forgePlaster", ["#cabba2", "#beae94", "#d2c4ab", "#b2a188"], "#8a7a64") })),
    iron: lam("heroIron", () => ({ map: ironTex() })),
    ironBright: lam("ironCut", () => ({ color: "#8c92a4" })),
    crate: lam("woodCrate", () => ({ map: crateTex() })),
    tentNavy: lam("tentNavy", () => ({ map: tentTex("navy", "#2d3b5e", "#1e2640"), side: THREE.DoubleSide })),
    tentRed: lam("tentRed", () => ({ map: tentTex("red", "#7a2c30", "#4f1b20"), side: THREE.DoubleSide })),
    tentCream: lam("tentCream", () => ({ map: tentTex("cream", "#c8bba0", "#6a3a2e"), side: THREE.DoubleSide })),
    foliage: lam("bushDark", () => ({ color: "#3b563c" })),
    charred: lam("charredGround", () => ({ color: "#282226" })),
    brass: lam("brassTrim", () => ({ color: "#d8a846" })),
    clay: lam("clayJar", () => ({ color: "#a85c42" })),
    woodTube: lam("woodTube", () => ({ map: beam(), color: "#c99a5e" })),
    gunpowder: lam("gunpowder", () => ({ color: "#222129" })),
  };

  // =========================================================================
  // 1. TERRAIN: Valley floor + Sloping Hillside from Fortress to Samurai Camp
  // =========================================================================
  b.add(up(-260, 260, -80, 220, 0, 8), M.grass);
  // Wide camp dirt clearing
  b.add(up(-22, 22, 24, 52, 0.03, 5), M.dirt);
  // Sloping hillside mesh (z = 0..26) connecting fortress base down to camp
  {
    const segZ = 18, w = 80;
    for (let i = 0; i < segZ; i++) {
      const z0 = 0 + (i / segZ) * 26;
      const z1 = 0 + ((i + 1) / segZ) * 26;
      const y0 = hillY(z0), y1 = hillY(z1);
      b.add(quad(V(-w, y1, z1), V(w, y1, z1), V(w, y0, z0), V(-w, y0, z0), 14, 1.5), M.dirt);
    }
    // Dirt path strip down the centre of the hill
    for (let i = 0; i < segZ; i++) {
      const z0 = 4 + (i / segZ) * 22;
      const z1 = 4 + ((i + 1) / segZ) * 22;
      b.add(quad(V(-3.2, hillY(z1) + 0.04, z1), V(3.2, hillY(z1) + 0.04, z1), V(3.2, hillY(z0) + 0.04, z0), V(-3.2, hillY(z0) + 0.04, z0), 2, 1), M.cobble);
    }
  }
  // Distant mountain silhouettes framing the valley horizon
  const r = rng(1592);
  for (let i = 0; i < 14; i++) {
    const mx = -160 + i * 25 + (r() - 0.5) * 12;
    const mz = 145 + r() * 45;
    const mh = 22 + r() * 26;
    const mr = 22 + r() * 20;
    b.add(new THREE.ConeGeometry(mr, mh, 6).translate(mx, mh / 2 - 1, mz), M.fortStone);
  }

  // =========================================================================
  // 2. ANCIENT JOSEON CITY FORTRESS WALL & WATCHTOWER (z = -12..0, y = 6.0)
  // =========================================================================
  box(b, M.fortStone, -45, 0, WALL_Z - 6, 45, WALL_Y, WALL_Z + 2.2, 3);
  b.add(up(-45, 45, WALL_Z - 6, WALL_Z + 2.2, WALL_Y + 0.02, 3), M.cobble);
  // Battlement crenellations (merlons) along the front edge facing the samurai valley
  for (let x = -42; x <= 42; x += 2.6) {
    box(b, M.fortStone, x - 0.85, WALL_Y, WALL_Z + 1.45, x + 0.85, WALL_Y + 1.15, WALL_Z + 2.25, 1.5);
  }
  // Side watchtower pavilion (x = -10..-3, perched on fortress wall)
  for (const px of [-9.5, -4.5]) for (const pz of [WALL_Z - 3.6, WALL_Z + 0.2]) {
    cyl(b, M.darkWood, px, WALL_Y, pz, 0.22, 0.24, 3.6, 10);
  }
  box(b, M.darkWood, -9.9, WALL_Y + 3.4, WALL_Z - 4.0, -4.1, WALL_Y + 3.8, WALL_Z + 0.6, 2);
  // Curved-style hipped Joseon roof on watchtower
  b.add(new THREE.ConeGeometry(4.8, 2.5, 4).rotateY(Math.PI / 4).translate(-7.0, WALL_Y + 5.0, WALL_Z - 1.7), M.roofTile);
  // Second watchtower on right side
  for (const px of [5.5, 10.5]) for (const pz of [WALL_Z - 3.6, WALL_Z + 0.2]) {
    cyl(b, M.darkWood, px, WALL_Y, pz, 0.22, 0.24, 3.6, 10);
  }
  b.add(new THREE.ConeGeometry(4.8, 2.5, 4).rotateY(Math.PI / 4).translate(8.0, WALL_Y + 5.0, WALL_Z - 1.7), M.roofTile);

  // Stealth bushes along the dark ridge (kept clear of Scene 3a camera corridor!)
  for (const [bx, bz, s] of [
    [-3.4, 10.6, 0.9], [-2.5, 13.5, 0.9], [2.8, 10.8, 1.0], [3.6, 14.5, 1.15],
    [-4.5, 15.8, 1.2], [-2.2, 17.5, 0.85], [2.9, 19.2, 1.1], [-5.5, 22.0, 1.3],
    [5.8, 21.5, 1.2],
  ] as const) {
    const by = hillY(bz);
    b.add(new THREE.DodecahedronGeometry(0.65 * s, 1).scale(1.3, 0.85, 1.1).translate(bx, by + 0.45 * s, bz), M.foliage);
  }

  // =========================================================================
  // 3. VAST SAMURAI ENCAMPMENT (60+ tents + 80+ torches + hero campfire clearing)
  // =========================================================================
  const torchPositions: V3[] = [];
  const lanternPositions: V3[] = [
    [-4.2, WALL_Y + 2.8, WALL_Z + 0.5],
    [5.2, WALL_Y + 2.8, WALL_Z + 0.5],
    [-1.8, WALL_Y + 1.8, WALL_Z + 1.8],
    [2.2, WALL_Y + 1.8, WALL_Z + 1.8],
  ];

  // Tent builder helper
  const addTent = (target: Batch, tx: number, tz: number, yaw: number, mat: THREE.Material, scale = 1) => {
    const g = new THREE.ConeGeometry(2.2 * scale, 2.6 * scale, 4);
    g.rotateY(Math.PI / 4 + yaw);
    g.translate(tx, 1.3 * scale, tz);
    target.add(g, mat);
    // roof finial pole
    const p = new THREE.CylinderGeometry(0.05, 0.05, 3.2 * scale, 6);
    p.translate(tx, 1.6 * scale, tz);
    target.add(p, M.darkWood);
  };

  // Hero clearing ring of tents (keep sightlines to z=24..36 clear!)
  const tentMats = [M.tentNavy, M.tentRed, M.tentCream];
  const heroTents: [number, number, number, number][] = [
    [-8.5, 33, 0.3, 1.1], [-10.5, 39, 0.5, 1.15], [-6.8, 43, 0.1, 1.2],
    [8.8, 33, -0.4, 1.1], [10.8, 38.5, -0.2, 1.2], [7.2, 43.5, -0.3, 1.15],
    [0.5, 45.5, 0.0, 1.45], // grand commander tent in back centre
  ];
  heroTents.forEach(([tx, tz, yaw, sc], i) => {
    addTent(b, tx, tz, yaw, tentMats[i % 3], sc);
    torchPositions.push([tx + (tx < 0 ? 2.2 : -2.2), 1.9, tz - 1.5]);
    cyl(b, M.darkWood, tx + (tx < 0 ? 2.2 : -2.2), 0, tz - 1.5, 0.06, 0.08, 1.85, 6);
  });

  // Vast sea of 64 samurai tents across the valley (z = 48..122, x = -58..58) for Scene 1's "10.000 SAMURAI" aerial!
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const tx = -54 + col * 15.5 + (r() - 0.5) * 5;
      const tz = 50 + row * 9.5 + (r() - 0.5) * 3.5;
      addTent(b, tx, tz, (r() - 0.5) * 0.6, tentMats[(row + col) % 3], 0.95 + r() * 0.35);
      if ((row + col) % 2 === 0 || row < 3) {
        torchPositions.push([tx + 1.8, 1.9, tz - 1.6]);
      }
    }
  }
  // Additional flanking tents & torches along left/right valley edges
  for (let i = 0; i < 18; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (16 + r() * 34);
    const tz = 26 + r() * 24;
    addTent(b, tx, tz, side * 0.3, tentMats[i % 3], 1.0 + r() * 0.25);
    torchPositions.push([tx - side * 2.0, 1.85, tz - 1.2]);
  }

  // Hero Clearing INTACT props (Scenes 4, 5, 6, 9a)
  // Crossed campfire logs + stones
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    bIntact.add(new THREE.DodecahedronGeometry(0.18, 0).translate(CAMP_FIRE[0] + Math.cos(a) * 0.55, 0.1, CAMP_FIRE[2] + Math.sin(a) * 0.55), M.fortStone);
  }
  for (let k = 0; k < 4; k++) {
    const log = new THREE.CylinderGeometry(0.08, 0.1, 0.95, 7);
    log.rotateZ(Math.PI / 2 - 0.28);
    log.rotateY((k / 4) * Math.PI);
    log.translate(CAMP_FIRE[0], 0.18, CAMP_FIRE[2]);
    bIntact.add(log, M.darkWood);
  }
  // Wooden supply crates (for terrified guards to hide behind in Scene 4!)
  box(bIntact, M.crate, CRATE_L[0] - 0.65, 0, CRATE_L[2] - 0.65, CRATE_L[0] + 0.65, 1.05, CRATE_L[2] + 0.65, 1.3);
  box(bIntact, M.crate, CRATE_L[0] - 1.4, 0, CRATE_L[2] + 0.1, CRATE_L[0] - 0.3, 0.78, CRATE_L[2] + 1.0, 1.1);
  box(bIntact, M.crate, CRATE_R[0] - 0.65, 0, CRATE_R[2] - 0.65, CRATE_R[0] + 0.65, 1.05, CRATE_R[2] + 0.65, 1.3);
  box(bIntact, M.crate, CRATE_R[0] + 0.3, 0, CRATE_R[2] + 0.3, CRATE_R[0] + 1.2, 0.72, CRATE_R[2] + 1.1, 1.0);
  // Weapon rack near right tent
  for (const wx of [5.8, 7.6]) cyl(bIntact, M.darkWood, wx, 0, 35.8, 0.06, 0.06, 1.6, 6);
  box(bIntact, M.darkWood, 5.7, 1.1, 35.75, 7.7, 1.2, 35.85, 0);

  // Hero Clearing RUINS props (Scene 10 aftermath!)
  bRuins.add(new THREE.CylinderGeometry(3.8, 4.4, 0.08, 24).translate(CAMP_BOMB_STOP[0], 0.05, CAMP_BOMB_STOP[2]), M.charred);
  bRuins.add(new THREE.CylinderGeometry(2.1, 2.5, 0.12, 20).translate(CAMP_BOMB_STOP[0], 0.07, CAMP_BOMB_STOP[2]), M.charred);
  // Overturned / splintered crates & fallen logs
  for (const [rx, rz, rot] of [[-4.2, 33.4, 0.6], [4.5, 34.0, -0.8], [-2.5, 37.2, 1.1], [2.8, 31.8, -0.4]] as const) {
    const g = boxGeo(V(-0.55, 0, -0.45), V(0.55, 0.75, 0.45), 1.2);
    g.rotateZ(rot); g.rotateY(rot * 1.4); g.translate(rx, 0.32, rz);
    bRuins.add(g, M.crate);
  }

  // Swaying samurai nobori war banners (animated in world.ts!)
  const banners: THREE.Mesh[] = [];
  const bannerMat = lam("noboriRed", () => ({ map: tentTex("nobori", "#9e262b", "#221a24"), side: THREE.DoubleSide }));
  for (const [bx, by, bz] of [
    [-5.5, 0, 36.5], [5.8, 0, 36.8], [-3.8, WALL_Y, WALL_Z + 1.6], [3.8, WALL_Y, WALL_Z + 1.6],
  ] as const) {
    cyl(b, M.darkWood, bx, by, bz, 0.05, 0.06, 4.2, 6);
    box(b, M.darkWood, bx, by + 4.1, bz - 0.04, bx + 0.9, by + 4.18, bz + 0.04, 0);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.4, 2, 6), bannerMat);
    flag.position.set(bx + 0.45, by + 2.9, bz);
    root.add(flag);
    banners.push(flag);
  }

  // =========================================================================
  // 4. BLACKSMITH FORGE WORKSHOP (origin O.forge = [120, 0, 0], ≥12 prop types)
  // =========================================================================
  const fx = O.forge[0], fy = O.forge[1], fz = O.forge[2];
  // Floor planks raised above y=0 grass (no z-fighting!) + back & side timber-plaster walls
  b.add(up(fx - 5.5, fx + 5.5, fz - 4.0, fz + 7.5, fy, 2.5), M.planks);
  box(b, M.plaster, fx - 5.5, 0, fz - 4.0, fx + 5.5, 4.8, fz - 3.6, 3); // back wall
  box(b, M.plaster, fx - 5.5, 0, fz - 4.0, fx - 5.1, 4.8, fz + 5.5, 3); // left wall
  box(b, M.plaster, fx + 5.1, 0, fz - 4.0, fx + 5.5, 4.8, fz + 5.5, 3); // right wall
  // Overhead timber beams & rafters
  for (const bx of [-4.6, -2.0, 0.5, 3.0, 4.8]) box(b, M.darkWood, fx + bx - 0.14, 0, fz - 3.65, fx + bx + 0.14, 4.6, fz - 3.35, 1);
  for (const bz of [-3.4, -1.2, 1.0, 3.2]) box(b, M.darkWood, fx - 5.2, 4.2, fz + bz - 0.15, fx + 5.2, 4.5, fz + bz + 0.15, 2);
  // Heavy wooden workbench (where hero bomb rests in Scene 1b!)
  box(b, M.planks, FORGE_TABLE[0] - 1.15, FORGE_TABLE_H - 0.12, FORGE_TABLE[2] - 0.55, FORGE_TABLE[0] + 1.15, FORGE_TABLE_H, FORGE_TABLE[2] + 0.55, 1.5);
  for (const lx of [-0.95, 0.95]) for (const lz of [-0.42, 0.42]) {
    box(b, M.darkWood, FORGE_TABLE[0] + lx - 0.08, 0, FORGE_TABLE[2] + lz - 0.08, FORGE_TABLE[0] + lx + 0.08, FORGE_TABLE_H - 0.12, FORGE_TABLE[2] + lz + 0.08, 0);
  }
  // Small tools scattered on workbench: tongs, hammer, bamboo spool prototype
  box(b, M.iron, FORGE_TABLE[0] + 0.52, FORGE_TABLE_H, FORGE_TABLE[2] + 0.12, FORGE_TABLE[0] + 0.92, FORGE_TABLE_H + 0.05, FORGE_TABLE[2] + 0.22, 0);
  cyl(b, M.woodTube, FORGE_TABLE[0] - 0.68, FORGE_TABLE_H, FORGE_TABLE[2] + 0.18, 0.055, 0.055, 0.18, 10);
  // Stone brick blacksmith hearth + chimney hood (left back)
  box(b, M.brick, FORGE_HEARTH[0] - 1.2, 0, FORGE_HEARTH[2] - 1.2, FORGE_HEARTH[0] + 1.2, 1.15, FORGE_HEARTH[2] + 0.9, 1.5);
  box(b, M.brick, FORGE_HEARTH[0] - 1.0, 1.8, FORGE_HEARTH[2] - 1.2, FORGE_HEARTH[0] + 1.0, 4.6, FORGE_HEARTH[2] + 0.3, 1.8);
  // Glowing coal bed inside hearth
  const coalMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.22, 1.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.72, 0.18) })
  );
  coalMesh.position.set(FORGE_HEARTH[0], 1.18, FORGE_HEARTH[2] + 0.1);
  coalMesh.layers.set(NOINK);
  root.add(coalMesh);
  // Iron anvil on oak stump
  cyl(b, M.darkWood, fx - 2.3, 0, fz + 0.3, 0.34, 0.38, 0.68, 10);
  box(b, M.iron, fx - 2.65, 0.68, fz + 0.08, fx - 1.95, 0.98, fz + 0.52, 0);
  // Back wall shelving with pottery jars, iron ingots, and wooden powder kegs
  box(b, M.planks, fx - 0.6, 1.65, fz - 3.55, fx + 3.2, 1.75, fz - 2.95, 1.5);
  box(b, M.planks, fx - 0.6, 2.55, fz - 3.55, fx + 3.2, 2.65, fz - 2.95, 1.5);
  for (const [jx, jy] of [[0.0, 1.75], [0.55, 1.75], [1.2, 1.75], [2.4, 1.75], [0.3, 2.65], [1.6, 2.65]] as const) {
    cyl(b, M.clay, fx + jx, jy, fz - 3.25, 0.12, 0.16, 0.34, 10);
  }
  // Gunpowder barrels & crates along back/right
  for (const [kx, kz] of [[1.9, -2.5], [2.75, -2.5], [3.5, -2.2], [-4.2, 1.2]] as const) {
    cyl(b, M.darkWood, fx + kx, 0, fz + kz, 0.34, 0.38, 0.88, 12);
    cyl(b, M.iron, fx + kx, 0.16, fz + kz, 0.37, 0.37, 0.06, 12);
    cyl(b, M.iron, fx + kx, 0.64, fz + kz, 0.36, 0.36, 0.06, 12);
  }
  // Heavy wooden workshop exit door on right wall (Captain points here in Scene 2!)
  box(b, M.darkWood, FORGE_DOOR[0] + 1.2, 0, FORGE_DOOR[2] - 1.1, FORGE_DOOR[0] + 1.5, 2.75, FORGE_DOOR[2] + 1.1, 1.5);
  box(b, M.iron, FORGE_DOOR[0] + 1.12, 1.22, FORGE_DOOR[2] - 0.65, FORGE_DOOR[0] + 1.22, 1.38, FORGE_DOOR[2] - 0.45, 0);
  // Hanging forge lantern glow spot
  lanternPositions.push(at("forge", 0.2, 2.85, -0.4), at("forge", -2.8, 1.65, -1.8));

  // =========================================================================
  // 5. HERO 3D PROP: REAL BIGEOKJINCHELLOE BOMB (rolling / resting)
  // =========================================================================
  const heroBomb = new THREE.Group();
  const bombShell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), M.iron);
  bombShell.castShadow = true;
  heroBomb.add(bombShell);
  // Equatorial iron foundry seam ring
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.171, 0.009, 8, 28), M.iron);
  seam.rotation.x = Math.PI / 2;
  heroBomb.add(seam);
  // Wooden fuse collar + tiny rope stub on top
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.045, 12), M.woodTube);
  collar.position.y = 0.165;
  heroBomb.add(collar);
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), M.tentCream);
  stub.position.set(0.008, 0.205, 0);
  stub.rotation.z = -0.25;
  heroBomb.add(stub);
  const heroFuseSpark = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 1.4, 0.25) })
  );
  heroFuseSpark.position.set(0.018, 0.235, 0);
  heroFuseSpark.layers.set(NOINK);
  heroBomb.add(heroFuseSpark);
  root.add(heroBomb);

  // =========================================================================
  // 6. HERO 6× X-RAY CUTAWAY ASSEMBLY (Scenes 7, 8, 9b — at CUT_CENTER)
  // =========================================================================
  const cutawayGroup = new THREE.Group();
  cutawayGroup.position.set(...CUT_CENTER);

  // Dark circular backdrop floor & subtle pedestal inside cutaway stage
  const cutBack = new THREE.Mesh(
    new THREE.SphereGeometry(12, 24, 16),
    new THREE.MeshBasicMaterial({ color: "#0c1122", side: THREE.BackSide })
  );
  cutBack.layers.set(NOINK);
  cutawayGroup.add(cutBack);

  // Outer thick cast-iron hemisphere (back half visible, open cleanly toward +Z camera!)
  const R_OUT = 1.12;
  const R_IN = 0.92;
  const outerHemi = new THREE.Mesh(
    new THREE.SphereGeometry(R_OUT, 36, 24, Math.PI, Math.PI),
    M.iron
  );
  cutawayGroup.add(outerHemi);
  const innerHemi = new THREE.Mesh(
    new THREE.SphereGeometry(R_IN, 32, 20, Math.PI, Math.PI),
    lam("innerIron", () => ({ color: "#222430", side: THREE.BackSide }))
  );
  cutawayGroup.add(innerHemi);
  // Crisp metallic cross-section cut face ring (shows real cast-iron wall thickness!)
  const cutRim = new THREE.Mesh(
    new THREE.RingGeometry(R_IN, R_OUT, 40),
    lam("cutFace", () => ({ color: "#8e96aa", side: THREE.DoubleSide }))
  );
  cutRim.position.z = 0.005;
  cutawayGroup.add(cutRim);
  // Top wooden plug & fuse entry funnel
  const topPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 16), M.woodTube);
  topPlug.position.y = R_OUT - 0.02;
  cutawayGroup.add(topPlug);

  // Packed black gunpowder granules mound in the lower cavity
  const gpGroup = new THREE.Group();
  const rGp = rng(777);
  const gpGeo = new THREE.DodecahedronGeometry(0.085, 0);
  for (let i = 0; i < 85; i++) {
    const a = rGp() * Math.PI + Math.PI; // back half
    const rad = 0.45 + rGp() * 0.40;
    const gy = -0.82 + rGp() * 0.48;
    const m = new THREE.Mesh(gpGeo, M.gunpowder);
    m.position.set(Math.cos(a) * rad, gy, Math.sin(a) * rad * 0.85);
    m.scale.setScalar(0.6 + rGp() * 0.8);
    gpGroup.add(m);
  }
  // Front-facing gunpowder pile right underneath the spiral tube's bottom tip!
  for (let i = 0; i < 24; i++) {
    const gx = (rGp() - 0.5) * 0.95;
    const gy = -0.78 + rGp() * 0.24;
    const gz = -0.15 + rGp() * 0.35;
    const m = new THREE.Mesh(gpGeo, M.gunpowder);
    m.position.set(gx, gy, gz);
    m.scale.setScalar(0.75 + rGp() * 0.65);
    gpGroup.add(m);
  }
  cutawayGroup.add(gpGroup);

  // Jagged iron shrapnel star spikes (caltrops) embedded in the outer cavity
  const spikeGeo = new THREE.OctahedronGeometry(0.11, 0);
  const spikePositions: V3[] = [
    [-0.68, 0.25, -0.25], [0.68, 0.22, -0.22], [-0.72, -0.22, -0.18],
    [0.70, -0.25, -0.20], [-0.55, 0.58, -0.25], [0.56, 0.54, -0.28],
    [-0.62, -0.52, -0.12], [0.60, -0.50, -0.14],
  ];
  for (const [sx, sy, sz] of spikePositions) {
    const sp = new THREE.Mesh(spikeGeo, M.ironBright);
    sp.position.set(sx, sy, sz);
    sp.rotation.set(sx * 3, sy * 2, sz * 4);
    sp.scale.set(1.3, 0.55, 0.55);
    cutawayGroup.add(sp);
  }

  // Centerpiece carved threaded bamboo/wooden cylinder (tabung kayu berulir — juktong)
  const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.24, 24), M.woodTube);
  cutawayGroup.add(coreCyl);
  // Subtle wooden spiral groove collars
  for (let i = 0; i < 6; i++) {
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.022, 8, 24), M.darkWood);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 0.55 - i * 0.22;
    cutawayGroup.add(collarRing);
  }

  // 3D Helical Spiral Fuse Rope (unburned warm hemp + burned dark ash + HDR glowing ember!)
  const fuseLiveMat = lam("fuseRope", () => ({ color: "#e5cfa0" }));
  const fuseAshMat = lam("fuseAsh", () => ({ color: "#2b2528" }));
  const fuseMeshUnburned = new THREE.Mesh(new THREE.TubeGeometry(new SpiralCurve(0.2, 1.0), 120, 0.042, 8, false), fuseLiveMat);
  const fuseMeshBurned = new THREE.Mesh(new THREE.TubeGeometry(new SpiralCurve(0.0, 0.2), 40, 0.032, 8, false), fuseAshMat);
  cutawayGroup.add(fuseMeshUnburned, fuseMeshBurned);

  // Blazing HDR orange-gold burning ember bead + soft halo
  const emberMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.078, 16, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 1.65, 0.28) })
  );
  emberMesh.layers.set(NOINK);
  const emberHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 14, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.72, 0.12), transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  emberHalo.layers.set(NOINK);
  cutawayGroup.add(emberMesh, emberHalo);

  // Sparkling hot cinder particles erupting off the moving fuse tip
  const sparkDots: THREE.Mesh[] = [];
  const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 2.2, 0.5) });
  for (let i = 0; i < 10; i++) {
    const sd = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), sparkMat);
    sd.layers.set(NOINK);
    cutawayGroup.add(sd);
    sparkDots.push(sd);
  }

  let lastFuseP = -1;
  const updateFuse = (progress: number, f: number): THREE.Vector3 => {
    const p = Math.max(0.02, Math.min(0.992, progress));
    if (Math.abs(p - lastFuseP) > 0.002) {
      lastFuseP = p;
      fuseMeshUnburned.geometry.dispose();
      fuseMeshUnburned.geometry = new THREE.TubeGeometry(new SpiralCurve(p, 1.0), Math.max(16, Math.round((1 - p) * 140)), 0.044, 8, false);
      fuseMeshBurned.geometry.dispose();
      fuseMeshBurned.geometry = new THREE.TubeGeometry(new SpiralCurve(0.0, p), Math.max(12, Math.round(p * 140)), 0.030, 8, false);
    }
    const pt = spiralPoint(p);
    const pulse = 1.0 + 0.16 * Math.sin(f * 1.7);
    emberMesh.position.copy(pt);
    emberMesh.scale.setScalar(pulse);
    emberHalo.position.copy(pt);
    emberHalo.scale.setScalar(pulse * 1.15);
    for (let i = 0; i < sparkDots.length; i++) {
      const life = ((f * 0.14 + i * 0.1) % 1);
      const ang = i * 2.399 + f * 0.2;
      sparkDots[i].position.set(
        pt.x + Math.cos(ang) * life * 0.24,
        pt.y + life * 0.22 - life * life * 0.18,
        pt.z + Math.sin(ang) * life * 0.24 + 0.06
      );
      sparkDots[i].scale.setScalar(Math.max(0.01, (1 - life) * 1.1));
    }
    return pt;
  };

  root.add(cutawayGroup);

  // =========================================================================
  // 7. 3D EXPLOSION FIREBALL & SHOCKWAVE (Scene 9c — exact frame 2214!)
  // =========================================================================
  const boomGroup = new THREE.Group();
  boomGroup.position.set(CAMP_BOMB_STOP[0], 0.3, CAMP_BOMB_STOP[2]);
  boomGroup.visible = false;

  const boomCore = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.2, 1.4) })
  );
  boomCore.layers.set(NOINK);
  const boomFire = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.05, 0.18), transparent: true, opacity: 0.92 })
  );
  boomFire.layers.set(NOINK);
  const boomRing = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.14, 12, 36),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 1.9, 0.7), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  boomRing.rotation.x = Math.PI / 2;
  boomRing.layers.set(NOINK);
  const boomSmoke = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({ color: "#3d3238", transparent: true, opacity: 0.78 })
  );
  boomSmoke.layers.set(NOINK);
  const debris: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.22), M.darkWood);
    boomGroup.add(d);
    debris.push(d);
  }
  boomGroup.add(boomCore, boomFire, boomRing, boomSmoke);
  root.add(boomGroup);

  const updateBoom = (age: number) => {
    if (age < 0 || age > 90) { boomGroup.visible = false; return; }
    boomGroup.visible = true;
    const u = age / 78;
    const rFire = 0.55 + Math.pow(u, 0.52) * 5.6;
    const fadeOut = Math.max(0, 1 - Math.max(0, (u - 0.35) / 0.65));
    boomCore.scale.setScalar(rFire * 0.65 * Math.max(0.01, 1 - u * 1.15));
    boomCore.position.y = rFire * 0.42;
    boomFire.scale.set(rFire, rFire * 1.2, rFire);
    boomFire.position.y = rFire * 0.55;
    boomFire.rotation.y = age * 0.04;
    (boomFire.material as THREE.MeshBasicMaterial).opacity = fadeOut * 0.9;
    boomRing.scale.setScalar(1.0 + u * 14.5);
    boomRing.position.y = 0.6 + u * 1.6;
    (boomRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - u * 1.7) * 0.85;
    boomSmoke.scale.setScalar(Math.max(0.01, (u - 0.14) * 8.5));
    boomSmoke.position.y = 2.4 + u * 5.8;
    boomSmoke.rotation.set(age * 0.015, age * 0.02, 0);
    (boomSmoke.material as THREE.MeshLambertMaterial).opacity = Math.min(0.82, Math.max(0, (u - 0.1) * 1.6)) * Math.max(0, 1 - Math.max(0, (u - 0.72) / 0.28));
    for (let i = 0; i < debris.length; i++) {
      const ang = (i / debris.length) * Math.PI * 2 + 0.4;
      const spd = 6 + (i % 4) * 2.5;
      const t = age / 30;
      debris[i].position.set(
        Math.cos(ang) * spd * t,
        Math.max(0.1, (7.5 + (i % 3) * 2.2) * t - 4.9 * t * t),
        Math.sin(ang) * spd * t
      );
      debris[i].rotation.set(t * 7 + i, t * 5, t * 6);
    }
  };

  // Add static batches to root
  b.build(root);
  const campIntact = new THREE.Group();
  bIntact.build(campIntact);
  root.add(campIntact);

  const campRuins = new THREE.Group();
  bRuins.build(campRuins);
  campRuins.visible = false;
  root.add(campRuins);

  return {
    heroBomb,
    heroFuseSpark,
    cutawayGroup,
    emberMesh,
    emberHalo,
    fuseLiveMat,
    fuseMeshUnburned,
    fuseMeshBurned,
    updateFuse,
    boomGroup,
    updateBoom,
    campIntact,
    campRuins,
    torchPositions,
    lanternPositions,
    banners,
  };
};
