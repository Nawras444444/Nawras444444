// Written by scripts/sfx.mjs get: the sounds in public/sfx (never committed). Credits: node scripts/sfx.mjs credits
export const sfx = {
  'mixkit-2384': { src: 'sfx/mixkit-2384.wav', leadMs: 8 }, // paper: Paper quick slice
  'kenney-rpg-bookflip3': { src: 'sfx/kenney-rpg-bookflip3.ogg', leadMs: 3 }, // paper: RPG Audio: bookflip3
  'mixkit-1530': { src: 'sfx/mixkit-1530.wav', leadMs: 280 }, // paper: Paper slide
  'mixkit-2857': { src: 'sfx/mixkit-2857.wav', leadMs: 10 }, // click.hard: Gear fast lock tap
  'mixkit-1830': { src: 'sfx/mixkit-1830.wav', leadMs: 1 }, // click.hard: Metal button push
  'kenney-rpg-cloth1': { src: 'sfx/kenney-rpg-cloth1.ogg', leadMs: 131 }, // whoosh.short: RPG Audio: cloth1
  'mixkit-1049': { src: 'sfx/mixkit-1049.wav', leadMs: 8 }, // tick: Retract clock mechanism
  'mixkit-2070': { src: 'sfx/mixkit-2070.wav', leadMs: 1 }, // impact: Light impact on the ground
  'kenney-interface-tick_001': { src: 'sfx/kenney-interface-tick_001.ogg', leadMs: 0 }, // tick: Interface Sounds: tick 001
  'mixkit-2585': { src: 'sfx/mixkit-2585.wav', leadMs: 1 }, // click.hard: On or off light switch tap
} as const;
