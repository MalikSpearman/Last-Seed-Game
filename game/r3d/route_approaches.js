// The walking limits are computed first. These continuations only dress the view beyond them.
import { T } from './diorama.js';

const approaches = {
  road:         { half: 2.7, bend: -.9 },
  festival:     { half: 2.9, bend: .45 },
  w_village:    { half: 2.8, bend: -.6, piles: true },
  w_mill:       { half: 2.8, bend: -.6, piles: true, sides: [1] }, // the west side already joins the millrace
  harbor:       { half: 3, bend: .65, piles: true },
  e_dojo:       { half: 2.4, bend: -.5, piles: true },
  e_light:      { half: 2.35, bend: .9, depth: 1.6 },
  e_whale:      { half: 2.5, bend: .55, piles: true },
  nw_roof:      { half: 1.65, bend: -.18, depth: .45 },
};

// Intersect the original top triangles with a cross-section. Interpolate *their* UVs so
// paving courses (including the curved Sunset Road) and plank widths meet at the joint.
function section(mesh, z) {
  const g = mesh.geometry, pos = g.attributes.position, uv = g.attributes.uv;
  const points = [];
  const verts = [0, 1, 2].map(() => new T.Vector3());
  const tex = [0, 1, 2].map(() => new T.Vector2());
  for (let n = 0; n < (g.index?.count ?? pos.count); n += 3) {
    for (let k = 0; k < 3; k++) {
      const i = g.index ? g.index.getX(n + k) : n + k;
      verts[k].fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      tex[k].fromBufferAttribute(uv, i);
    }
    if (T.Triangle.getNormal(...verts, new T.Vector3()).y < .9) continue;
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, a = verts[i], b = verts[j];
      if ((a.z < z) === (b.z < z)) continue;
      const t = (z - a.z) / (b.z - a.z);
      points.push({ p: a.clone().lerp(b,t), uv: tex[i].clone().lerp(tex[j],t) });
    }
  }
  points.sort((a,b) => a.p.x - b.p.x);
  return points.length >= 2 ? [points[0], points[points.length-1]] : null;
}

export function extendApproaches(scene, zone, path) {
  const design = approaches[zone];
  if (!design) return;
  const floor = scene.getObjectByName(zone === 'road' ? 'Festival Road continuous paving' : 'route-surface');
  if (!floor) return;
  floor.updateWorldMatrix(true, false);
  for (const dir of design.sides || [-1, 1]) {
    const end = dir < 0 ? path[0] : path[path.length-1];
    const cut = [section(floor,end.z-design.half),section(floor,end.z+design.half)];
    if (cut.some(row => !row)) continue;
    const pos = [], uv = [], top = [], sides = [];
    const depth = design.depth ?? (design.piles ? .34 : .13);
    const edge = dir < 0 ? 0 : 1;
    for (const distance of [0, 3, 7, 14, 23]) {
      const t = Math.min(1, distance/12);
      const shift = design.bend*t*t;
      for (let j = 0; j < 2; j++) {
        const [left,right] = cut[j], start = cut[j][edge];
        const dx = distance*dir;
        const dz = shift + (j ? -1 : 1)*.23*t;
        const coords = start.uv.clone()
          .addScaledVector(right.uv.clone().sub(left.uv), dx/(right.p.x-left.p.x))
          .addScaledVector(cut[1][edge].uv.clone().sub(cut[0][edge].uv), dz/(design.half*2));
        const x = start.p.x+dx, y = start.p.y, z = start.p.z+dz;
        pos.push(x,y,z,x,y-depth,z);
        uv.push(coords.x,coords.y,coords.x,coords.y-depth*.12);
        if (design.piles && [3,7,14].includes(distance)) {
          const pile = new T.Mesh(new T.BoxGeometry(.26,3,.26), new T.MeshStandardMaterial({color:0x554842,roughness:.94}));
          pile.position.set(x,y-1.5,z+(j ? -.16 : .16));
          scene.add(pile);
        }
      }
      const i = pos.length / 3 - 4;
      if (!i) continue;
      const quad = (list,a,b,c,d) => list.push(...(dir>0 ? [a,b,c,b,d,c] : [a,c,b,b,c,d]));
      quad(top,i-4,i-2,i,i+2);
      quad(sides,i-3,i-4,i+1,i);
      quad(sides,i-2,i-1,i+2,i+3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex([...top,...sides]);
    g.computeVertexNormals();
    // Separate normals at the rim so the top stays as flat as the neighboring original surface.
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    g.dispose();
    const apron = new T.Mesh(flat, floor.material);
    apron.name = 'route approach';
    apron.receiveShadow = true;
    scene.add(apron);
  }
}
