// A single hinged model supplies the closed, opening and open states.
import { T } from './diorama.js';

const LID_OPEN = -1.95;
export function makeRoamChest(D, item) {
  const rare = item.kind === 'rchest';
  const root = new T.Group();
  root.position.set(item.x, item.y || 0, item.z);
  root.rotation.y = item.yaw ?? -.14;
  const wood = new T.MeshStandardMaterial({ color: rare ? 0x583758 : 0x704332, roughness: .84 });
  const grain = new T.MeshStandardMaterial({ color: rare ? 0x775477 : 0x98644b, roughness: .86 });
  const brass = new T.MeshStandardMaterial({ color: rare ? 0xdfbf76 : 0xbb975e, metalness: .28, roughness: .62 });
  const inside = new T.MeshStandardMaterial({ color: 0x2e2422, roughness: 1 });
  const box = (parent, mat, w, h, d, x, y, z) => {
    const piece = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    piece.position.set(x, y, z);
    piece.castShadow = piece.receiveShadow = true;
    parent.add(piece);
  };
  const lid = new T.Group();
  lid.position.set(0, .38, -.30);
  root.add(lid);
  box(root, inside, .94, .08, .59, 0, .09, 0);
  for (const y of [.15, .26, .36]) {
    for (const z of [-.28, .28]) box(root, y === .26 ? grain : wood, .98, .094, .065, 0, y, z);
    for (const x of [-.46, .46]) box(root, wood, .064, .094, .52, x, y, 0);
  }
  for (const x of [-.34, .34]) {
    box(root, brass, .062, .33, .019, x, .24, .318);
    box(lid, brass, .066, .025, .63, x, .17, .30);
    box(lid, brass, .066, .149, .025, x, .085, .61);
    box(root, wood, .20, .08, .53, x, .04, 0);
  }
  box(lid, wood, 1.02, .15, .62, 0, .08, .30);
  box(lid, grain, .98, .028, .54, 0, .164, .30);
  box(lid, brass, rare ? .20 : .14, .15, .043, 0, .025, .635);
  box(lid, inside, .028, .048, .008, 0, .024, .661);
  root.scale.setScalar(item.h / .68);
  D.scene.add(root);

  lid.rotation.x = item.done ? LID_OPEN : 0;
  let elapsed = null;
  D.updaters.push((_, dt) => {
    if (elapsed === null) return;
    elapsed = Math.min(.52, elapsed + dt);
    lid.rotation.x = LID_OPEN * T.MathUtils.smoothstep(elapsed, .04, .46);
    if (elapsed >= .52) elapsed = null;
  });
  return { mesh: root, open() { if (elapsed === null && lid.rotation.x === 0) elapsed = 0; } };
}
