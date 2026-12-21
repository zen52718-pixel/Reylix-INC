'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Isolated, dependency-free WebGL glTF renderer for the preview route.
 * Loads the actual GLB output from scripts/generate-reylix-v2-glb.mjs.
 * All interactive features progressively enhance a CSS fallback.
 */
type ModelPart = {
  name: string;
  positions: WebGLBuffer;
  normals: WebGLBuffer;
  indices: WebGLBuffer;
  count: number;
  transform: Float32Array;
  material: { color: number[]; metallic: number; emission: number[]; alpha: number; glass: boolean };
};
type Status = 'loading' | 'interactive' | 'fallback';

const matIdentity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const matMul = (a: Float32Array, b: Float32Array) => {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] = (out[c * 4 + r] ?? 0) + (a[k * 4 + r] ?? 0) * (b[c * 4 + k] ?? 0);
  return out;
};
const translate = (x: number, y: number, z: number) => { const m = matIdentity(); m[12] = x; m[13] = y; m[14] = z; return m; };
const rotateY = (a: number) => { const m = matIdentity(); const c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
const rotateX = (a: number) => { const m = matIdentity(); const c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
const perspective = (fov: number, aspect: number, near: number, far: number) => {
  const f = 1 / Math.tan(fov / 2), o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = (2 * far * near) / (near - far);
  return o;
};
function fromQuaternion(q: number[] | undefined, pos: number[] | undefined) {
  const x=q?.[0] ?? 0, y=q?.[1] ?? 0, z=q?.[2] ?? 0, w=q?.[3] ?? 1;
  const m = new Float32Array([
    1-2*(y*y+z*z), 2*(x*y+z*w), 2*(x*z-y*w),0,
    2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,
    2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,
    ...(pos ?? [0,0,0]),1
  ]);
  return m;
}
const vShader = "attribute vec3 aPosition;attribute vec3 aNormal;uniform mat4 uViewProjection,uModel;varying vec3 vNormal,vWorld;void main(){vec4 p=uModel*vec4(aPosition,1.);vWorld=p.xyz;vNormal=mat3(uModel)*aNormal;gl_Position=uViewProjection*p;}";
const fShader = String.raw`
precision highp float;
varying vec3 vNormal, vWorld;
uniform vec3 uColor, uEmission, uCamera;
uniform float uMetal, uAlpha, uTime;
float sat(float x){return clamp(x,0.0,1.0);}
vec3 environment(vec3 r){
  // Studio-style environment reflections without textures or network downloads.
  float upward=sat(r.y*.5+.5);
  vec3 dark=mix(vec3(.003,.008,.021),vec3(.025,.041,.085),upward);
  float softBank=pow(sat(dot(r,normalize(vec3(-.54,.78,.39)))),22.0);
  float backBank=pow(sat(dot(r,normalize(vec3(.69,.39,-.43)))),16.0);
  float longBank=exp(-pow((r.x+.29)/.14,2.0))*smoothstep(-.27,.48,r.y);
  float coolBank=exp(-pow((r.x-.54)/.12,2.0))*smoothstep(-.50,.25,r.y);
  float horizon=exp(-pow((r.y-.06)/.12,2.0))*.28;
  return dark+vec3(1.24,1.32,1.45)*softBank
    +vec3(.67,.82,1.18)*backBank
    +vec3(1.2,1.32,1.52)*longBank*.85
    +vec3(.06,.29,1.19)*coolBank*.98
    +vec3(.12,.24,.48)*horizon;
}
void main(){
 vec3 n=normalize(vNormal);
 vec3 v=normalize(uCamera-vWorld);
 vec3 reflected=normalize(reflect(-v,n));
 vec3 key=normalize(vec3(-.48,.75,.72));
 vec3 fill=normalize(vec3(.72,.19,-.47));
 float diffuse=max(dot(n,key),0.0);
 float narrow=pow(max(dot(reflect(-key,n),v),0.0),88.0);
 float broad=pow(max(dot(reflect(-fill,n),v),0.0),24.0);
 float rim=pow(1.0-max(dot(n,v),0.0),3.2);
 float metal=sat(uMetal);
 float glass=1.0-step(.95,uAlpha);
 vec3 env=environment(reflected);
 vec3 diffuseColor=uColor*(.32+.77*diffuse);
 // Chrome: dark gunmetal structure with directional silver studio reflections.
 vec3 chrome=(vec3(.012,.021,.041)+env*.83)*mix(vec3(.71,.84,1.04),uColor*.65+.18,.30);
 chrome+=vec3(1.63,1.69,1.67)*narrow*1.15+vec3(.19,.38,1.12)*broad*.36;
 vec3 color=mix(diffuseColor,chrome,metal);
 // Crystal: transparent midnight interior, saturated glass edges, illuminated core.
 vec3 crystal=vec3(.003,.026,.24)+env*.36+vec3(.04,.29,1.65)*rim*2.1;
 crystal+=vec3(.55,.76,1.0)*narrow*.72+uColor*.23;
 color=mix(color,crystal,glass*.83);
 color+=uEmission*(.9+.1*sin(uTime*1.1));
 color+=vec3(.06,.17,.52)*rim*(.35+glass*.6);
 // Simple, monotonic tone-mapping avoids clipping bright reflections.
 color=color/(vec3(1.04)+color);
 color=pow(color,vec3(1.02));
 gl_FragColor=vec4(color,uAlpha);
}
`;

function parseGlb(buffer: ArrayBuffer, gl: WebGLRenderingContext): ModelPart[] {
  const dv = new DataView(buffer);
  if (dv.getUint32(0, true) !== 0x46546c67 || dv.getUint32(4, true) !== 2 || dv.getUint32(8, true) !== buffer.byteLength) throw new Error('Invalid GLB file');
  const jlen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jlen)));
  const binOffset = 20+jlen+8;
  const accessor = (n: number): Float32Array | Uint16Array => {
    const a=json.accessors[n], view=json.bufferViews[a.bufferView], nc=a.type==='VEC3'?3:1;
    if(view.byteStride || a.sparse || a.normalized) throw new Error('Unsupported GLB accessor');
    const offset=binOffset+(view.byteOffset??0)+(a.byteOffset??0);
    const size=a.count*nc;
    if(a.componentType===5126) return new Float32Array(buffer.slice(offset,offset+size*4));
    if(a.componentType===5123) return new Uint16Array(buffer.slice(offset,offset+size*2));
    throw new Error('Unsupported GLB index type');
  };
  const put=(target:number,data:Float32Array|Uint16Array)=>{
    const b=gl.createBuffer(); if(!b)throw new Error('GPU buffer unavailable');
    gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
  };
  const parts:ModelPart[]=[];
  for(const node of json.nodes){
    if(node.mesh===undefined)continue;
    for(const primitive of json.meshes[node.mesh].primitives){
      const pos=accessor(primitive.attributes.POSITION) as Float32Array;
      const normal=accessor(primitive.attributes.NORMAL) as Float32Array;
      const indices=accessor(primitive.indices) as Uint16Array;
      const mat=json.materials[primitive.material]??{};
      const pbr=mat.pbrMetallicRoughness??{};
      const col=pbr.baseColorFactor??[.7,.7,.8,1];
      parts.push({
        name:node.name??'Mesh', positions:put(gl.ARRAY_BUFFER,pos),
        normals:put(gl.ARRAY_BUFFER,normal),indices:put(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length,
        transform:fromQuaternion(node.rotation,node.translation),
        material:{
          color:col.slice(0,3),metallic:pbr.metallicFactor??.6,
          emission:mat.emissiveFactor??[0,0,0],
          alpha:col[3]??1,glass:mat.alphaMode==='BLEND'
        }
      });
    }
  }
  return parts;
}

