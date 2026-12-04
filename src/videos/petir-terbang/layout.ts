// World layout & marks for "Petir Terbang" (Bigeokjincheolloe — 1592 Joseon vs 10,000 Samurai).
// Four zones in one Three.js world (no overlap, clean sight-lines):
//   fort    : Ancient stone city fortress wall & watchtower overlooking the valley (z = -18..4, rampart y = 6.0)
//   camp    : Sloping dirt hillside (z = 4..26) down to the vast samurai encampment (z = 26..130, y = 0)
//   forge   : Cozy Joseon blacksmith workshop (origin [120, 0, 0])
//   cutaway : Dedicated dark studio stage for the 6x hero X-Ray Bomb Cutaway & Macro Spiral Fuse (origin [-120, 4, 0])
export type V3 = [number, number, number];
export type SetName = "fort" | "forge" | "camp" | "cutaway";

export const O: Record<SetName, V3> = {
  fort: [0, 0, 0],
  camp: [0, 0, 0],
  forge: [120, 0.08, 0],
  cutaway: [-120, 45, 0],
};

export const at = (s: SetName, x: number, y: number, z: number): V3 => [
  O[s][0] + x,
  O[s][1] + y,
  O[s][2] + z,
];

// Fortress wall & rampart (Scene 1a aerial, Scene 10 dawn victory)
export const WALL_Y = 6.0;
export const WALL_Z = -4.0;
export const ARTISAN_WALL: V3 = [0, WALL_Y, WALL_Z + 1.2];

// Blacksmith forge interior (Scene 1b bomb table, Scene 2 confrontation, Scene 3a sneaking past snoring captain)
export const FORGE_TABLE: V3 = at("forge", 0, 0, 0);
export const FORGE_TABLE_H = 0.92;
export const FORGE_BOMB: V3 = at("forge", 0, FORGE_TABLE_H + 0.17, 0);
export const FORGE_DOOR: V3 = at("forge", 3.6, 0, 1.4);
export const FORGE_HEARTH: V3 = at("forge", -3.2, 0, -2.2);

// Sloping dirt hill from fortress side down into enemy camp (Scene 3b)
export const hillY = (z: number): number => {
  if (z <= 6) return 3.2;
  if (z >= 25) return 0;
  const u = (z - 6) / 19;
  // gentle S-slope down into the camp clearing
  return 3.2 * (1 - u * u * (3 - 2 * u));
};

// Samurai encampment hero clearing (Scenes 4, 5, 6, 9a, 9c, 10a)
export const CAMP_FIRE: V3 = [1.4, 0, 34.5];
export const CAMP_BOMB_STOP: V3 = [-0.2, 0.17, 34.0];
export const CRATE_L: V3 = [-3.6, 0, 32.8];
export const CRATE_R: V3 = [4.2, 0, 33.2];

// X-Ray Hero Cutaway centre (Scenes 7, 8, 9b)
export const CUT_CENTER: V3 = at("cutaway", 0, 1.4, 0);
