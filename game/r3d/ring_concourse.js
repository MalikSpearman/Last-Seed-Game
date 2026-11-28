// The public plaza follows the OUTSIDE of the south gatehouse. The match loads its own interior scene.
import {footprint} from './concourse_collision.js';
import {placeRoster} from './concourse_cast.js';
import {T,tex} from './diorama.js';
import {tournamentDaylight,bracketEmblem} from './tournament_identity.js';
import {kit, pbr, rail, IMG, cvs, ctex, bannerTex, pagoda, shojiMat} from './kit.js';
import {animateResident} from './resident_motion.js';

export const entry={x:0,z:19};
const lane=(points,w)=>points.map(([x,z])=>({x,z,y:0,w}));
export const paths=[
  lane([[-33,-6.6],[-28,-6.2],[-26,-3.25],[-23,-.5],[-19,2],[-17.4,6],[-16.7,9.85],[-13,10],[-8,13],[-4,14.6],[0,15.2],[4,14.6],[8,13],[13,10],[17,6],[19,2],[23,-.5],[26,-3.0],[28,-4.8],[33,-5.0]],1.5),
  lane([[0,20],[0,15.2],[0,9.2]],1.65),
];

export async function buildConcourse(D,cast) {
  tournamentDaylight(D);
  D.renderer.toneMappingExposure=1.22;
  D.setFX({}); D.post.uniforms.amt.value=.42; D.post.uniforms.vig.value=.20;
  const K=kit(D), {box,add}=K;
  const walls=[];
  function solid(...args){
    const mesh=box(...args);walls.push(footprint(mesh));return mesh;
  }
  const wood=pbr('worn_planks',[2,1],{color:0x90614d,rough:.82});
  const stone=pbr('castle_wall_slates',[2,1],{color:0xcfbca6,rough:.88});
  const mat=color=>new T.MeshStandardMaterial({color,roughness:.79});
  const ink=mat(0x2b202e),red=mat(0x961e32),bronze=mat(0xc5964c),china=mat(0xf3d7ab);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('rm');

  // The painted upper bowl lines up with the modeled gatehouse. A wide field of roofs
  // also fills the oblique views from the ticket arcade and the supporters’ terrace.
  const vista=new T.MeshBasicMaterial({map:tex(IMG('tournament_day_panorama')),fog:false,toneMapped:false});
  add(new T.PlaneGeometry(174,58),vista,0,2,-65,{cast:false});
  // The solid gallery bays curve away from the entrance. The public paving and stands are on
  // opposite sides of this wall. The recessed passage between the gate piers is the sightline in.
  const pavers=pbr('rock_tile_floor',[22,16],{color:0xd3c4af,rough:.93});
  add(new T.PlaneGeometry(112,82),pavers,0,-.025,10,{rx:-Math.PI/2,cast:false});
  const sandstone=pbr('rock_tile_floor',[1,1],{color:0xe0c695,rough:.91,ns:.25});
  const vermilion=pbr('worn_planks',[.5,2],{color:0xba5950,rough:.84,ns:.32});
  const roof=pbr('roof_tiles_14',[3,1],{color:0x696676,rough:.82,ns:.47});
  const plaster=new T.MeshLambertMaterial({color:0xe3d1aa});
  const banner=new T.MeshLambertMaterial({map:ctex(bannerTex({field:['#c83e36','#872539'],trim:'#f7cb6d',emblem:bracketEmblem})),side:T.DoubleSide,alphaTest:.4});
  // Borrow spectators directly from the painted Tournament Ring. Each gallery bay samples
  // one row of the same illustration, aligned behind the physical posts and railing.
  const spectators=new T.MeshBasicMaterial({map:tex(new URL('../img/arena.webp',import.meta.url).href),color:0xf3ddd7});
  const windowScreen=shojiMat(61,[3,1],{paper:'#c8a86c',frame:'#592d2e',ei:.14});
  const bay=[ [3.1,4.7],[8.6,4.1],[14,2.2],[19,-.3],[23.8,-4.0],[28,-8.6],[32,-15] ];
  for(const side of [-1,1]){
    for(let i=1;i<bay.length;i++){
      const [a,b]=[bay[i-1],bay[i]],dx=side*(b[0]-a[0]),dz=b[1]-a[1],len=Math.hypot(dx,dz);
      const x=side*(a[0]+b[0])/2,z=(a[1]+b[1])/2,yaw=-Math.atan2(dz,dx);
      const o={ry:yaw};
      box(len+.14,3.95,1.40,stone,x,0,z,o);
      solid(len+.28,.34,1.75,sandstone,x,0,z,o);
      box(len+.25,.28,1.86,sandstone,x,3.74,z,o);
      box(len+.15,.95,1.14,plaster,x,3.99,z,o);
      box(len+.4,.29,2.05,roof,x,4.9,z,o);
      const bx=side*b[0],bz=b[1];
      box(.56,5.20,1.92,vermilion,bx,0,bz,o);
      solid(.81,.32,2.03,sandstone,bx,0,bz,o);
      box(.78,.19,1.98,roof,bx,5.12,bz,o);
      if(i%2){
        const face=Math.atan2(side*(a[1]-b[1]),b[0]-a[0]);
        const flag=add(new T.PlaneGeometry(1.62,3.15),banner,x+.95*Math.sin(face),2.57,z+.95*Math.cos(face),{ry:face});
        if(!reduced)D.updaters.push(t=>{flag.rotation.y=face+.026*Math.sin(t*1.15+i);});
      }
      // The upper covered gallery is seen from street level above the outer wall.
      const gx=x-side*1.35,gz=z-3.3;
      const panel=new T.Group();panel.position.set(x,4.12,z);panel.rotation.y=side===1?yaw:yaw-Math.PI;K.S.add(panel);
      box(len*.73,.53,.07,ink,0,0,.62,{to:panel});
      for(const u of [-.30,-.15,0,.15,.30])box(.055,.54,.08,wood,u*len,0,.68,{to:panel});
      box(len+.5,.44,2.8,stone,gx,5.02,gz,o);
      const crowdGeo=new T.PlaneGeometry(len+.1,1.44);
      const offset=((i+side+1)%3)*.052;
      const [l,r]=side<0?[.21+offset,.42+offset]:[.49+offset,.70+offset];
      crowdGeo.setAttribute('uv',new T.Float32BufferAttribute([l,.56,r,.56,l,.48,r,.48],2));
      add(crowdGeo,spectators,gx,6.13,gz-.35,{ry:side===1?yaw:yaw-Math.PI,cast:false});
      box(len+.48,.3,3.25,roof,gx,7.05,gz,o);
      box(.20,1.78,.22,vermilion,gx,5.36,gz+.64,o);
    }
  }
  // A genuine open arch and an eight-unit passage. A gold crest and lit portico terminate the view.
  const arch=new T.Shape();
  arch.moveTo(-3.15,0);arch.lineTo(-2.4,0);arch.lineTo(-2.4,2.2);
  arch.absarc(0,2.2,2.4,Math.PI,0,true);arch.lineTo(2.4,0);arch.lineTo(3.15,0);
  arch.lineTo(3.15,5.6);arch.lineTo(-3.15,5.6);arch.closePath();
  add(new T.ExtrudeGeometry(arch,{depth:1.35,bevelEnabled:false}),sandstone,0,0,4.20);
  for(const side of [-1,1]){
    solid(.36,4.6,8.65,stone,side*2.62,0,.25);box(.16,.16,7.8,bronze,side*2.32,.78,.30);
    box(1.54,5.12,2.4,vermilion,side*3.28,0,4.55);
    solid(1.86,.5,2.73,sandstone,side*3.28,0,4.55);
    const hanging=add(new T.PlaneGeometry(1.06,2.93),banner,side*3.28,3.07,5.82);
    if(!reduced)D.updaters.push(t=>{hanging.rotation.z=.014*Math.sin(t*.9+side);});
    // Fans collect outside the gates under alternating triangular bunting.
    const verts=[], colors=[];
    for(let j=0;j<13;j++){
      const u=j/13,next=(j+1)/13, pos=t=>[side*(4+t*18),5.92-1.28*Math.sin(Math.PI*t),7.15-t*6];
      const a=pos(u),b=pos(next),m=pos((u+next)/2);m[1]-=.48;
      verts.push(...a,...b,...m);const c=new T.Color(j%3===0?0xe1ab50:j%3===1?0xaa2f36:0xf0debb);
      for(let k=0;k<3;k++)colors.push(c.r,c.g,c.b);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    add(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0,{cast:false});
  }
  pagoda(K,D,0,4.05,{w:7.85,d:3.4,h:1.4,tiers:1,y:5.55,wall:plaster,roof,beam:vermilion,lamp:false});
  box(5.32,.35,7.12,wood,0,4.56,.23);
  box(6.72,.77,.09,ink,0,5.96,5.80);
  for(let i=-5;i<=5;i++)box(.075,.77,.12,vermilion,i*.57,5.96,5.89);
  box(7.45,.12,.24,bronze,0,5.83,5.83);
  for(const side of [-1,1]){
    // Roof towers and the planted outer street hide the ends of the two cutaway galleries.
    pagoda(K,D,side*32,-18.4,{w:7.25,d:5.2,h:4.4,tiers:2,y:0,wall:windowScreen,roof,beam:vermilion,lamp:false});
    for(const [off,z,h] of [[38,-16,7.7],[43,-18,6.4],[50,-20,8.1]]){
      box(4.4,.47,3.85,stone,side*off,0,z);
      await D.prop(IMG('sakura'),side*off,z,h,{y:.33,blob:false,sway:.007});
    }
    for(let j=0;j<3;j++){
      const x=side*(41+j*8),z=-26-j*1.4;
      pagoda(K,D,x,z,{w:7.5,d:5,h:3+j%2,tiers:1,wall:windowScreen,roof,beam:wood,lamp:false});
    }
    box(44,.82,1.15,sandstone,side*49,0,-17);
    box(44,.15,1.38,roof,side*49,.82,-17);
  }
  const portico=await D.prop(new URL('./img/ring_judges_pavilion.png',import.meta.url).href,0,-16.3,6.3,{blob:false,shadow:false});
  const id=D.billboards.indexOf(portico);if(id>=0)D.billboards.splice(id,1);

  function sign(label,width,x,y,z){
    const paint=ctex(cvs(512,96,(ctx,w,h)=>{
      ctx.fillStyle='#471722';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#cba660';ctx.lineWidth=5;ctx.strokeRect(5,5,w-10,h-10);
      ctx.fillStyle='#ffe5ae';ctx.font='bold 46px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,w/2,h/2+2,w-32);
    }));
    box(width+.08,.55,.13,ink,x,y-.28,z);
    add(new T.PlaneGeometry(width,.5),new T.MeshBasicMaterial({map:paint}),x,y,z+.075,{cast:false});
  }

  // Brass thresholds and dress stone define the gate axis without interrupting the paved street.
  for(const side of [-1,1]){
    box(.23,.065,9.2,sandstone,side*2.65,0,10.3);
    box(.045,.02,9.2,bronze,side*2.48,0,10.3);
  }
  sign('FIGHTERS’ GATE',4.3,0,5.10,5.77);

  // Gold-ribbed paper lanterns and stepped capstones frame the threshold at street level.
  for(const side of [-1,1]){
    const x=side*2.60,z=5.94;
    box(.15,.15,.85,wood,x,4.38,z-.33);
    box(.065,.38,.065,ink,x,4.08,z);
    add(new T.SphereGeometry(.36,12,8),china,x,3.73,z).scale.set(1,1.28,1);
    for(const y of [3.37,3.55,3.90,4.08]){
      const r=(y===3.37||y===4.08)?.24:.34;
      add(new T.CylinderGeometry(r,r,.045,12),bronze,x,y,z);
    }
    box(.09,.23,.09,vermilion,x,3.12,z);
  }

  // Koi's street concession: dark back, timber shelves and steam bowls under a striped canopy.
  const kx=-13,kz=7.95;
  solid(4.9,.92,.75,red,kx,0,kz+.35);solid(5.02,.12,1.05,wood,kx,.92,kz+.36);
  solid(4.8,2.54,.13,ink,kx,0,kz-1.03);box(4.6,.1,.51,wood,kx,1.43,kz-.72);
  for(const edge of [-1,1])solid(.12,.92,1.49,wood,kx+edge*2.34,0,kz-.32);
  for(const dx of [-2.25,2.25])box(.14,2.82,.14,bronze,kx+dx,0,kz+.38);
  for(let i=0;i<7;i++){
    const x=kx+(i-3)*.71;
    const canopy=box(.71,.12,2.02,i%2?red:china,x,2.73,kz-.24);canopy.rotation.x=.12;
    box(.71,.26,.08,i%2?red:china,x,2.47,kz+.73);
  }
  for(const dx of [-1.7,-1.25,1.45])add(new T.CylinderGeometry(.20,.10,.15,12),china,kx+dx,1.12,kz+.55);
  // The original painted festival stall supplies separate awning, lanterns and a patterned front.
  // Leave the service opening empty; the cook, shelf and bowls sit at three different depths.
  const cartPaint=new T.MeshLambertMaterial({map:tex(IMG('rg_yatai')),alphaTest:.45,side:T.DoubleSide});
  function cutout(uv,width,height,x,y,z){
    const [l,t,r,b]=uv,geo=new T.PlaneGeometry(width,height);
    geo.setAttribute('uv',new T.Float32BufferAttribute([l,1-t,r,1-t,l,1-b,r,1-b],2));
    return add(geo,cartPaint,x,y,z,{cast:false});
  }
  cutout([.03,.012,.98,.278],5.31,.77,kx,2.75,kz+.83);
  cutout([.12,.745,.88,.979],4.76,.89,kx,.47,kz+.76);
  for(const side of [-1,1]){
    cutout(side<0?[.008,.28,.145,.50]:[.851,.28,.993,.50],.54,.73,kx+side*2.35,2.1,kz+.77);
  }
  sign('KOI’S NOODLES',2.72,kx,3.28,kz+.86);
  await D.prop(cast.koi,kx, kz-.20,1.77,{y:.17,blob:false});

  // Each corner has a role: a practice pad and towel rail to the east, the check-in desk to the west.
  rail(K,[[11.5,7.2],[15,7.2]],{h:.96,mat:wood,step:1.65});
  box(.72,.73,.04,red,12.9,.27,7.31);solid(.48,1.58,.48,wood,14.15,0,7.35);
  add(new T.CylinderGeometry(.34,.31,.84,12),red,14.15,1.24,7.35);
  for(const y of [.91,1.53])add(new T.CylinderGeometry(.351,.351,.065,12),bronze,14.15,y,7.35);
  box(1.65,.77,.72,wood,-21.1,0,2.95);solid(1.77,.10,.77,bronze,-21.1,.77,2.95);
  box(.55,.07,.34,red,-21.0,.87,2.99);
  const rival=await D.prop(cast.rival,13.4,8.25,cast.ringHeight(cast.rivalId),{flip:true,blob:false,paperSource:cast.rivalSource,tint:cast.ghost?0xa9dbdb:0xffffff});
  if(!reduced) D.updaters.push(t=>{const phase=t%3.6,jab=phase<.5?Math.sin(Math.PI*phase/.5):0;rival.position.x=13.4+jab*.26;rival.rotation.z=-jab*.06;});

  // The wings are continuous with the south plaza. The arcade roof shelters the ticket
  // desk and bracket board; across the venue an open terrace surrounds the drum.
  const plank=pbr('worn_planks',[2,1],{color:0xa88460,rough:.88,ns:.45});
  function bench(x,z){
    solid(2.15,.14,.54,plank,x,.44,z);
    for(const side of [-1,1])box(.18,.44,.45,stone,x+side*.75,0,z);
  }
  for(const x of [-34,-30,-26]){
    box(.38,3.15,.42,vermilion,x,0,-8.85);
    solid(.6,.31,.73,sandstone,x,0,-8.85);
  }
  box(9.4,.24,2.15,roof,-30,3.18,-9.55);
  box(9.64,.12,2.34,ink,-30,3.10,-9.55);
  solid(8.7,2.65,.24,wood,-30,0,-10.45);
  solid(3.22,1.04,.98,plank,-32.4,0,-9.45);
  sign('TICKET ARCADE',2.85,-32.2,2.75,-8.75);
  solid(3.85,2.67,.22,ink,-29.25,0,-7.42);
  const pairCard=ctex(cvs(512,320,(ctx,w,h)=>{
    ctx.fillStyle='#e6cfa2';ctx.fillRect(0,0,w,h);ctx.fillStyle='#492c29';ctx.font='bold 30px Georgia';ctx.textAlign='center';ctx.fillText('TOURNAMENT DRAW',w/2,48);
    ctx.font='bold 20px Georgia';
    cast.pairings.slice(0,8).forEach(([first,second],i)=>{
      const col=i%2,row=Math.floor(i/2),px=col*244+130,py=92+row*56;
      ctx.fillStyle=i%2?'#78413e':'#493b41';ctx.fillText(first+'  /  '+second,px,py,222);
      ctx.fillRect(px-90,py+10,180,1);
    });
  }));
  add(new T.PlaneGeometry(3.62,2.27),new T.MeshBasicMaterial({map:pairCard}),-29.25,1.39,-7.29);
  // A framed notice case stands clear of the crowd wall, with two supports below the draw.
  for(const x of [-31.12,-27.38]){
    box(.13,2.77,.19,wood,x,0,-7.29);
    box(.24,.17,.26,bronze,x,2.72,-7.29);
  }
  box(4.02,.16,.37,roof,-29.25,2.69,-7.42);
  box(3.77,.10,.22,wood,-29.25,.16,-7.29);
  bench(-24.5,-5.25);
  // The covered lane narrows into a stone return wall beyond its last accessible bay.
  solid(.75,2.5,5.15,stone,-34.75,0,-7.5);
  box(.90,.17,5.27,roof,-34.75,2.50,-7.5);
  box(.88,.29,5.24,sandstone,-34.75,0,-7.5);
  for(const x of [25,29,33])bench(x,-8.9);
  rail(K,[[33.6,-10],[35.15,-7.2],[34.8,-3.4]],{h:1,mat:wood,step:1.6});
  for(const x of [25.3,32.3]){
    box(.18,4.24,.18,vermilion,x,0,-8.58);
    const pennon=add(new T.PlaneGeometry(.78,1.54),banner,x+.44,3.55,-8.52);
    if(!reduced)D.updaters.push(t=>pennon.rotation.y=.20*Math.sin(t*1.7+x));
  }
  const dx=28.2,dz=-6.65;
  for(const side of [-1,1]){
    const brace=box(.17,1.24,.9,wood,dx+side*.46,0,dz);brace.rotation.z=side*.25;
  }
  // Turn the playing face toward the terrace. Laced hide, rim tacks and beaters
  // distinguish the drum from the practice pad when approached from either wing.
  const drum=new T.Group();drum.position.set(dx,1.42,dz);drum.rotation.y=-.82;K.S.add(drum);
  add(new T.CylinderGeometry(.81,.81,1.24,24),vermilion,0,0,0,{rz:Math.PI/2,to:drum});
  const laces=[];
  for(const side of [-1,1]){
    add(new T.CylinderGeometry(.84,.84,.13,24),ink,side*.60,0,0,{rz:Math.PI/2,to:drum});
    add(new T.CylinderGeometry(.78,.78,.04,24),china,side*.69,0,0,{rz:Math.PI/2,to:drum});
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6,b=a+Math.PI/12;
      add(new T.SphereGeometry(.047,6,4),bronze,side*.72,.71*Math.cos(a),.71*Math.sin(a),{to:drum,cast:false});
      laces.push(side*.55,.82*Math.cos(a),.82*Math.sin(a),-side*.55,.82*Math.cos(b),.82*Math.sin(b));
    }
  }
  const cords=new T.BufferGeometry();cords.setAttribute('position',new T.Float32BufferAttribute(laces,3));
  drum.add(new T.LineSegments(cords,new T.LineBasicMaterial({color:0xf2ca8c})));
  for(const side of [-1,1])box(.075,.79,.075,wood,dx+side*.23,.18,dz+.46,{rz:side*.36});
  for(const [role,x,z] of [['keeper',-32.4,-9.85],['drummer',29.65,-6.55],['attendant',-24.3,-4.15],['weaver',30.2,-8.02]]){
    const source=IMG('resident_'+role);
    const npc=await D.prop(await cast.paperURL(source),x,z,1.67,{blob:false,paperSource:source});if(!reduced)animateResident(D,npc,role,.32);
  }
  await placeRoster(D,cast,reduced);
  const visitor={x:cast.returnGuest?-14.8:-17.8,z:cast.returnGuest?9.56:4.2};
  for(const [role,x,z] of [[cast.visitor,visitor.x,visitor.z],['clerk',-21.35,2.28],['teahost',-10.1,10.4],['apprentice',16.5,4.15]]){
    const source=IMG('resident_'+role);
    const person=await D.prop(await cast.paperURL(source),x,z,1.65,{blob:false,paperSource:source});if(!reduced)animateResident(D,person,role,.3);
  }
  return {walls,stations:[
    {station:true,id:'board',label:'Read the tournament draw',x:-28,z:-6.15},
    {station:true,id:'drum',label:'Join the festival drummer',x:28,z:-4.8},
    {station:true,id:'gate',label:'Check in for your match',x:-.40,z:9.2},
    {station:true,id:'rail',label:'Watch '+cast.name+' warm up',x:13.3,z:9.8},
    {station:true,id:'koi',label:'Talk to Mama Koi',x:-13,z:9.7},
    {station:true,id:'envelope',label:cast.returnGuest?'Speak to Koi’s guest':'Speak to the visitor',x:visitor.x,z:visitor.z+.45},
  ]};
}
