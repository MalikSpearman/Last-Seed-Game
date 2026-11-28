// Small compositions along the walkable route. The third coordinate is measured from the lane.
import { T } from './diorama.js';
import { animateResident } from './resident_motion.js';
import { IMG } from './kit.js';

const places = {
  w_graves: [[.34,'resident_custodian',-2.4,1.57],[.21,'ferns',2.7,.55],[.24,'sticks',2.5,.8],[.78,'rg_iris',-2.5,.74]],
  w_mill: [[.56,'resident_miller',-2.2,1.76],[.15,'potted:rg_iris',2.95,.75],[.18,'sticks',2.8,.65],[.62,'rp_barrel',-2.4,.88],[.65,'rp_crates',-2.45,.74]],
  w_village: [[.22,'rg_bicycle',-2.8,1.25],[.30,'resident_farmer',-2.1,1.68],[.38,'resident_ferryman',-2.35,1.65],[.72,'potted:rg_lily',2.9,.65]],
  bamboo: [[.75,'resident_weaver',-2.2,1.55],[.81,'resident_attendant',-2.4,1.63],[.13,'sticks',2.9,.85],[.32,'ferns',2.6,.66],[.76,'rg_bamclump',-3.1,1.55]],
  road: [[.67,'resident_painter',-2.25,1.7],[.22,'rg_mbush',2.9,.87],[.24,'sticks',2.65,.66],[.7,'rg_bicycle',-2.5,1.24]],
  festival: [[.27,'rg_taiko',-2.65,1.22],[.32,'resident_drummer',-2.2,1.55],[.37,'resident_teahost',-2.4,1.65],[.74,'potted:rg_mbush',2.8,.78]],
  sakebar: [[.68,'resident_dishwasher',-2.1,1.65],[.23,'rp_barrel',-2.3,.92],[.26,'rp_barrel',-2.65,.73],[.62,'resident_cook',-2.2,1.67],[.67,'rg_ramen',-2.8,1.06]],
  nw_street: [[.40,'resident_mechanic',-2.4,1.64],[.24,'rg_bicycle',-2.6,1.3],[.3,'resident_courier',-2.25,1.65],[.74,'rg_scooter',-2.8,1.37]],
  nw_teahouse: [[.56,'resident_florist',-2.30,1.59],[.24,'potted:rg_iris',2.6,.68],[.28,'rg_mossrock',2.85,.42],[.67,'resident_teahost',-2.45,1.59]],
  nw_snack: [[.26,'rp_crates',-2.2,.78],[.57,'resident_grower',-2.25,1.56],[.67,'resident_cook',-2.5,1.66]],
  nw_roof: [[.56,'resident_commuter',-2.3,1.65],[.24,'potted:ferns',2.8,.53],[.29,'rg_mossrock',2.64,.34],[.7,'rp_crates',-2.25,.7]],
  nw_express: [[.30,'resident_clerk',-2.2,1.67],[.19,'rg_scooter',-2.6,1.32],[.24,'rp_crates',-2.85,.72],[.72,'sticks',2.6,.53]],
  harbor: [[.40,'resident_fishmonger',-2.3,1.59],[.23,'rg_fishrack',-2.8,1.55],[.31,'resident_shipwright',-2.15,1.67],[.7,'rp_barrel',2.48,.77],[.73,'ropes',2.75,.92]],
  e_dojo: [[.21,'ropes',2.6,.8],[.26,'potted:ferns',2.8,.64],[.38,'resident_sweeper',-2.2,1.7],[.47,'resident_apprentice',-2.45,1.7]],
  e_light: [[.42,'resident_keeper',-2.35,1.72],[.2,'rg_mossrock',2.75,.53],[.25,'potted:rg_iris',2.93,.7],[.7,'ropes',-2.35,.95],[.74,'rp_crates',-2.6,.75]],
  e_whale: [[.33,'resident_dockhand',-2.3,1.72],[.42,'resident_netter',-2.4,1.68],[.18,'sticks',2.65,1.13],[.22,'rg_mossrock',2.8,.42],[.65,'ropes',-2.6,1.02],[.7,'rg_fishrack',-2.84,1.38]],
};

function debris(scene, kind, x, y, z, size) {
  const group = new T.Group();
  group.position.set(x, y + .015, z);
  group.scale.setScalar(size);
  const mat = new T.MeshStandardMaterial({color:kind === 'sticks' ? 0x68533e : 0xa48560, roughness:.97});
  if (kind === 'sticks') {
    for (const [dx,dz,length,yaw,radius] of [[0,0,1.08,.43,.045],[.24,-.11,.38,1.29,.027],[-.44,.2,.49,-.5,.032]]) {
      const m = new T.Mesh(new T.CylinderGeometry(radius*.48,radius,length,6),mat);
      m.rotation.set(0,yaw,Math.PI/2,'YXZ'); m.position.set(dx,radius,dz); group.add(m);
    }
  } else {
    for (let i=0;i<3;i++) {
      const m=new T.Mesh(new T.TorusGeometry(.26+i*.026,.032,5,20),mat);
      m.rotation.x=Math.PI/2; m.position.set(i*.05,.032+i*.045,0); group.add(m);
    }
  }
  group.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
  scene.add(group);
}


function planter(scene, x, y, z, size) {
  const clay = new T.MeshStandardMaterial({ color: 0x815b4e, roughness: .96 });
  const height = size * .34;
  const radius = size * .35;
  const pot = new T.Mesh(new T.CylinderGeometry(radius, radius*.72, height, 9), clay);
  pot.position.set(x, y+height/2, z);
  pot.receiveShadow = true;
  scene.add(pot);
  const rim = new T.Mesh(new T.TorusGeometry(radius, height*.10, 5, 9), clay);
  rim.rotation.x = Math.PI/2;
  rim.position.set(x, y+height, z);
  scene.add(rim);
  return y+height;
}

export async function dressRoute(D, zone, path) {
  if (!places[zone] || !path.length) return;
  const first = path[0], last = path[path.length-1];
  D.scene.updateMatrixWorld(true);
  const surfaces = [];
  D.scene.traverseVisible(o => {
    if (o.isMesh && !o.isInstancedMesh && !o.userData.ink) surfaces.push(o);
  });
  const ray = new T.Raycaster(), down = new T.Vector3(0,-1,0);
  let residentIndex = 0;
  for (const [fraction,kind,offset,size] of places[zone]) {
    const x = first.x + (last.x-first.x)*fraction;
    const p = path.reduce((a,b) => Math.abs(a.x-x) < Math.abs(b.x-x) ? a : b);
    const z = p.z+offset;
    ray.set(new T.Vector3(x,p.y+1.2,z),down);
    ray.far = 2.6;
    const hit = ray.intersectObjects(surfaces,false).find(h =>
      h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > .65
    );
    if (!hit) continue;
    let y = hit.point.y;
    if (kind === 'sticks' || kind === 'ropes') {
      debris(D.scene,kind,x,y,z,size);
      continue;
    }
    const person = kind.startsWith('resident_');
    let sprite = kind;
    if (kind.startsWith('potted:')) {
      sprite = kind.slice(7);
      y = planter(D.scene,x,y,z,size);
    }
    const mesh = await D.prop(IMG(sprite),x,z,size,{
      y, tint: person ? 0xf0e5d5 : 0xe1ddcd,
      sway: /ferns|iris|bush|lily|clump/.test(sprite) ? .024 : 0,
      blob: person, fadeNear: offset>0 && size>.65
    });
    if (person && !document.body.classList.contains('reduce') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animateResident(D, mesh, kind.slice(9), fraction + residentIndex++*.48);
    }
  }
}
