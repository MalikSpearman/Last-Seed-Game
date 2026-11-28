// UV rectangles use the coordinates of the painted elevation, measured from its top-left.
import { T, tex } from './diorama.js';
import { IMG } from './kit.js';

const openings = {
  kitchen: [[.084,.206,.917,.744]],
  dyer: [[.102,.204,.925,.865]],
  lodge: [[.089,.351,.31,.625],[.709,.351,.921,.625]],
  workshop: [[.079,.207,.624,.89]],
};

export function shopfront(D,K,group,type,w,h,d,wood) {
  const front=d/2, base=.3;
  const art=new T.MeshLambertMaterial({map:tex(IMG('commons_'+type))});
  const room=new T.MeshLambertMaterial({map:tex(IMG('commons_inside_'+type)),emissive:0x694929,emissiveIntensity:.32});
  const xy=(u,v)=>[(u-.5)*w,base+(1-v)*h];
  const board=(width,height,depth,x,bottom,z,mat=wood)=>K.box(width,height,depth,mat,x,bottom,z,{to:group});
  function panel(l,t,r,b,z,mat=art,source=[l,t,r,b]) {
    const geo=new T.PlaneGeometry((r-l)*w,(b-t)*h);
    const [u1,v1,u2,v2]=source;
    geo.setAttribute('uv',new T.Float32BufferAttribute([u1,1-v1,u2,1-v1,u1,1-v2,u2,1-v2],2));
    const [x,y]=xy((l+r)/2,(t+b)/2);
    return K.add(geo,mat,x,y,z,{to:group,cast:false});
  }
  const holes=openings[type];
  const t=holes[0][1], b=holes[0][3];
  panel(0,0,1,t,front);panel(0,b,1,1,front);
  let last=0;
  for (const [l,top,r,bottom] of holes) {
    if(last<l) panel(last,top,l,bottom,front);
    last=r;
    const depth=type==='kitchen'?1.65:type==='workshop'?1.35:.9;
    const [left,sill]=xy(l,bottom), [right,lintel]=xy(r,top), width=right-left, center=(left+right)/2;
    board(width+.24,.12,depth+.28,center,sill-.10,front-depth/2+.12);
    board(width+.2,.14,depth,center,lintel,front-depth/2);
    for(const edge of [left,right]) board(.13,lintel-sill,depth,edge,sill,front-depth/2);
    panel(l-.012,top-.02,r+.012,bottom+.02,front-depth,room,[0,0,1,1]);
    if(type==='lodge') {
      board(.075,lintel-sill,.12,center,sill,front-.08);
      board(width,.075,.12,center,sill+(lintel-sill)*.62,front-.08);
    }
  }
  if(last<1) panel(last,t,1,b,front);
  if(type==='dyer') {
    // Wooden louver shutters swing off the front plane. Indigo cloth hangs on its own rail.
    const shutter=panel(.105,.20,.34,.59,front+.11);
    shutter.rotation.y=.37;
    panel(.68,.20,.925,.59,front+.1).rotation.y=-.31;
    board(w*.86,.08,.14,0,base+h*.4,front+.14);
    for(let i=0;i<4;i++) {
      const l=.105+i*.205;
      panel(l,.615,l+.198,.86,front+.18).rotation.y=(i%2?-.10:.08);
    }
  }
  if(type==='kitchen') {
    const rim=new T.MeshStandardMaterial({color:0x354957,roughness:.84});
    const ceramic=new T.MeshStandardMaterial({color:0xe0c999,roughness:.7});
    const bowl=(x,y,z,s)=>{
      K.add(new T.CylinderGeometry(s,s*.53,s*.65,10),ceramic,x,y+s*.32,z,{to:group});
      K.add(new T.CylinderGeometry(s*1.02,s*1.02,.022,10),rim,x,y+s*.65,z,{to:group});
    };
    const shelfX=w*.225, sill=base+h*(1-.744);
    for(let row=0;row<2;row++){
      const level=sill+.13+row*.44;
      board(w*.28,.09,.54,shelfX,level,front-.81);
      for(let n=0;n<3;n++) bowl(shelfX+(n-1)*w*.083,level+.09,front-.70,.15+.025*(n===1));
    }
    bowl(-w*.20,sill+.025,front-.03,.19);
    // The cook sits between the back wall and the counter, clipped naturally by the sill.
    const cook=new T.MeshLambertMaterial({map:tex(IMG('resident_cook')),alphaTest:.5,side:T.DoubleSide});
    const worker=K.add(new T.PlaneGeometry(1.24,1.97),cook,-w*.19,sill+.17,front-.99,{to:group});
    D.updaters.push(t=>{worker.rotation.z=.014*Math.sin(t*1.7);});
    board(w*.71,.085,.12,0,base+h*.795,front+.16);
    for(let i=0;i<4;i++){
      const l=.188+i*.155;
      // The two panels above the cook are hitched up so the cook can see customers.
      const bottom=i<2?.275:.425;
      const cloth=panel(l,.226,l+.149,bottom,front+.20,art,[l,.226,l+.149,.425]);
      D.updaters.push(t=>{cloth.rotation.y=.055*Math.sin(t*.98+i*.68);});
    }
    const lantern=new T.MeshStandardMaterial({color:0xecc47c,emissive:0xd88544,emissiveIntensity:.43});
    for(const xx of [-w*.37,w*.37]){
      const y=base+h*.69;
      K.add(new T.CylinderGeometry(.18,.18,.44,8),lantern,xx,y,front+.15,{to:group});
      for(const dy of [-.22,.04,.22]) board(.37,.036,.32,xx,y+dy,front+.15,rim);
    }
  }
  if(type==='workshop'){
    const linen=[0xbfb090,0x79848c,0x896252].map(color=>new T.MeshLambertMaterial({color}));
    for(let row=0;row<2;row++){
      const x=-w*.18,y=base+h*.26+row*.58;
      board(w*.34,.10,.65,x,y,front-.7);
      for(let i=0;i<3;i++){
        const roll=K.add(new T.CylinderGeometry(.13,.13,.48,8),linen[(i+row)%3],x+(i-1)*.25,y+.22,front-.68,{to:group});
        roll.rotation.x=Math.PI/2;
      }
    }
  }
}
