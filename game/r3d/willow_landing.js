import { T } from './diorama.js';
import { pbr } from './kit.js';

// The camera reloads on the crossing. Match features using the same landmark offsets.
export function landing(D, K, { from, to, z, y }) {
  const { box } = K;
  const planks = pbr('weathered_planks', [(to - from) / 5, 2], { color: 0xb8a598, rough: .75 });
  const rail = pbr('weathered_planks', [.5, 1], { color: 0x91816e, rough: .92 });
  const bank = pbr('mossy_rock', [5, 1], { color: 0x969984, rough: .95 });
  const width = to - from, x = (from + to) / 2;
  box(width, .24, 5.15, planks, x, y - .24, z, { cast: false });
  for (const side of [-1, 1]) {
    const edge = z + side * 2.68;
    box(width, .43, .56, bank, x, y - .43, edge);
    box(width, .14, .18, rail, x, y + .67, edge);
    for (let post = from + .7; post < to; post += 2.6) {
      box(.31, .84, .35, rail, post, y - .04, edge);
    }
  }
}

export function millWheel(D, K, x, y, z) {
  const timber = pbr('weathered_planks', [1, 1], { color: 0x75614a, rough: .92 });
  const { add } = K;
  const wheel = new T.Group();
  wheel.position.set(x, y, z);
  wheel.scale.setScalar(.82);
  K.S.add(wheel);
  for (const side of [-.5, .5]) {
    add(new T.TorusGeometry(3, .16, 6, 32), timber, 0, 0, side, { to: wheel });
  }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    add(new T.BoxGeometry(.94, .16, 1.10), timber, Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0, { rz: a - Math.PI / 2, to: wheel });
    if (i < 4) add(new T.BoxGeometry(5.8, .16, .18), timber, 0, 0, 0, { rz: a * 2, to: wheel });
  }
  add(new T.CylinderGeometry(.28, .28, 1.75, 10), timber, 0, 0, 0, { rx: Math.PI / 2, to: wheel });
  D.updaters.push(t => { wheel.rotation.z = -.5 * t; });
}

// Coordinates are measured from Willow Graves, including on the mill side.
export function millraceCut(routeX, z) {
  const center = -9.7 + Math.sin((routeX - 25) * .21) * 1.18
    + Math.sin(routeX * .45) * .34;
  const bank = Math.abs(z - center);
  const width = 2.8 + Math.sin(routeX * .16) * .38;
  return T.MathUtils.smoothstep(routeX, 9, 26)
    * (1 - T.MathUtils.smoothstep(bank, width - 1.2, width + 1.4));
}
