// Frostbell Commons, a stand-alone winter village.
import { T, tex } from './diorama.js';
import { IMG, kit, pbr, rail } from './kit.js';
import { shopfront } from './commons_shopfronts.js';
import { animateResident } from './resident_motion.js';

const route = pts => pts.map(([x,z,w]) => ({x,z,w,y:0}));
export const paths = [
  route([[-15,3.1,1.5],[-9,2.6,2],[-4,2,2],[3,2,2.25],[12,-1,1.85],[16,-1.3,1.5]]),
  route([[-9,2.6,1.5],[-7,0,1.5],[-7,-3.5,1.25]]),
  route([[1,2,1.75],[2,-2,1.5],[4,-7.3,1.25]]),
  route([[8,.4,1.65],[10,-3,1.5],[12,-5,1.3]]),
];

export async function buildCommons(D) {
  const K = kit(D), {box,add} = K;
  D.scene.background = new T.Color(0xcbd6da);
  D.scene.fog = new T.Fog(0xc4cfd0,27,84);
  D.moonlight({color:0xffdfb3,intensity:1.8,dir:[-.65,1,.45],ambient:0xb5bfca,ambientI:1.4,sky:0xc0d3df,ground:0x77705d});
  D.renderer.toneMappingExposure = 1.08;
  D.setFX({});
  D.post.uniforms.amt.value = .34;
  D.post.uniforms.band.value = .39;
  D.post.uniforms.vig.value = .18;
  const ink = new T.MeshBasicMaterial({color:0x302638,side:T.BackSide});
  function outline(mesh, width) {
    mesh.geometry.computeBoundingBox();
    const size=mesh.geometry.boundingBox.getSize(new T.Vector3());
    const shell=new T.Mesh(mesh.geometry,ink);
    shell.scale.set(1+width/size.x,1+width/size.y,1+width/size.z);
    shell.userData.ink=true;
    mesh.add(shell);
    return mesh;
  }
  const painted = name => tex(IMG('commons_'+name));
  const wood = pbr('worn_planks',[2,1],{color:0x91725d,rough:.9});
  const slate = pbr('roof_tiles_14',[3.5,2],{color:0x777e86,rough:.9});
  const stone = pbr('mossy_rock',[2,1],{color:0xa69c8d,rough:.98});
  const plaster = new T.MeshStandardMaterial({color:0xd4c1a0,roughness:1});
  const gold = new T.MeshStandardMaterial({color:0xc99550,metalness:.38,roughness:.49});
  const cloth = new T.MeshStandardMaterial({color:0x9e333b,roughness:.95});
  const back = new T.MeshBasicMaterial({map:painted('ridge'),fog:false});
  add(new T.PlaneGeometry(142,48),back,0,9,-49,{cast:false});
  add(new T.PlaneGeometry(100,66),new T.MeshStandardMaterial({map:painted('ground'),roughness:1}),0,0,-7,{rx:-Math.PI/2,cast:false});

  function house(x,z,w,h,d,front,yaw) {
    const g = new T.Group(); g.position.set(x,0,z); g.rotation.y=yaw; D.scene.add(g);
    const opts={to:g};
    outline(box(w+.18,.36,d+.18,stone,0,0,0,opts),.075);
    box(w,h,.17,plaster,0,.3,-d/2,opts);
    shopfront(D,K,g,front,w,h,d,wood);
    for(const xx of [-w/2,w/2]) {
      box(.15,h+.1,d,plaster,xx,.26,0,opts);
      for(const yy of [.72,h-.33]) box(.18,.1,d+.05,wood,xx,yy,0,opts);
      for(const zz of [-d/2,0,d/2]) box(.22,h+.14,.22,wood,xx,.25,zz,opts);
    }
    // An extruded gable closes the roof from oblique walking views.
    const gable=new T.Shape();
    gable.moveTo(-w/2,0); gable.lineTo(w/2,0); gable.lineTo(0,w*.32); gable.closePath();
    add(new T.ExtrudeGeometry(gable,{depth:d,bevelEnabled:false}),plaster,0,h+.28,-d/2,opts);
    const windowY=h+.32+w*.115;
    K.add(new T.TorusGeometry(w*.056,.045,6,16),wood,0,windowY,d/2+.13,opts);
    const pane=new T.MeshBasicMaterial({color:front==='kitchen'?0xc59552:0x737262});
    K.add(new T.CircleGeometry(w*.054,16),pane,0,windowY,d/2+.105,opts);
    for(const dx of [-.018,.018]) box(.035,w*.097,.03,wood,dx*w,windowY-w*.048,d/2+.13,opts);
    box(.18,w*.32,.16,wood,0,h+.3,d/2+.04,opts);
    for (const side of [-1,1]) {
      const brace=box(.12,w*.28,.17,wood,side*w*.24,h+.30,d/2+.035,opts);
      brace.rotation.z=side*.73;
    }
    box(w+.22,.17,d+.2,wood,0,h+.26,0,opts);
    const angle=Math.atan(.64), half=w/2+.43;
    for(const side of [-1,1]) {
      const roof=add(new T.BoxGeometry(half/Math.cos(angle),.16,d+.91),slate,side*half/2,h+.3+w*.32-half*.32,0,opts);
      roof.rotation.z=-side*angle; outline(roof,.095);
    }
    box(.23,.18,d+.98,wood,0,h+.3+w*.32,0,opts);
    box(.54,h*.65,.67,stone,w*.25,h*.91,-d*.22,opts);
  }
  house(-8.3,-8.6,6.4,3.25,4.6,'kitchen',.05);
  house(-18,-5,5.4,3.9,4.3,'dyer',.32);
  house(14.4,-10.3,6.1,3.6,4.3,'workshop',-.25);
  house(3,-19,6.8,5,5.4,'lodge',.16);
  house(-13,-20,4.9,4.1,4,'lodge',-.23);
  house(23,-15,4.8,3.6,4.2,'dyer',-.43);

  // Well apron, rail and practice pad sit beside three different branches off the commons.
  outline(add(new T.CylinderGeometry(1,1.13,.75,12),stone,-2,.37,-2.3),.085);
  add(new T.CylinderGeometry(.84,.84,.04,16),new T.MeshStandardMaterial({color:0x273e40}),-2,.76,-2.3);
  for(const dx of [-.85,.85]) box(.17,2.3,.19,wood,-2+dx,0,-2.3);
  box(2.2,.2,.25,wood,-2,2.16,-2.3);
  rail(K,[[8,-6.3],[15,-6.3]],{mat:wood,h:.86,step:2});
  box(.69,1.5,.62,wood,10.6,0,-5.55);
  add(new T.CylinderGeometry(.36,.35,.78,10),cloth,10.6,1.24,-5.55);
  const ropeMat=new T.MeshStandardMaterial({color:0x907353,roughness:.99});
  add(new T.CylinderGeometry(.036,.036,1.03,6),ropeMat,-2.12,1.69,-2.3);
  add(new T.CylinderGeometry(.18,.145,.31,8),wood,-2.12,1.05,-2.3);
  rail(K,[[-15,6.2],[-10,6.5]],{mat:wood,h:.68,step:1.9});
  rail(K,[[8,5.5],[11,5.8],[14.5,5.2]],{mat:wood,h:.68,step:1.9});
  // Village bell on its own timber gantry.
  for(const dx of [-1,1]) box(.25,3.4,.3,wood,4+dx,0,-8.3);
  box(2.8,.31,.38,wood,4,3.2,-8.3);
  outline(add(new T.LatheGeometry([[.09,.58],[.33,.46],[.46,.27],[.5,-.16],[.59,-.32],[.57,-.39],[.48,-.32]].reverse().map(([x,y])=>new T.Vector2(x,y)),24),gold,4,2.52,-8.3),.072);
  box(.08,1.1,.08,wood,4,1.55,-8.3);
  for(const side of [-1,1]) {
    box(.16,4.2,.16,wood,4+side*2.4,0,-10.3);
    const flag=box(.82,2.1,.055,cloth,4+side*2.4,1.92,-10.3);
    D.updaters.push(t=>{flag.rotation.y=.11*Math.sin(t*1.2+side);});
  }
  const bark = [[-2,-7.1,7.9,'oak'],[-14,-10.3,6.4,'fir'],[8,-14,7.6,'fir'],[20,-4.8,5.6,'fir'],[-18,8,4.8,'fir'],[16.5,7.9,4.1,'fir'],[-21,-19,9,'oak'],[24,-24,9.1,'oak']];
  for(const [x,z,h,type] of bark) await D.prop(IMG('commons_'+type),x,z,h,{sway:.005,fadeNear:z>0,blob:true});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('reduce');
  for(const [role,x,z,h] of [['teahost',-8.1,-5.55,1.78],['weaver',-12.2,1.2,1.67],['sweeper',12.4,-5.95,1.77],['painter',6,-14,1.65]]) {
    const person=await D.prop(IMG('resident_'+role),x,z,h,{blob:true});
    if(!reduced) animateResident(D,person,role,.35);
  }
}
