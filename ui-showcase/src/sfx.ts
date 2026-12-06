// Written by scripts/sfx.mjs get: the sounds in public/sfx (never committed). Credits: node scripts/sfx.mjs credits
export const sfx = {
  'mixkit-3124': { src: 'sfx/mixkit-3124.wav', leadMs: 0 }, // click.soft: Modern technology select
  'kenney-interface-switch_001': { src: 'sfx/kenney-interface-switch_001.ogg', leadMs: 0 }, // click.soft: Interface Sounds: switch 001
  'mixkit-1125': { src: 'sfx/mixkit-1125.wav', leadMs: 6 }, // key: Typewriter soft click
  'kenney-interface-click_001': { src: 'sfx/kenney-interface-click_001.ogg', leadMs: 0 }, // click.soft: Interface Sounds: click 001
  'kenney-interface-click_005': { src: 'sfx/kenney-interface-click_005.ogg', leadMs: 0 }, // click.soft: Interface Sounds: click 005
} as const;
