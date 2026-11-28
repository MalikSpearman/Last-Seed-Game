import { T } from './diorama.js';

// Use active scene time so pausing the game also pauses the landscape.
const DAY_LENGTH = 240;
const PHASES = [
  // Sky, fog, key, fill, ground bounce, painted ridge, key strength, fill strength.
  [0x9ea998, 0xb0b398, 0xffd7a1, 0xb7cbd2, 0x746952, 0xe2cc9d, 2.15, 1.75],
  [0xa5c4ce, 0xb2c4b6, 0xffefce, 0xc4dce0, 0x829478, 0xe1ebd5, 2.6, 1.95],
  [0x7e747d, 0x9e8e85, 0xffb17d, 0xa29dc8, 0x6b6558, 0xc5a4a1, 2.15, 1.65],
  [0x314650, 0x647779, 0xd3ddfb, 0x95afc3, 0x586451, 0x95b4ac, 2.15, 1.65],
];

export function willowLight(D, layers, moonDisc) {
  const { scene } = D;
  D.moonlight({ ambient: 0x8d9fc8, dir: [-.45, 1, -.6] });
  const key = D.moon;
  const fill = scene.children.find(light => light.isHemisphereLight);
  const palette = PHASES.map(phase => phase.map((value, i) => i < 6 ? new T.Color(value) : value));
  const targets = [scene.background, scene.fog.color, key.color, fill.color, fill.groundColor];
  const update = t => {
    const phase = t % DAY_LENGTH / DAY_LENGTH * palette.length;
    const index = Math.floor(phase);
    const a = palette[index], b = palette[(index + 1) % palette.length];
    const blend = T.MathUtils.smoothstep(phase - index, 0, 1);
    targets.forEach((color, i) => color.lerpColors(a[i], b[i], blend));
    for (const layer of layers) layer.material.color.lerpColors(a[5], b[5], blend);
    if (moonDisc) {
      const night = index === 2 ? blend : index === 3 ? 1 - blend : 0;
      moonDisc.material.opacity = night;
    }
    key.intensity = T.MathUtils.lerp(a[6], b[6], blend);
    fill.intensity = T.MathUtils.lerp(a[7], b[7], blend);
  };
  update(D.time || 0);
  D.updaters.push(update);
}

