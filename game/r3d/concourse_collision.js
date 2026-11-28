// Flat plaza, upright architecture. The foot circle is smaller than a paper sprite's shoulders.
export const footRadius=.39;

export function footprint(mesh){
  const {width,depth}=mesh.geometry.parameters;
  return {x:mesh.position.x,z:mesh.position.z,hw:width/2,hd:depth/2,
    c:Math.cos(mesh.rotation.y),s:Math.sin(mesh.rotation.y)};
}

export function overlaps(x,z,walls){
  for(const wall of walls){
    const dx=x-wall.x,dz=z-wall.z;
    const ox=Math.max(0,Math.abs(wall.c*dx-wall.s*dz)-wall.hw);
    const oz=Math.max(0,Math.abs(wall.s*dx+wall.c*dz)-wall.hd);
    if(ox*ox+oz*oz<footRadius*footRadius)return true;
  }
  return false;
}

// Both axes are tried from the last accepted point. This keeps the free component of a
// diagonal move, including at the corner where the box meets the walking corridor.
export function slideOnPlaza(x,z,nx,nz,walls,insideLane){
  const valid=(a,b)=>insideLane(a,b)&&!overlaps(a,b,walls);
  if(valid(nx,nz))return [nx,nz];
  let a=x,b=z;
  if(Math.abs(nx-x)>=Math.abs(nz-z)){
    if(valid(nx,b))a=nx;
    if(valid(a,nz))b=nz;
  }else{
    if(valid(a,nz))b=nz;
    if(valid(nx,b))a=nx;
  }
  return [a,b];
}
