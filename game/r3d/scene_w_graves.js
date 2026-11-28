// Willow Graves. The west burial path rises to a slate memorial court,
// then descends through a timber spillway at the Watermill Stream exit.
import { T } from './diorama.js';
import { landing, millWheel, millraceCut } from './willow_landing.js';
import { willowLight } from './willow_light.js';
import { kit, cvs, ctex, rng, pbr, farPainting, water } from './kit.js';

export const PRESET = {
  c: [0, 0, 0], gap: 3.4, pitch: .2, cover: 1.5, exposure: 1.42,
  slots: [[4.4, -2], [-4.4, -2.4], [1.6, -3.2]], sum: [-5.6, .8],
  fx: { bloom: .14, thr: 1.35 },
};

const heightAt = x => {
  const t = T.MathUtils.smootherstep(Math.abs(x), 6, 22);
  return x < 0 ? .42 * t : -.22 * t;
};

function ground(K) {
  const terrain = pbr('mud_forest', [9, 6], { color: 0x899080, rough: .94, ns: .65 });
  const earth = new T.PlaneGeometry(150, 99, 75, 44);
  earth.rotateX(-Math.PI / 2);
  earth.translate(0, 0, -23);
  const p = earth.attributes.position, earthUV = earth.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const shoulder = T.MathUtils.smoothstep(Math.abs(z - .15), 4, 12);
    const rises = z < 0 ? .47 + (Math.sin(x * .18 + z * .22) + 1) * .37 : .15;
    const cut = millraceCut(x, z);
    earthUV.setXY(i, earthUV.getX(i) * 150 / 88, earthUV.getY(i) * 99 / 67);
    p.setY(i, heightAt(x) - .13 + shoulder * rises - cut * 1.9);
  }
  earth.computeVertexNormals();
  K.add(earth, terrain, 0, 0, 0, { cast: false });

  const tiles = ctex(cvs(512, 512, (g, w, h) => {
    const random = rng(682);
    g.fillStyle = '#353a36';
    g.fillRect(0, 0, w, h);
    for (let row = -1; row < 8; row++) {
      const y = row * 68;
      let x = row % 2 ? -87 : -22;
      while (x < 515) {
        const width = random.r(67, 140), ch = random.r(5, 12), dy = random.r(0, 6);
        const grade = random.r(92, 132) | 0;
        g.beginPath();
        g.moveTo(x + ch, y + dy + 3);
        g.lineTo(x + width - ch, y + 3);
        g.lineTo(x + width - 2, y + ch);
        g.lineTo(x + width - 4, y + 60 - dy);
        g.lineTo(x + width - ch - 3, y + 64);
        g.lineTo(x + ch, y + 62);
        g.lineTo(x + 2, y + 61 - ch);
        g.lineTo(x + 3, y + ch + dy);
        g.closePath();
        g.fillStyle = `rgb(${grade},${grade + 3},${grade - 5})`;
        g.fill();
        g.save();
        g.clip();
        for (let i = 0; i < 38; i++) {
          g.strokeStyle = i % 3 ? 'rgba(40,41,35,.09)' : 'rgba(204,199,163,.14)';
          const u = x + random.r(0, width), v = y + random.r(1, 66);
          g.beginPath(); g.moveTo(u, v); g.lineTo(u + random.r(3, 29), v + random.r(-2, 5)); g.stroke();
        }
        if (random() < .38) {
          g.strokeStyle = '#4b5146';
          g.beginPath(); g.moveTo(x + width * .52, y + 3);
          g.lineTo(x + width * .48, y + 18); g.lineTo(x + width * .59, y + 28); g.stroke();
        }
        g.restore();
        g.strokeStyle = 'rgba(30,32,28,.36)'; g.lineWidth = 3; g.stroke();
        x += width;
      }
    }
  }), [1, 1]);
  const paving = new T.MeshStandardMaterial({ map: tiles, vertexColors: true, roughness: .86 });
  paving.addEventListener('dispose', () => tiles.dispose());
  // One stone road climbs out of the gate, opens into the court and narrows at the landing.
  const path = new T.PlaneGeometry(73, 1, 146, 6);
  path.rotateX(-Math.PI / 2);
  path.translate(-15.9, 0, .3);
  const q = path.attributes.position, uv = path.attributes.uv;
  const colors = [];
  const court = new T.Color(0xd8dbc9), verge = new T.Color(0xa4a087);
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), edge = q.getZ(i) - .3;
    const width = 4.8 + 2.7 * (1 - T.MathUtils.smoothstep(Math.abs(x), 4, 19));
    const bend = -6 * (1 - T.MathUtils.smoothstep(x, -49, -32));
    const z = .3 + bend + edge * width + Math.sin(x * .56) * Math.abs(edge) * .23;
    q.setXYZ(i, x, heightAt(x), z);
    uv.setXY(i, (x + 42) / 5.8, (z + 5) / 5.8);
    court.clone().lerp(verge, T.MathUtils.smoothstep(Math.abs(edge), .26, .5)).toArray(colors, i * 3);
  }
  path.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  path.computeVertexNormals();
  K.add(path, paving, 0, 0, 0, { cast: false });
}

