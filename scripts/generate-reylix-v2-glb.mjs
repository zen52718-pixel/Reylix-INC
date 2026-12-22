/**
 * REYLIX V2 — deterministic, no-dependency glTF 2.0 model generator.
 * Runs before Next dev/build; creates a genuine portable .glb under /public.
 * The design takes its metallic orbital rings/crystal-core silhouette from the approved reference.
 */
import fs from 'node:fs';
import path from 'node:path';
const target=path.join(process.cwd(),'public','reylix-v2','orbital-core.glb');
fs.mkdirSync(path.dirname(target),{recursive:true});
const materials=[
 {name:'Chrome',pbrMetallicRoughness:{baseColorFactor:[.74,.81,.91,1],metallicFactor:.95,roughnessFactor:.20}},
 {name:'Gunmetal',pbrMetallicRoughness:{baseColorFactor:[.19,.27,.41,1],metallicFactor:.9,roughnessFactor:.26}},
 {name:'Glass',pbrMetallicRoughness:{baseColorFactor:[.10,.34,.98,.44],metallicFactor:.15,roughnessFactor:.09},alphaMode:'BLEND',doubleSided:true,emissiveFactor:[.02,.07,.19]},
 {name:'Blue light',pbrMetallicRoughness:{baseColorFactor:[.10,.38,1,1],metallicFactor:.1,roughnessFactor:.3},emissiveFactor:[.12,.30,.85]},
 {name:'Violet light',pbrMetallicRoughness:{baseColorFactor:[.42,.22,.96,1],metallicFactor:.1,roughnessFactor:.4},emissiveFactor:[.30,.10,.59]},
 {name:'White emblem',pbrMetallicRoughness:{baseColorFactor:[.84,.95,1,1],metallicFactor:.15,roughnessFactor:.3},emissiveFactor:[.35,.57,.8]},
];
const nodes=[],meshes=[],accessors=[],bufferViews=[],bin=[];
let bytes=0;
function chunk(buffer){
 const padding=(4-buffer.length%4)%4;const padded=Buffer.concat([buffer,Buffer.alloc(padding)]);
 const offset=bytes;bytes+=padded.length;bin.push(padded);
 return {buffer:0,byteOffset:offset,byteLength:buffer.length};
}
function accessor(values,type,componentType,target){
 const b=componentType===5126?Buffer.from(new Float32Array(values).buffer):Buffer.from(new Uint16Array(values).buffer);
 const index=bufferViews.push({...chunk(b),target})-1;
 const n=type==='VEC3'?3:1;
 const out={bufferView:index,componentType,count:values.length/n,type};
 if(type==='VEC3'&&componentType===5126){
  out.min=[0,1,2].map(k=>Math.min(...values.filter((_,i)=>i%3===k)));
  out.max=[0,1,2].map(k=>Math.max(...values.filter((_,i)=>i%3===k)));
 }
 return accessors.push(out)-1;
}
function add(name,geometry,material,rotation=[0,0,0],translation=[0,0,0]){
 const primitive={attributes:{POSITION:accessor(geometry.p,'VEC3',5126,34962),NORMAL:accessor(geometry.n,'VEC3',5126,34962)},indices:accessor(geometry.i,'SCALAR',5123,34963),material};
 const mesh=meshes.push({name,primitives:[primitive]})-1;
 nodes.push({name,mesh,rotation:eulerToQuat(rotation),translation});
}
function eulerToQuat([x,y,z]){
 const c1=Math.cos(x/2),c2=Math.cos(y/2),c3=Math.cos(z/2),s1=Math.sin(x/2),s2=Math.sin(y/2),s3=Math.sin(z/2);
 return [s1*c2*c3+c1*s2*s3,c1*s2*c3-s1*c2*s3,c1*c2*s3+s1*s2*c3,c1*c2*c3-s1*s2*s3];
}
function mesh(p,i){
 const n=new Float32Array(p.length);
 for(let k=0;k<i.length;k+=3){
  const a=i[k]*3,b=i[k+1]*3,c=i[k+2]*3;
  const ab=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],ac=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]];
  const v=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
  for(const t of [a,b,c])for(let m=0;m<3;m++)n[t+m]+=v[m];
 }
 for(let j=0;j<n.length;j+=3){const l=Math.hypot(n[j],n[j+1],n[j+2])||1;for(let m=0;m<3;m++)n[j+m]/=l;}
 return {p,n:Array.from(n),i};
}
function ribbon(radius,depth=.39,width=.15,count=96){
 const p=[],i=[],bevel=.025;
 const profile=[[-width+bevel,-depth/2],[width-bevel,-depth/2],[width,-depth/2+bevel],[width,depth/2-bevel],[width-bevel,depth/2],[-width+bevel,depth/2],[-width,depth/2-bevel],[-width,-depth/2+bevel]];
 for(let t=0;t<count;t++){const a=t/count*Math.PI*2;for(const [r,z] of profile)p.push((radius+r)*Math.cos(a),(radius+r)*Math.sin(a),z);}
 const ring=profile.length;
 for(let t=0;t<count;t++)for(let c=0;c<ring;c++){const a=t*ring+c,b=(t+1)%count*ring+c,d=t*ring+(c+1)%ring,e=(t+1)%count*ring+(c+1)%ring;i.push(a,b,e,a,e,d);}
 return mesh(p,i);
}
function box(sx,sy,sz){
 const p=[],idx=[];const faces=[
 [[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],
 [[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]
 ];
 for(const [N,U,V] of faces){const start=p.length/3;
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push((N[0]+U[0]*a+V[0]*b)*sx/2,(N[1]+U[1]*a+V[1]*b)*sy/2,(N[2]+U[2]*a+V[2]*b)*sz/2);
  idx.push(start,start+1,start+2,start,start+2,start+3);
 }
 return mesh(p,idx);
}
function cylinder(r,h,segments=72){
 const p=[],i=[];
 for(let a=0;a<segments;a++){const theta=a*2*Math.PI/segments;
  for(const y of [-h/2,h/2])p.push(r*Math.cos(theta),y,r*Math.sin(theta));
 }
 for(let a=0;a<segments;a++){const t=a*2,next=((a+1)%segments)*2;i.push(t,t+1,next,t+1,next+1,next);}
 for(const y of [-h/2,h/2]){const base=p.length/3;p.push(0,y,0);
  for(let a=0;a<segments;a++){const theta=a*2*Math.PI/segments;p.push(r*Math.cos(theta),y,r*Math.sin(theta));}
  for(let a=0;a<segments;a++){if(y>0)i.push(base,base+1+(a+1)%segments,base+1+a);else i.push(base,base+1+a,base+1+(a+1)%segments);}
 }
 return mesh(p,i);
}
const orbitSpecs=[
 ['Orbit Outer',2.20,[.70,.21,.56]],['Orbit Crossing',2.07,[-.66,.32,-.61]],['Orbit Crown',2.33,[.40,-.29,1.09]]
];
for(const [name,r,rot] of orbitSpecs) {
 add(name,ribbon(r,.40,.13),0,rot);
 add(name+' Highlight',ribbon(r+.14,.24,.019),0,rot);
}
add('Crystal inner chamber',box(1.47,1.47,1.47),1,[0,0,0],[0,.06,0]);
add('Crystal glass shell',box(1.69,1.69,1.69),2,[0,0,0],[0,.06,0]);
for(const axis of [0,1,2])for(const x of [-1,1])for(const y of [-1,1]){
 const dimensions=[.032,.032,.032];dimensions[axis]=1.77;const center=[0,.06,0];
 const other=[0,1,2].filter(v=>v!==axis);center[other[0]]+=x*.85;center[other[1]]+=y*.85;
 add('Crystal lightguide '+axis+x+y,box(...dimensions),3,[0,0,0],center);
}
// Raised geometric R mark centered on front of the glass cube
add('R spine',box(.15,.95,.06),5,[0,0,0],[-.33,.10,.91]);
add('R top bar',box(.60,.14,.06),5,[0,0,0],[-.09,.52,.91]);
add('R bowl edge',box(.14,.39,.06),5,[0,0,0],[.22,.35,.91]);
add('R middle bar',box(.57,.13,.06),5,[0,0,0],[-.06,.12,.91]);
add('R angled leg',box(.15,.56,.06),5,[0,0,-.55],[.08,-.13,.91]);
for(let k=0;k<3;k++){add('Pedestal '+k,cylinder(2.58-k*.14,.12),k===1?0:1,[0,0,0],[0,-2.47+k*.13,0]);}
for(const [k,x,z,h] of [[1,-1.5,-.3,1.4],[2,1.5,-.4,1.45],[3,-1.2,.6,.95]]){
 add('Architectural light column '+k,box(.21,h,.21),2,[0,0,0],[x,-1.7+h/2,z]);
}
const gltf={asset:{version:'2.0',generator:'Reylix 2.0 procedural GLB builder'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials,accessors,bufferViews,buffers:[{byteLength:bytes}]};
const pad=(buffer,byte=0)=>Buffer.concat([buffer,Buffer.alloc((4-buffer.length%4)%4,byte)]);
const json=pad(Buffer.from(JSON.stringify(gltf)),32),binary=Buffer.concat(bin);
const header=Buffer.alloc(12);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+json.length+8+binary.length,8);
const jh=Buffer.alloc(8);jh.writeUInt32LE(json.length,0);jh.writeUInt32LE(0x4e4f534a,4);
const bh=Buffer.alloc(8);bh.writeUInt32LE(binary.length,0);bh.writeUInt32LE(0x004e4942,4);
fs.writeFileSync(target,Buffer.concat([header,jh,json,bh,binary]));
console.log('Reylix 3D generated:',target,'bytes=',fs.statSync(target).size,'meshes=',meshes.length);
