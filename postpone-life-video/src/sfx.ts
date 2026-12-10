// Written by scripts/sfx.mjs get: the sounds in public/sfx (never committed). Credits: node scripts/sfx.mjs credits
export const sfx = {
  'mixkit-1063': { src: 'sfx/mixkit-1063.wav', leadMs: 9 }, // tick: Fast wall clock ticking
  'mixkit-1049': { src: 'sfx/mixkit-1049.wav', leadMs: 8 }, // tick: Retract clock mechanism
  'mixkit-1530': { src: 'sfx/mixkit-1530.wav', leadMs: 280 }, // paper: Paper slide
  'mixkit-2384': { src: 'sfx/mixkit-2384.wav', leadMs: 8 }, // paper: Paper quick slice
  'kenney-rpg-bookflip3': { src: 'sfx/kenney-rpg-bookflip3.ogg', leadMs: 3 }, // paper: RPG Audio: bookflip3
  'mixkit-2070': { src: 'sfx/mixkit-2070.wav', leadMs: 1 }, // impact: Light impact on the ground
  'mixkit-1133': { src: 'sfx/mixkit-1133.wav', leadMs: 41 }, // shutter: Camera shutter click
  'kenney-rpg-cloth1': { src: 'sfx/kenney-rpg-cloth1.ogg', leadMs: 131 }, // whoosh.short: RPG Audio: cloth1
  'kenney-rpg-clothbelt': { src: 'sfx/kenney-rpg-clothbelt.ogg', leadMs: 552 }, // whoosh.short: RPG Audio: clothBelt
} as const;
