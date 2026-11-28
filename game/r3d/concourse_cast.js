// Selected idle and locomotion frames from the game's roster atlases. Anchors are measured at the feet.
import {IMG} from './kit.js';
const tracks = {"doorguard":{"idle":[[0,0,148,172,77.66,168.16]],"focus":[[151,0,155,173,80.46,169.46]]},"bruna":{"idle":[[0,203,94,148,46.72,144.01],[97,203,91,134,43.1,131.61]],"run":[[191,203,121,132,74.37,128.55],[315,203,95,132,70.96,128.24],[413,203,94,136,61.76,132.48],[510,203,116,125,75.63,136.15]]},"jin":{"idle":[[0,406,93,138,45.0,133.6],[96,406,78,136,41.24,135.85]],"run":[[177,406,131,130,71.18,125.95],[311,406,110,134,67.5,129.88],[424,406,102,137,60.72,132.87],[529,406,119,129,70.44,134.98]]},"maya":{"idle":[[0,609,107,164,51.95,160.51],[110,609,104,170,51.13,172.78]],"run":[[217,609,106,159,39.55,155.29],[326,609,101,159,39.08,155.29],[430,609,100,160,38.99,156.37],[533,609,109,145,39.55,157.45]]},"nia":{"idle":[[0,812,82,130,35.75,126.26],[85,812,87,137,37.52,136.45]],"run":[[175,812,94,134,45.73,130.27],[272,812,87,133,45.3,129.32],[362,812,86,132,44.95,128.85],[451,812,86,127,43.05,133.56]]}};

const paperSheets=new Map();

export async function placeRoster(D, cast, reduced) {
  const sheet=IMG('concourse_roster');
  const people=['bruna','jin','maya','nia'].filter(id=>id!==cast.heroId && id!==cast.rivalId);
  async function actor(id,x,z,h){
    const frames=tracks[id];
    if(cast.paper && !paperSheets.has(id))paperSheets.set(id,cast.paperAtlas(sheet,frames));
    const art=cast.paper ? await paperSheets.get(id) : {url:sheet,frames};
    const a=D.actor(art.url,art.frames,frames.idle[0][3]/h,{fps:5,blob:false});
    a.root.position.set(x,0,z);a.root.name='concourse-'+id;return a;
  }
  const guard=await actor('doorguard',2.86,6.45,1.88);
  guard.face=-1;
  if(!reduced)D.updaters.push(t=>guard.set(t%9>6.9?'focus':'idle'));
  const lanes=[[-7.8,-3.9,8.15,7.6],[19.7,23,2.15,-.45]];
  await Promise.all(lanes.map(async ([x0,x1,z0,z1],i)=>{
    const a=await actor(people[i],x0,z0,cast.ringHeight(people[i]));
    if(reduced)return;
    const duration=Math.hypot(x1-x0,z1-z0)/1.38,rest=2.2,lap=duration+rest;
    D.updaters.push(t=>{
      const phase=(t+i*3)%(2*lap),back=phase>=lap,leg=phase%lap;
      const weight=Math.min(1,leg/duration),u=back?1-weight:weight;
      a.root.position.set(x0+(x1-x0)*u,0,z0+(z1-z0)*u);a.face=back?-1:1;
      a.set(leg<duration?'run':'idle');a.fps=leg<duration?5.6:2.2;
    });
  }));
}