export default function OrbitalCore() {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const stillRef=useRef<HTMLImageElement>(null);
  const regionRef=useRef<HTMLDivElement>(null);
  const [status,setStatus]=useState<Status>('loading');
  const [posterReady,setPosterReady]=useState(false);
  const [posterFailed,setPosterFailed]=useState(false);
  const [motion,setMotion]=useState(true);
  const [mobile3DRequested,setMobile3DRequested]=useState(false);
  const [mobile3DAllowed,setMobile3DAllowed]=useState(false);
  const motionRef=useRef(true);
  // SSR images may finish loading before React attaches onLoad handlers.
  // Inspect the native image state after hydration to prevent a hidden still.
  useEffect(()=>{
    const img=stillRef.current;
    if(img?.complete){
      if(img.naturalWidth>0)setPosterReady(true);
      else setPosterFailed(true);
    }
  },[]);
  useEffect(()=>{motionRef.current=motion;},[motion]);

  useEffect(()=>{
    const canvas=canvasRef.current,region=regionRef.current;
    if(!canvas||!region)return;
    let disposed=false;
    let frame=0;
    let visible=true;
    let draggingX=0,draggingY=0;
    let rotation=0,last=0;
    let parts:ModelPart[]=[];
    const prefersReduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    const isMobile=window.matchMedia('(max-width: 900px)').matches;
    setMobile3DAllowed(Boolean(isMobile&&!prefersReduced&&!saveData));
    if(prefersReduced||saveData){setMotion(false);motionRef.current=false;setStatus('fallback');return;}
    // Always show the crisp local still immediately on mobile. Explicit opt-in enables
    // full live GLB without making every mobile visitor compile WebGL shaders.
    if(isMobile&&!mobile3DRequested){setStatus('fallback');return;}

    const gl=canvas.getContext('webgl', {alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:false});
    if(!gl){setStatus('fallback');return;}
    // Software WebGL (SwiftShader/llvmpipe) can monopolize a low-end CPU for
    // seconds while compiling shaders. Preserve the high-quality still instead.
    // Hardware-accelerated browsers continue to receive the full interactive model.
    const rendererInfo=gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName=rendererInfo
      ? String(gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL)??'')
      : '';
    if(/swiftshader|llvmpipe|softpipe|software renderer/i.test(rendererName)){
      setStatus('fallback');
      return;
    }

    let program:WebGLProgram|null=null;
    const compile=(type:number,source:string)=>{
      const s=gl.createShader(type);if(!s)throw new Error('Shader creation failed');
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(message??'Shader compilation failed');}
      return s;
    };
    try {
      const vertex=compile(gl.VERTEX_SHADER,vShader),fragment=compile(gl.FRAGMENT_SHADER,fShader);
      program=gl.createProgram(); if(!program)throw new Error('Program unavailable');
      gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
      gl.deleteShader(vertex);gl.deleteShader(fragment);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)??'Link failure');
    } catch {setStatus('fallback');return;}

    const p=program;
    gl.useProgram(p);
    const attrPos=gl.getAttribLocation(p,'aPosition'),attrNorm=gl.getAttribLocation(p,'aNormal');
    const U={
      vp:gl.getUniformLocation(p,'uViewProjection'),
      model:gl.getUniformLocation(p,'uModel'),
      col:gl.getUniformLocation(p,'uColor'),
      emit:gl.getUniformLocation(p,'uEmission'),
      eye:gl.getUniformLocation(p,'uCamera'),
      metal:gl.getUniformLocation(p,'uMetal'),
      alpha:gl.getUniformLocation(p,'uAlpha'),
      time:gl.getUniformLocation(p,'uTime')
    };
    const pointer=(event:PointerEvent)=>{
      const rect=region.getBoundingClientRect();
      draggingX=Math.max(-.5,Math.min(.5,(event.clientX-rect.left)/Math.max(rect.width,1)-.5));
      draggingY=Math.max(-.5,Math.min(.5,(event.clientY-rect.top)/Math.max(rect.height,1)-.5));
    };
    region.addEventListener('pointermove',pointer,{passive:true});
    const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;},{threshold:0});
    observer.observe(region);
    const render=(now:number)=>{
      frame=requestAnimationFrame(render);
      if(disposed||!visible||document.hidden||!motionRef.current)return;
      // The sculpture rotates slowly; 30fps desktop / 24fps mobile is visually
      // smooth while reducing GPU draws, battery usage and main-thread overhead.
      if(last && now-last<(window.innerWidth<760?42:33))return;
      const delta=last?Math.min((now-last)/1000,.05):0;
      last=now;rotation+=delta*.08;
      const b=canvas.getBoundingClientRect();
      if(b.width<10||b.height<10)return;
      const pix=Math.min(window.devicePixelRatio||1,window.innerWidth<760?1.2:1.65,Math.sqrt(1700000/(b.width*b.height)));
      const w=Math.max(1,Math.floor(b.width*pix)),h=Math.max(1,Math.floor(b.height*pix));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
      const zoom=window.innerWidth<760?11.1:9.5;
      const eye:[number,number,number]=[0,.25,zoom];
      gl.uniform3fv(U.eye,eye);
      gl.uniform1f(U.time,now*.001);
      const view=matMul(translate(0,.45,-zoom),matMul(rotateY(draggingX*.14),rotateX(draggingY*.08)));
      gl.uniformMatrix4fv(U.vp,false,matMul(perspective(.70,w/h,.1,100),view));
      const base=rotateY(rotation);
      const draw=(part:ModelPart)=>{
        const orbit=part.name.startsWith('Orbit ');
        const turn=orbit?rotateY(rotation*(part.name.includes('Crossing')?-.38:.32)):matIdentity();
        const model=matMul(base,matMul(turn,part.transform));
        gl.uniformMatrix4fv(U.model,false,model);
        gl.uniform3fv(U.col,part.material.color);gl.uniform3fv(U.emit,part.material.emission);
        gl.uniform1f(U.metal,part.material.metallic);
        gl.uniform1f(U.alpha,part.material.alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER,part.positions);gl.enableVertexAttribArray(attrPos);gl.vertexAttribPointer(attrPos,3,gl.FLOAT,false,0,0);
        gl.bindBuffer(gl.ARRAY_BUFFER,part.normals);gl.enableVertexAttribArray(attrNorm);gl.vertexAttribPointer(attrNorm,3,gl.FLOAT,false,0,0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,part.indices);
        gl.drawElements(gl.TRIANGLES,part.count,gl.UNSIGNED_SHORT,0);
      };
      for(const part of parts)if(!part.material.glass)draw(part);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
      for(const part of parts)if(part.material.glass)draw(part);
      gl.depthMask(true);gl.disable(gl.BLEND);
    };
    const lost=(event:Event)=>{event.preventDefault();setStatus('fallback');cancelAnimationFrame(frame);};
    canvas.addEventListener('webglcontextlost',lost);
    const controller=new AbortController();
    fetch('/reylix-v2/orbital-core.glb',{signal:controller.signal})
      .then(res=>{if(!res.ok)throw new Error('Model download failed');return res.arrayBuffer();})
      .then(bytes=>{
        if(disposed)return;
        parts=parseGlb(bytes,gl);
        if(!parts.length)throw new Error('Empty GLB');
        setStatus('interactive');frame=requestAnimationFrame(render);
      })
      .catch(()=>{if(!disposed)setStatus('fallback');});
    return ()=>{
      disposed=true;controller.abort();cancelAnimationFrame(frame);
      observer.disconnect();region.removeEventListener('pointermove',pointer);
      canvas.removeEventListener('webglcontextlost',lost);
      for(const part of parts){gl.deleteBuffer(part.positions);gl.deleteBuffer(part.normals);gl.deleteBuffer(part.indices);}
      if(p)gl.deleteProgram(p);
    };
  },[mobile3DRequested]);

  return (
    <div className={'rv2-world rv2-world3d'+(status!=='interactive'&&posterReady?' rv2-hasStill':'')} ref={regionRef} aria-label="Reylix Orbital Core: three rotating chrome rings around a luminous blue crystalline cube">
      <div className="rv2-spotlight" aria-hidden="true"/>
      <canvas aria-hidden="true" className={'rv2-realCanvas '+(status==='interactive'?'rv2-activeCanvas':'')} ref={canvasRef}/>
      {status!=='interactive' && !posterFailed && (
        // Load the 2K-source local WebP immediately as a visual base. The live 3D
        // replaces it once ready, with no low-quality orbital flash on desktop.
        // If a local image fails, keep the built-in CSS orbital fallback fully functional.
        <picture>
          <source media="(max-width: 640px)" srcSet="/reylix-v2/cinematic-mobile.webp" />
          <img
          ref={stillRef}
          className={'rv2-cinematicStill '+(posterReady?'rv2-cinematicReady':'')}
          src="/reylix-v2/cinematic-desktop.webp"
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          onLoad={()=>setPosterReady(true)}
          onError={()=>setPosterFailed(true)}
          />
        </picture>
      )}
      {status!=='interactive' && !posterReady && (
        <div className="rv2-orbitSet" aria-hidden="true">
          <div className="rv2-metalRing rv2-ringOne"/><div className="rv2-metalRing rv2-ringTwo"/>
          <div className="rv2-metalRing rv2-ringThree"/><div className="rv2-energy"/>
          <div className="rv2-cube"><span>R</span></div>
        </div>
      )}
      <div className="rv2-pedestal" aria-hidden="true"/>
      <div className="rv2-visualControls">
        <span>{status==='interactive'?'LIVE 3D / GLB':status==='fallback'?'CINEMATIC VISUAL':'LOADING 3D'}</span>
        {status==='fallback'&&mobile3DAllowed&&!mobile3DRequested&&
          <button type="button" onClick={()=>{setStatus('loading');setMobile3DRequested(true);}}>Enable interactive 3D</button>}
        {status==='interactive'&&<button type="button" onClick={()=>{setMotion(prev=>!prev);}} aria-pressed={motion}>{motion?'Pause motion':'Play motion'}</button>}
      </div>
    </div>
  );
}
