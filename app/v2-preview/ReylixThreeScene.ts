'use client';

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type ReylixThreeOptions = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  reducedMotion: boolean;
  onReady: () => void;
  onFailure: (reason: string) => void;
};
export type ReylixThreeController = {
  setMotion: (enabled: boolean) => void;
  destroy: () => void;
};

/** Entire sculpture is a real Three.js scene. No textures, paid APIs or video required. */
export function createReylixThreeScene(opts: ReylixThreeOptions): ReylixThreeController {
  const { canvas, container, reducedMotion, onReady, onFailure } = opts;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const softwareLikely = (() => {
    try {
      const test = document.createElement('canvas').getContext('webgl');
      const info = test?.getExtension('WEBGL_debug_renderer_info');
      const gpu = test && info ? String(test.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? '') : '';
      test?.getExtension('WEBGL_lose_context')?.loseContext();
      return /swiftshader|llvmpipe|softpipe|software/i.test(gpu);
    } catch { return false; }
  })();
  const lowPower = mobile || softwareLikely || Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData);
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas,antialias:!lowPower,alpha:true,powerPreference:lowPower?'low-power':'high-performance',preserveDrawingBuffer:false});
  } catch {
    onFailure('WebGL is unavailable');
    return {setMotion:()=>{},destroy:()=>{}};
  }
  // Transparent: the hero's own gradient shows through. An opaque clear colour painted a
  // flat rectangle that never matched the page behind it, so the canvas read as a pasted-in box.
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .88;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.FogExp2('#060d19', .027);
  const camera = new THREE.PerspectiveCamera(mobile?38:34,1,.1,80);
  // Pulled back: at the previous distance the outer rings were cropped by the canvas edges.
  camera.position.set(0, .60, mobile?12.9:11.3);
  camera.lookAt(0,-1.46,0);

  // Generated studio lighting: chrome and physically based glass are genuinely reflective.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room as unknown as THREE.Scene, .055);
  scene.environment = envTarget.texture;
  room.dispose();
  pmrem.dispose();

  scene.add(new THREE.AmbientLight('#25456f',.38));
  const key = new THREE.DirectionalLight('#bcd5ff',1.4);key.position.set(-3.0,5.2,6.4);scene.add(key);
  const cyan = new THREE.PointLight('#2872f6',23,15);cyan.position.set(2.6,1.5,3.3);scene.add(cyan);
  const rim = new THREE.PointLight('#7360e9',17,13);rim.position.set(-3.4,2.1,-2.5);scene.add(rim);
  const lower = new THREE.PointLight('#0c53dc',12,9);lower.position.set(0,-2.8,1.2);scene.add(lower);

  const sculptures = new THREE.Group();scene.add(sculptures);
  sculptures.position.y=.26;
  const orbitalGroups: Array<{group:THREE.Group; speed:number; phase:number}> = [];
  const polished = new THREE.MeshPhysicalMaterial({color:'#8eaedc',metalness:1,roughness:.165,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.25});
  const darkChrome = new THREE.MeshPhysicalMaterial({color:'#38537e',metalness:1,roughness:.19,clearcoat:.9,envMapIntensity:1.15});
  const highlight = new THREE.MeshPhysicalMaterial({color:'#b6d8ff',metalness:1,roughness:.12,emissive:'#18417e',emissiveIntensity:.1,envMapIntensity:1.28});
  const innerRail = new THREE.MeshStandardMaterial({color:'#223e70',metalness:.85,roughness:.21,emissive:'#071d47',emissiveIntensity:.24});

  const ringConfig = [
    {angle:[.48,.36,-.32],scale:[1.14,.86,.94],r:2.13,speed:.052,phase:0},
    {angle:[-.47,-.48,.45],scale:[1.07,.86,1],r:2.09,speed:-.041,phase:1.7},
    {angle:[.4,.48,1.13],scale:[1.10,.82,1.03],r:2.22,speed:.035,phase:2.6},
  ];
  ringConfig.forEach((conf,i)=>{
    const outer = new THREE.Group();outer.rotation.set(conf.angle[0]!,conf.angle[1]!,conf.angle[2]!);
    const ring = new THREE.Group();ring.scale.set(conf.scale[0]!,conf.scale[1]!,conf.scale[2]!);
    const bandGeo=new THREE.TorusGeometry(conf.r,.108,20,192);
    const band=new THREE.Mesh(bandGeo,i===1?darkChrome:polished);ring.add(band);
    const bright=new THREE.Mesh(new THREE.TorusGeometry(conf.r+.071,.016,12,192),highlight);bright.position.z=.059;ring.add(bright);
    const groove=new THREE.Mesh(new THREE.TorusGeometry(conf.r-.044,.023,9,192),innerRail);groove.position.z=-.08;ring.add(groove);
    outer.position.z=-.48;outer.add(ring);sculptures.add(outer);orbitalGroups.push({group:outer,speed:conf.speed,phase:conf.phase});
  });

  // Layered crystal: a real transmission shell, beveled inner glass and fine light guides.
  const crystal=new THREE.Group();sculptures.add(crystal);crystal.position.z=.43;
  crystal.rotation.set(-.055,.07,-.025);
  const coreMat = new THREE.MeshPhysicalMaterial({color:'#1554b1',metalness:.22,roughness:.19,transparent:false,clearcoat:1,clearcoatRoughness:.065,emissive:'#053575',emissiveIntensity:.21,envMapIntensity:1.0});
  const core=new THREE.Mesh(new RoundedBoxGeometry(1.62,1.62,1.62,4,.11) as unknown as THREE.BufferGeometry,coreMat);crystal.add(core);
  const innerFacet=new THREE.Mesh(new THREE.OctahedronGeometry(.80,1),new THREE.MeshPhysicalMaterial({color:'#278fff',roughness:.1,metalness:.22,transparent:true,opacity:.75,emissive:'#1264ea',emissiveIntensity:.3,clearcoat:1,envMapIntensity:1.2}));crystal.add(innerFacet);
  const shellMat=new THREE.MeshPhysicalMaterial({color:'#2475ec',metalness:.05,roughness:.13,transmission:.0,thickness:.35,ior:1.44,transparent:true,opacity:.43,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.96,side:THREE.FrontSide,depthWrite:false});
  const shell=new THREE.Mesh(new RoundedBoxGeometry(1.97,1.97,1.97,4,.065) as unknown as THREE.BufferGeometry,shellMat);shell.renderOrder=3;crystal.add(shell);
  const edgeMat=new THREE.MeshBasicMaterial({color:'#6dd0ff',transparent:true,opacity:.65,depthWrite:false});
  const corners = [-.975,.975];
  const thinBar=(x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const beam=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),edgeMat);beam.position.set(x,y,z);crystal.add(beam)};
  for(const s of corners)for(const t of corners){thinBar(s,t,0,.023,.023,1.95);thinBar(s,0,t,.023,1.95,.023);thinBar(0,s,t,1.95,.023,.023)}
  const cornerMat=new THREE.MeshPhysicalMaterial({color:'#b2eaff',metalness:.46,roughness:.10,clearcoat:1,envMapIntensity:1.8});
  for(const x of corners)for(const y of corners)for(const z of corners){const corner=new THREE.Mesh(new THREE.OctahedronGeometry(.055,0),cornerMat);corner.position.set(x,y,z);crystal.add(corner)}

  // A recognizable extruded R (not a flat decal) sits in front of the cube's glass.
  const letterShape=new THREE.Shape();
  letterShape.moveTo(-.55,-.75);letterShape.lineTo(-.55,.72);letterShape.lineTo(.08,.72);
  letterShape.bezierCurveTo(.60,.72,.70,.34,.56,.06);
  letterShape.bezierCurveTo(.49,-.08,.39,-.17,.23,-.23);
  letterShape.lineTo(.67,-.75);letterShape.lineTo(.24,-.75);letterShape.lineTo(-.17,-.27);
  letterShape.lineTo(-.23,-.27);letterShape.lineTo(-.23,-.75);letterShape.closePath();
  const hole=new THREE.Path();hole.moveTo(-.23,.41);hole.lineTo(.07,.41);
  hole.bezierCurveTo(.32,.41,.36,.29,.34,.15);hole.bezierCurveTo(.31,.01,.18,-.01,-.23,-.01);hole.closePath();letterShape.holes.push(hole);
  const rGeo=new THREE.ExtrudeGeometry(letterShape,{depth:.075,steps:1,bevelEnabled:true,bevelThickness:.023,bevelSize:.021,bevelSegments:3,curveSegments:10});
  const rMat=new THREE.MeshBasicMaterial({color:'#e1f4ff',depthTest:false,depthWrite:false,toneMapped:false});
  const rMesh=new THREE.Mesh(rGeo,rMat);rMesh.position.z=1.15;rMesh.scale.set(1.12,1.12,1);rMesh.renderOrder=12;crystal.add(rMesh);
  const backGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.5),new THREE.MeshBasicMaterial({color:'#1e5de9',transparent:true,opacity:.16,depthWrite:false}));backGlow.position.z=1.021;crystal.add(backGlow);

  // Cinematic architectural gallery and floor, all rendered with Three.js.
  const architecture=new THREE.Group();scene.add(architecture);
  const archMat=new THREE.MeshStandardMaterial({color:'#0b172b',metalness:.35,roughness:.65,envMapIntensity:.12});
  const accentMat=new THREE.MeshBasicMaterial({color:'#2e72d3',transparent:true,opacity:.18,depthWrite:false});
  const archCurve=(depth:number,size:number)=>{
    const pts:THREE.Vector3[]=[];
    for(let i=0;i<=32;i++){const a=Math.PI-i*Math.PI/32;pts.push(new THREE.Vector3(size*Math.cos(a),-2.5+size*.98*Math.sin(a),depth));}
    return new THREE.CatmullRomCurve3(pts);
  };
  [-8.5,-11,-14].forEach((depth,i)=>{
    architecture.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve(depth,4.45),48,.16,8,false),archMat));
    const archGlow=new THREE.Mesh(new THREE.TubeGeometry(archCurve(depth-.08,4.28),48,.018,6,false),accentMat);architecture.add(archGlow);
    for(const x of [-4.35,4.35]){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.16,3.5,.24),archMat);pillar.position.set(x,-.85,depth);architecture.add(pillar)}
  });
  // The floor was an opaque 70x70 plane. Against a transparent canvas it filled the
  // whole frame with a flat slab, so the 3D still read as a dark box pasted onto the
  // hero however the renderer cleared. Fade it radially and keep it small enough that
  // the fade lands inside the viewport, so the hero gradient takes over at the edges.
  // No floor slab. Any opaque plane here is clipped by the canvas edges and reads as a
  // dark rectangle sitting on the hero. The additive light pool below already grounds the
  // object, so the hero gradient shows through instead.
  const canvasGrad=document.createElement('canvas');canvasGrad.width=128;canvasGrad.height=128;
  const ctx=canvasGrad.getContext('2d');
  if(ctx){const radial=ctx.createRadialGradient(64,64,1,64,64,64);radial.addColorStop(0,'rgba(34,95,232,0.45)');radial.addColorStop(.36,'rgba(15,52,151,0.16)');radial.addColorStop(1,'rgba(0,20,77,0)');ctx.fillStyle=radial;ctx.fillRect(0,0,128,128)}
  const glowTex=new THREE.CanvasTexture(canvasGrad);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(6.7,4.0),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.61}));glow.rotation.x=-Math.PI/2;glow.position.y=-2.716;scene.add(glow);
  // Atmosphere. Full bleed means the scene IS the room, so it needs air in it: a drifting
  // dust field for depth cues, and a horizon far enough back to read as a place rather than
  // a backdrop. Neither was worth having while the canvas was a boxed column.
  const dustN=1400, dustPos=new Float32Array(dustN*3);
  for(let i=0;i<dustN;i++){
    const r=4.5+Math.random()*16, a=Math.random()*Math.PI*2;
    dustPos[i*3]=Math.cos(a)*r*(.6+Math.random()*.7);
    dustPos[i*3+1]=-3+Math.random()*9.5;
    dustPos[i*3+2]=-9+Math.random()*13;
  }
  const ambientDustGeo=new THREE.BufferGeometry();
  ambientDustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
  const ambientDust=new THREE.Points(ambientDustGeo,new THREE.PointsMaterial({color:'#8fc4ff',size:.035,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));
  scene.add(ambientDust);

  const horizonFade=document.createElement('canvas');horizonFade.width=128;horizonFade.height=128;
  const hctx=horizonFade.getContext('2d');
  if(hctx){const hr=hctx.createRadialGradient(64,64,1,64,64,64);hr.addColorStop(0,'rgba(255,255,255,.85)');hr.addColorStop(.45,'rgba(255,255,255,.4)');hr.addColorStop(1,'rgba(255,255,255,0)');hctx.fillStyle=hr;hctx.fillRect(0,0,128,128)}
  const horizon=new THREE.Mesh(new THREE.PlaneGeometry(58,58),new THREE.MeshBasicMaterial({color:'#0a1b36',transparent:true,depthWrite:false,opacity:.85,alphaMap:new THREE.CanvasTexture(horizonFade)}));
  horizon.rotation.x=-Math.PI/2;horizon.position.y=-2.78;scene.add(horizon);

  const haze=new THREE.Mesh(new THREE.PlaneGeometry(6.2,3.3),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.25}));haze.position.set(0,.15,-3.4);scene.add(haze);

  // Deterministic floating sparks with a modest draw cost.
  const particleCount=lowPower?42:110;const positions=new Float32Array(particleCount*3);
  for(let i=0;i<particleCount;i++){const phi=i*2.39996;const radius=2.0+.9*((i*37%71)/71);positions[3*i]=Math.cos(phi)*radius;positions[3*i+1]=Math.sin(phi)*radius*.92;positions[3*i+2]=((i*17%83)/83)*3.2-1.6;}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.025,color:'#a2ceff',transparent:true,opacity:.53,depthWrite:false,blending:THREE.AdditiveBlending}));sculptures.add(dust);

  let alive=true,visible=true,animation=!reducedMotion,last=0,elapsed=0,frame=0;
  let drag=false,targetY=.15,targetX=-.11,rotY=.15,rotX=-.11,downX=0,downY=0;
  // Pointer parallax and scroll response. A scene that only spins on its own axis still reads
  // as a video playing in the corner; reacting to the viewer is what makes it feel present.
  let paraX=0,paraY=0,paraTX=0,paraTY=0,scrollT=0,scrollV=0;
  const baseCamY=camera.position.y, baseCamZ=camera.position.z;
  const onWindowPointer=(e:PointerEvent)=>{
    paraTX=(e.clientX/window.innerWidth-.5)*2;
    paraTY=(e.clientY/window.innerHeight-.5)*2;
  };
  const onWindowScroll=()=>{
    const h=Math.max(1,window.innerHeight);
    scrollT=Math.min(1.4,Math.max(0,window.scrollY/h));
  };
  window.addEventListener('pointermove',onWindowPointer,{passive:true});
  window.addEventListener('scroll',onWindowScroll,{passive:true});
  onWindowScroll();
  const onPointerDown=(e:PointerEvent)=>{if(e.pointerType==='touch'&&e.isPrimary===false)return;drag=true;downX=e.clientX;downY=e.clientY;canvas.setPointerCapture?.(e.pointerId);};
  const onPointerMove=(e:PointerEvent)=>{if(!drag)return;const dx=e.clientX-downX,dy=e.clientY-downY;targetY+=dx*.0043;targetX=Math.max(-.36,Math.min(.36,targetX+dy*.003));downX=e.clientX;downY=e.clientY;};
  const onPointerUp=()=>{drag=false;};
  canvas.addEventListener('pointerdown',onPointerDown);
  canvas.addEventListener('pointermove',onPointerMove,{passive:true});
  canvas.addEventListener('pointerup',onPointerUp);canvas.addEventListener('pointercancel',onPointerUp);
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;},{threshold:0});observer.observe(container);
  const resize=()=>{
    const r=container.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
    const cap=lowPower?1:1.45;const budget=lowPower?650000:1650000;
    const dpr=Math.min(window.devicePixelRatio||1,cap,Math.sqrt(budget/(w*h)));
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  };
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);resize();
  const lost=(e:Event)=>{e.preventDefault();alive=false;cancelAnimationFrame(frame);onFailure('WebGL context lost');};
  canvas.addEventListener('webglcontextlost',lost);
  let ready=false;
  const render=(now:number)=>{
    if(!alive)return;
    frame=requestAnimationFrame(render);
    if(!visible||document.hidden)return;
    if(last && now-last<(lowPower?46:31))return;
    const dt=last?Math.min((now-last)*.001,.055):0;last=now;
    if(animation){elapsed+=dt;rotY+=(targetY-rotY)*.04;rotX+=(targetX-rotX)*.045;sculptures.rotation.set(rotX+Math.sin(elapsed*.24)*.032,rotY+Math.sin(elapsed*.165)*.34,0);}
    else {rotY+=(targetY-rotY)*.12;rotX+=(targetX-rotX)*.12;sculptures.rotation.set(rotX,rotY,0);}
    for(const orb of orbitalGroups){orb.group.rotation.y=(orb.phase*.07)+(animation?elapsed*orb.speed:0);}
    innerFacet.rotation.set(elapsed*.10,elapsed*.13,elapsed*.08);
    // Ease toward the pointer rather than tracking it: direct tracking feels twitchy and ties
    // the scene's motion to the viewer's hand speed.
    paraX+=(paraTX-paraX)*.045; paraY+=(paraTY-paraY)*.045;
    scrollV+=(scrollT-scrollV)*.07;
    camera.position.x=paraX*.62;
    camera.position.y=baseCamY-paraY*.34-scrollV*1.15;
    camera.position.z=baseCamZ+scrollV*2.1;
    camera.lookAt(0,-1.46+scrollV*.55,0);
    sculptures.position.y=-scrollV*.42;
    if(animation){ambientDust.rotation.y=elapsed*.012;ambientDust.position.y=Math.sin(elapsed*.21)*.16-scrollV*.5;}
    renderer.render(scene,camera);
    if(!ready){ready=true;onReady();}
  };
  frame=requestAnimationFrame(render);
  return {
    setMotion(enabled:boolean){animation=enabled;},
    destroy(){
      alive=false;cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();
      window.removeEventListener('pointermove',onWindowPointer);window.removeEventListener('scroll',onWindowScroll);
      canvas.removeEventListener('pointerdown',onPointerDown);canvas.removeEventListener('pointermove',onPointerMove);
      canvas.removeEventListener('pointerup',onPointerUp);canvas.removeEventListener('pointercancel',onPointerUp);canvas.removeEventListener('webglcontextlost',lost);
      scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});
      glowTex.dispose();envTarget.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