function willowWash(K) {
  const wash = ctex(cvs(1024, 384, (g, w, h) => {
    const random = rng(738);
    const color = g.createLinearGradient(0, 0, 0, h);
    color.addColorStop(0, 'rgba(66,87,102,0)');
    color.addColorStop(.56, '#637e84');
    color.addColorStop(1, '#334c50');
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    for (const [base, paint, count] of [[216, '#6e8989', 18], [256, '#557771', 20], [310, '#425e5c', 26]]) {
      g.fillStyle = paint;
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w + 12; x += 12) {
        const ridge = Math.sin(x * .013 + base) * 16 + Math.sin(x * .044 + base) * 8 + random.r(-4, 5);
        g.lineTo(x, base + ridge);
      }
      g.lineTo(w, h); g.fill();
      for (let i = 0; i < count; i++) {
        const x = random.r(0, w), y = base + random.r(-8, 20), tree = random.r(21, 66);
        g.strokeStyle = paint; g.lineWidth = random.r(2, 5);
        g.beginPath(); g.moveTo(x, y + 17); g.quadraticCurveTo(x - 4, y - tree * .56, x + 8, y - tree); g.stroke();
        for (let k = 0; k < 4; k++) {
          const dx = random.r(-33, 30);
          g.beginPath(); g.moveTo(x, y - tree * .42);
          g.quadraticCurveTo(x + dx * .6, y - tree - 15, x + dx, y - tree * .48); g.stroke();
        }
      }
    }
    for (let i = 0; i < 158; i++) {
      const x = random.r(-80, w), y = random.r(180, h);
      g.strokeStyle = `rgba(195,204,168,${random.r(.02, .12)})`; g.lineWidth = random.r(1, 4);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 54, y - 7, x + random.r(79, 154), y - 4); g.stroke();
    }
  }));
  const paper = new T.MeshBasicMaterial({
    map: wash, transparent: true, depthWrite: false, fog: true,
  });
  paper.addEventListener('dispose', () => wash.dispose());
  const ridge = K.add(new T.PlaneGeometry(114, 27), paper, 0, 7, -34, { cast: false });
  ridge.renderOrder = -1;
  return ridge;
}

