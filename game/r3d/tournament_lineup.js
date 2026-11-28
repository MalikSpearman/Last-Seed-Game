// Tournament introductions use the same playable ring geometry and lighting as the bout.
import {T} from './diorama.js';
import {kit, IMG} from './kit.js';
import {outline} from './caller_profile.js';
import {build as buildRing,PRESET} from './scene_ring.js';

async function announcer(D,cast){
  const K=kit(D), wood=new T.MeshLambertMaterial({color:0x763e39});
  const brass=new T.MeshStandardMaterial({color:0xcba258,metalness:.48,roughness:.4});
  const ink=new T.MeshLambertMaterial({color:0x352834});
  const z=-1.65,height=2.03,y=.016;
  const source=IMG('tournament_caller');
  const figure=await D.prop(await cast.paperURL(source),0,z,height,{y,blob:false,paperSource:source});
  figure.name='tournament-announcer';
  // Keep the miniature fixed to its die-cut edge and the microphone on the ring floor.
  const i=D.billboards.indexOf(figure);if(i>=0)D.billboards.splice(i,1);
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x*height,y*height)));
  const edge=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:false}),wood);
  edge.position.z=-.06;figure.add(edge);
  const mx=.36,mz=z+.28;
  K.add(new T.CylinderGeometry(.14,.20,.065,16),ink,mx,y+.032,mz);
  K.add(new T.CylinderGeometry(.018,.024,1.55,10),brass,mx,y+.80,mz);
  K.box(.22,.045,.045,brass,mx-.09,y+1.58,mz);
  const mic=K.add(new T.CapsuleGeometry(.077,.12,4,10),ink,mx-.21,y+1.62,mz);
  mic.rotation.z=-.19;
  for(const offset of [-.05,0,.05])K.box(.11,.011,.018,brass,mx-.21,y+1.62+offset,mz+.074);
  return figure;
}

export async function presentLineup(D,host,hero,cast){
  const reduced=document.body.classList.contains('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  D.renderer.toneMappingExposure=PRESET.exposure;D.setFX(PRESET.fx);
  const voices=Promise.race([cast.warmVoices(),new Promise(r=>setTimeout(r,650))]);
  const [walk]=await Promise.all([cast.rivalWalk(),buildRing(D,{paperCrowd:cast.paper}),voices]);
  D.scene.name='tournament-ring-roll-call';const caller=await announcer(D,cast);

  const rivalHeight=cast.ringHeight(cast.rivalId);
  let rival;
  if(walk)rival=D.actor(walk.url,walk.frames,walk.idleH/rivalHeight,{fps:7,blob:false});
  else {
    const mesh=await D.prop(cast.rival,0,0,rivalHeight,{flip:true,blob:false,paperSource:cast.rivalSource});
    const root=new T.Group();root.add(mesh);D.scene.add(root);
    rival={root,set(){}};
  }
  if(cast.ghost && rival.mesh)rival.mesh.material.color.set(0xa9dbdb);
  hero.root.name='lineup-west';rival.root.name='lineup-east';
  hero.face=1;rival.face=-1;
  const panel=document.createElement('div');panel.className='lineup-dialog';
  panel.innerHTML='<div role="status"><small>RING ANNOUNCER</small><p></p></div><button type="button" class="btn sm">Skip introduction</button>';
  host.appendChild(panel);host.classList.add('calling');host.classList.remove('away');
  const text=panel.querySelector('p');
  let release,skipped=false;const stopSignal=new Promise(r=>release=r);
  const skip=()=>{skipped=true;release();};
  const onKey=e=>{if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();skip();}};
  panel.querySelector('button').onclick=skip;window.addEventListener('keydown',onKey,true);
  const tallest=Math.max(cast.ringHeight(cast.heroId),rivalHeight);
  const focus=new T.Vector3(0,Math.max(1.30,tallest*.53),-.9);
  const cameraDistance=Math.max(9.8,1.85+tallest*.70/Math.tan(Math.PI/12),4.7/(Math.tan(Math.PI/12)*D.camera.aspect));
  D.camera.position.set(0,2.55,focus.z+cameraDistance);D.camera.lookAt(focus);D.focus=focus;D.followShadow(focus);
  D.paused=false;
  function step(t){
    [hero,rival].forEach((actor,i)=>{
      const u=reduced?1:Math.max(0,Math.min(1,(t-.5-i*.26)/1.85)),v=u*u*(3-2*u);
      actor.root.position.set((i?1:-1)*(4.70-2.65*v),.016,1.55-1.80*v);
      actor.set(u>0&&u<1?'run':'idle');actor.fps=u<1?7:2;
    });
    if(!reduced){caller.rotation.z=.014*Math.sin(t*2.8);caller.rotation.y=.058*Math.sin(t*1.28);}
  }
  step(0);text.textContent='Two competitors step forward for the '+cast.round+'.';
  // Submit the ring and its first shadow pass on the opening marks before timing the approach.
  for(let i=0;i<2&&!skipped;i++)await Promise.race([new Promise(r=>requestAnimationFrame(r)),stopSignal]);
  const clock=performance.now();
  const say=async(beat,line,minimum)=>{
    if(skipped)return;
    panel.dataset.beat=beat;text.textContent=line;const duration=beat==='sendoff'?0:cast.announce(beat);
    const end=performance.now()+Math.max(minimum,duration*1000+190);
    while(!skipped && performance.now()<end && host.isConnected){
      step((performance.now()-clock)/1000);await Promise.race([new Promise(r=>requestAnimationFrame(r)),stopSignal]);
    }
  };
  try{
    await say('round','Two competitors step forward for the '+cast.round+'.',2350);
    await say('west','From the west corner, '+cast.heroName+'!',1500);
    await say('east','From the east corner, '+cast.name+'!',1500);
    await say('sendoff','Fighters, take your marks!',1080);
  }finally{
    window.removeEventListener('keydown',onKey,true);panel.remove();host.classList.remove('calling');
    if(skipped)cast.stopVoice();
  }
}