function graves(K, M) {
  const random = rng(94), batches = new Map();
  const add = (mat, x, y, z, w, h, d, tilt = 0, skew = 0) => {
    const row = batches.get(mat) || [];
    row.push([x, y + h / 2, z, w, h, d, tilt, skew]);
    batches.set(mat, row);
  };
  const stone = (x, z, y, tall, yaw) => {
    const h = tall ? random.r(.7, 1.18) : random.r(.33, .67);
    const w = tall ? .52 : .58, tilt = random.r(-.105, .12);
    add(M.coping, x, y, z, w + .2, .14, .52, 0, yaw);
    add(M.stone, x, y + .12, z, w, h, .31, tilt, yaw);
    add(M.coping, x - tilt * .3, y + h + .12, z, w + .08, .08, .39, tilt, yaw);
    add(M.ink, x, y + h * .38, z + .159, .032, h * .35, .012, tilt, yaw);
  };
  for (let row = 0; row < 3; row++) {
    const z = -5.05 - row * 1.57;
    for (let x = -25 + row * .6; x < 14; x += 1.62) {
      if (x > -3.5 && x < 1.1 || x > 9 && row < 2) continue;
      const px = x + random.r(-.18, .18);
      stone(px, z + random.r(-.16, .16), heightAt(px) + row * .33 + .11, random() > .24, random.r(-.18, .18));
    }
    for (const [left, right] of [[-26, -3.7], [1.45, 13.3]]) {
      // Buttressed terraces leave the ceremonial stair open.
      const span = right - left;
      K.box(span, .34 + row * .32, 1.65, M.soil, (left + right) / 2, -.16, z + .27, { cast: false });
      for (let x = left + .42; x < right; x += .83) {
        const y = heightAt(x) + row * .29;
        add(M.stone, x, y - .12, z + .93, .815, .36, .42);
        add(M.coping, x, y + .22, z + .91, .82, .08, .47);
      }
    }
  }
  // Chiseled curb stones and offerings look like physical objects from the walking camera.
  for (let x = -31; x < 23; x += .86) {
    const width = 3.1 + .85 * (1 - T.MathUtils.smoothstep(Math.abs(x), 4, 15));
    add(M.coping, x, heightAt(x) - .04, .3 - width, .78, .18, .31, 0, random.r(-.12, .12));
    if (Math.abs(x) > 8 && random() > .38)
      add(M.stone, x, heightAt(x) - .08, .3 + width, .76, .14, .28, 0, random.r(-.14, .14));
  }
  for (const [mat, entries] of batches) {
    const geometry = new T.BoxGeometry(1, 1, 1);
    const mesh = new T.InstancedMesh(geometry, mat, entries.length);
    const dummy = new T.Object3D();
    entries.forEach(([x, y, z, w, h, d, tilt, yaw], i) => {
      dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, tilt);
      dummy.scale.set(w, h, d); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.castShadow = mat === M.stone;
    mesh.receiveShadow = true;
    geometry.addEventListener('dispose', () => mesh.dispose());
    K.S.add(mesh);
  }
}

export async function build(D) {
  const K = kit(D), { S, add, box, prop } = K;
  S.background = new T.Color(0x314650);
  S.fog = new T.Fog(0x647779, 18, 79);
  const M = {
    stone: pbr('rock_face', [.55, .65], { color: 0x92978b, rough: .94 }),
    coping: pbr('mossy_rock', [.8, .65], { color: 0xa3b59b, rough: .96 }),
    soil: pbr('mud_forest', [9, 2], { color: 0x787c65, rough: .98 }),
    wood: pbr('weathered_planks', [2, 5], { color: 0xa39474, rough: .9 }),
    roof: pbr('roof_tiles_14', [2, 2], { color: 0x687a80 }),
    ink: new T.MeshStandardMaterial({ color: 0x454338, roughness: 1 }),
    paper: new T.MeshStandardMaterial({ color: 0xd4b582, roughness: 1, side: T.DoubleSide }),
  };
  ground(K);
  const far = farPainting(D, 'w_graves', { v1: .65, z: -132, yb: -9 });
  willowLight(D, [far, willowWash(K)]);
  graves(K, M);

  // Processional stair, offering table and two guardians.
  for (let i = 0; i < 6; i++) box(3.75, .19 + .16 * i, .7, M.stone, -.95, -.1, -4.45 - .67 * i);
  box(4.2, .98, 2.1, M.stone, -.95, -.1, -9.75);
  for (const x of [-2.51, .61]) {
    box(.22, 2.25, .3, M.wood, x, .8, -9.45);
    box(.42, .19, .48, M.stone, x, .82, -9.45);
  }
  box(3.62, .21, .37, M.wood, -.95, 2.68, -9.45);
  box(4.05, .18, .6, M.roof, -.95, 3.01, -9.45);
  box(1.35, .6, .73, M.stone, -.95, .86, -9.75);
  box(1.58, .15, .92, M.coping, -.95, 1.46, -9.75);
  for (const x of [-3.08, 1.17]) {
    box(.62, .26, .6, M.stone, x, .23, -5.05);
    add(new T.CylinderGeometry(.2, .32, .52, 8), M.coping, x, .72, -5.05);
    add(new T.SphereGeometry(.21, 10, 8), M.stone, x, 1.12, -5.03);
  }

  // Camera-side grave enclosure. Keep height low beside the playable lane.
  for (const [start, count, z] of [[-23, 5, 4.6], [-12, 4, 5.4], [10, 4, 5.1], [18, 5, 4.55]]) {
    for (let i = 0; i < count; i++) {
      const x = start + .83 * i;
      const y = heightAt(x) - .16;
      const h = i === count - 1 ? .2 : .32 + .07 * (i % 2);
      box(.79, h, .52, M.stone, x, y, z);
      box(.68, .09, .63, M.coping, x, y + h, z);
    }
  }
  for (const [x, z, lean] of [[-20.3, 4.3, .13], [-9, 5.1, -.13], [12.1, 4.83, .08], [18.6, 4.23, -.16]]) {
    const y = heightAt(x) - .14;
    box(.84, .17, .63, M.coping, x, y, z);
    const marker = box(.58, .53, .27, M.stone, x, y + .13, z);
    marker.rotation.z = lean;
  }

  // West boundary and the spillway at the mill end. Both stay outside the combat marks.
  for (const x of [-27.5, -25.5, -22, 19.4, 22.3]) {
    const y = heightAt(x), z = x < 0 ? -3.7 : -3.45;
    box(.62, .86, .62, M.stone, x, y - .03, z);
    box(.72, .11, .71, M.coping, x, y + .83, z);
  }
  landing(D, K, { from: 20.6, to: 57, z: .3, y: heightAt(20.6) });
  box(.55, .25, 5.02, M.coping, 20.6, heightAt(20.6) - .235, .3);
  water(D, 43, -9.5, 82, 17, 0x3c4c44, {
    y: -.49, sky: ['#637264', '#374943'], flow: [.045, .012], scale: 5,
  });
  // Seen from the graves before reaching the crossing. The mill-side scene uses the same wheel.
  millWheel(D, K, 32.5, 1.8, -10.8);
  box(5.8, .22, .6, M.wood, 30.2, 4.37, -10.8);
  for (const x of [27.5, 32.8]) box(.33, 5.03, .38, M.wood, x, -.8, -11.5);

  // Quiet paper prayers move under low stone hoods, with no emissive bulbs along the lane.
  for (const [x, z] of [[-19.3, -3.78], [-6.8, -4.25], [6.8, -4.25], [18, -3.7]]) {
    const y = heightAt(x);
    box(.63, .25, .54, M.stone, x, y, z);
    box(.16, .89, .23, M.stone, x, y + .25, z);
    box(.62, .13, .49, M.coping, x, y + 1.12, z);
    const note = add(new T.PlaneGeometry(.23, .35), M.paper, x + .16, y + .88, z + .17, { cast: false });
    D.updaters.push(t => { note.rotation.y = Math.sin(t * 1.35 + x) * .25; });
  }
  for (const [x, z, h] of [[-23, -8.5, 7.4], [-9.8, -10, 10.2], [16, -12, 8.4], [24, -16, 9.9]]) {
    await prop('rg_willow', x, z, h, { y: .4, tint: 0x9baca0, sway: .026, blob: false });
  }
  // The camera-side willow crowns frame the ends; keep them out of the duel's center.
  for (const [x, z, h] of [[-27, 6.1, 6.8], [31, 6.5, 6.4]]) {
    await prop('rg_willow', x, z, h, { y: heightAt(x) - .13, tint: 0x829587, sway: .032, fadeNear: true, shadow: false, blob: false });
  }
  const foliage = { tint: 0x879c6d, h: .62, blob: false };
  for (const [x, z] of [[-21, 3.75], [-15, -4.1], [-6, -4.4], [7.6, -4.25], [13.4, 3.66], [21, -3.9]]) {
    await prop('ferns', x, z, foliage.h, { y: heightAt(x) - .055, tint: foliage.tint, blob: foliage.blob });
  }
}
