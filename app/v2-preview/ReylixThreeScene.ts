'use client';

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export type ReylixThreeOptions = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  /**
   * The element whose visibility decides whether the scene is worth drawing. The container
   * is a fixed, full-viewport layer, so observing that meant the answer was always yes and
   * the scene rendered for the whole length of the page. Pass the area it actually serves.
   */
  activeArea?: HTMLElement | null;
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
  const { canvas, container, activeArea, reducedMotion, onReady, onFailure } = opts;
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
  // A desktop with four cores or fewer is not the machine this scene was tuned on. It was
  // being handed the full terrain, a full-resolution mirror and a 1.45x render scale, and
  // it answered with five frames a second - which is what made every hover feel like it
  // took a second to happen, because the page could not repaint any sooner.
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  const lowPower = mobile || softwareLikely || fewCores || Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData);
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:lowPower?'low-power':'high-performance',preserveDrawingBuffer:false});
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
  // Opaque sky. While the canvas was a boxed column this had to stay transparent or it
  // painted a rectangle on the page; full bleed means the scene owns the viewport, and a
  // graded sky is what gives the valley a top and a distance.
  const skyCan=document.createElement('canvas');skyCan.width=4;skyCan.height=256;
  const sctx=skyCan.getContext('2d');
  if(sctx){const g=sctx.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#040812');g.addColorStop(.42,'#071327');g.addColorStop(.72,'#0b2345');g.addColorStop(1,'#071021');
    sctx.fillStyle=g;sctx.fillRect(0,0,4,256);}
  const skyTex=new THREE.CanvasTexture(skyCan);skyTex.colorSpace=THREE.SRGBColorSpace;
  scene.background=skyTex;
  scene.fog = new THREE.FogExp2('#0b1d3a', .0098);
  const camera = new THREE.PerspectiveCamera(mobile?38:34,1,.1,80);
  // Pulled back: at the previous distance the outer rings were cropped by the canvas edges.
  camera.position.set(0, -.15, mobile?17.5:15.5);
  camera.lookAt(0,-1.30,0);

  // Generated studio lighting: chrome and physically based glass are genuinely reflective.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room as unknown as THREE.Scene, .055);
  scene.environment = envTarget.texture;
  room.dispose();
  pmrem.dispose();

  scene.add(new THREE.AmbientLight('#25456f',.38));
  // Sky/ground bounce so the ridges have form, and a long raking light so they have edges.
  scene.add(new THREE.HemisphereLight('#345f9c','#04070e',.82));
  const rake=new THREE.DirectionalLight('#a8caff',1.75);rake.position.set(-9,3.4,4.5);scene.add(rake);
  const rake2=new THREE.DirectionalLight('#5f8de0',.8);rake2.position.set(11,2.6,3);scene.add(rake2);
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
  // (the old tube-and-pillar backdrop is gone: the terrain is the environment now)
  const archMat=new THREE.MeshStandardMaterial({color:'#0b172b',metalness:.35,roughness:.65,envMapIntensity:.12});
  const accentMat=new THREE.MeshBasicMaterial({color:'#2e72d3',transparent:true,opacity:.18,depthWrite:false});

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
  // ---------------------------------------------------------------------------------
  // The world. Rings suspended in empty black read as an object on a page; ridges, a water
  // line and a horizon read as somewhere you are standing. This is the difference, and it
  // is geometry, not post-processing.
  const hash=(x:number,y:number)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
  const vnoise=(x:number,y:number)=>{
    const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
    const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
    const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);
    return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;
  };
  const fbm=(x:number,y:number)=>{let s=0,amp=.5,f=1;for(let o=0;o<4;o++){s+=vnoise(x*f,y*f)*amp;f*=2.03;amp*=.5;}return s;};

  const TERR_SEG = lowPower?148:168;
  const terrainGeo=new THREE.PlaneGeometry(190,190,TERR_SEG,TERR_SEG);
  {
    const pos=terrainGeo.attributes.position as THREE.BufferAttribute;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i), y=pos.getY(i);
      // A corridor: the floor stays low near the centre so the object has air around it,
      // and the ground climbs away on both sides into ridges.
      const d=Math.abs(x);
      const ridge=Math.pow(Math.max(0,(d-5.2)/16),1.5)*8.5;
      const far=Math.max(0,(-y-10)/40);
      const n=fbm(x*.055+11,y*.055+4)*3.1 + fbm(x*.17,y*.17)*.85;
      pos.setZ(i, ridge + far*1.6 + n*(.45+ridge*.3));
    }
    pos.needsUpdate=true; terrainGeo.computeVertexNormals();
  }
  const terrain=new THREE.Mesh(terrainGeo,new THREE.MeshStandardMaterial({
    color:'#1c3f70',roughness:.86,metalness:.06,flatShading:false}));
  terrain.rotation.x=-Math.PI/2; terrain.position.y=-3.15; scene.add(terrain);

  // Water. A real mirror, not a shiny material: the reflection of the object in the surface
  // is most of what sells the space.
  // A real mirror renders the entire scene a second time on every frame. On an integrated
  // GPU that is the single most expensive thing on the page, and it buys a reflection the
  // visitor never sees properly because the frame rate it costs makes everything stutter.
  // Those machines get a still, tinted surface instead.
  const water: THREE.Object3D = lowPower
    ? new THREE.Mesh(new THREE.PlaneGeometry(190,190),
        new THREE.MeshBasicMaterial({color:new THREE.Color('#0a1c33'),transparent:true,opacity:.80}))
    : new Reflector(new THREE.PlaneGeometry(190,190),{
        textureWidth:512, textureHeight:512, color:new THREE.Color('#0a1c33')});
  water.rotation.x=-Math.PI/2; water.position.y=-2.86; scene.add(water);
  const waterTint=new THREE.Mesh(new THREE.PlaneGeometry(190,190),new THREE.MeshBasicMaterial({
    color:'#061020',transparent:true,opacity:.2,depthWrite:false}));
  waterTint.rotation.x=-Math.PI/2; waterTint.position.y=-2.855; scene.add(waterTint);

  // A reflection without a mirror, and a glow without a bloom pass.
  //
  // The Reflector renders the entire scene a second time every frame, and bloom is five
  // full-screen blurs. On an integrated GPU those two cost the scene most of its frame
  // rate, and losing them cost the scene most of its look. Neither trade was necessary:
  // what the reflection actually shows is the object, and what bloom actually adds around
  // it is a halo. Both of those can be drawn directly for the price of a few quads.
  let echo: THREE.Object3D | null = null;
  const glowMats: THREE.SpriteMaterial[] = [];
  if (lowPower) {
    // Turned through half a circle rather than scaled by -1: a negative scale flips
    // winding order and breaks culling and lighting on the copy.
    const holder = new THREE.Group();
    holder.rotation.x = Math.PI;
    holder.position.y = -5.72;
    scene.add(holder);
    echo = new THREE.Group();
    holder.add(echo);
    const copy = crystal.clone(true);
    copy.position.copy(crystal.position);
    echo.add(copy);

    const glowTex = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      if (g) {
        const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        rg.addColorStop(0, 'rgba(164,212,255,0.92)');
        rg.addColorStop(0.34, 'rgba(84,152,250,0.34)');
        rg.addColorStop(1, 'rgba(36,104,232,0)');
        g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
      }
      return new THREE.CanvasTexture(cv);
    })();
    for (const [size, opacity] of [[6.4, 0.20], [3.1, 0.26]] as const) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity,
      });
      glowMats.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(size, size, 1);
      // Behind the object, not over it: bloom surrounds a bright thing, it does not
      // wash it out, and additive sprites drawn last would do exactly that.
      sprite.renderOrder = -2;
      crystal.add(sprite);
    }
  }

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

  // (the former flat horizon plane is gone: the terrain is the horizon now)


  const haze=new THREE.Mesh(new THREE.PlaneGeometry(6.2,3.3),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.25}));haze.position.set(0,.15,-3.4);scene.add(haze);

  // Deterministic floating sparks with a modest draw cost.
  const particleCount=lowPower?96:110;const positions=new Float32Array(particleCount*3);
  for(let i=0;i<particleCount;i++){const phi=i*2.39996;const radius=2.0+.9*((i*37%71)/71);positions[3*i]=Math.cos(phi)*radius;positions[3*i+1]=Math.sin(phi)*radius*.92;positions[3*i+2]=((i*17%83)/83)*3.2-1.6;}
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.025,color:'#a2ceff',transparent:true,opacity:.53,depthWrite:false,blending:THREE.AdditiveBlending}));sculptures.add(dust);

  // Bloom. The single biggest cinematic difference per unit of effort: it is what turns
  // emissive geometry into light in the air rather than bright pixels.
  // Bloom is five full-screen blur passes. Same reasoning as the mirror: on the hardware
  // that takes this path it costs more than the glow is worth, so those machines draw the
  // scene straight to the canvas and skip the composer entirely.
  const composer=new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene,camera));
  const bloom=new UnrealBloomPass(new THREE.Vector2(1,1), .32, .72, .80);
  if(!lowPower) composer.addPass(bloom);

  // Reduced motion keeps the scene alive but damps travel and parallax: stillness is not
  // what the setting asks for, large sweeping movement is.
  // At .28 the camera barely answered the scroll, which is partly why the object seemed to
  // sit high and stay there. Reduced motion should soften the travel, not cancel it.
  const motionScale = reducedMotion ? .75 : 1;
  let alive=true,visible=true,animation=true,last=0,elapsed=0,frame=0;
  let samples=0,slow=0,quick=0;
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
  // Below the hero every section is 95.7% opaque, so the scene shows through at about four
  // percent - invisible, and it was costing a full render of the scene twice over (the water
  // is a real mirror) on every frame for the entire scroll. Draw it where it can be seen.
  const gate=activeArea??container;
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;},{threshold:0,rootMargin:'120px'});observer.observe(gate);
  // How much resolution this machine can afford is not something that can be guessed from
  // a core count or a GPU string, and guessing it wrong in either direction is what has
  // been wrong with this scene: too low and it looks soft, too high and it stutters. So
  // start at a good setting and let the scene measure itself - the loop below raises and
  // lowers this between 55% and 100% according to the frame times it actually gets.
  let qualityScale = 1, lastQualityChange = 0;
  let framingPull = 0, shortLift = 0;
  let lastW=0,lastH=0,lastDpr=0;
  const resize=()=>{
    const r=container.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
    const cap=lowPower?1.4:1.5;const budget=lowPower?1150000:1500000;
    const dpr=Math.min(window.devicePixelRatio||1,cap,Math.sqrt(budget/(w*h)))*qualityScale;
    // A short or narrow canvas crops the rings. Step the camera back instead.
    // This keyed off aspect, so it only fired on narrow canvases. The owner's window is
    // 1280x559 - wide and SHORT - where aspect is 2.7 and this did nothing, and the object
    // ended up sitting across the headline. Short is the case that matters: step back so it
    // is smaller, and lift it into the band the copy leaves free.
    const squeeze = Math.max(0, (660 - h) / 660);
    // The frame the owner picked is the scene's opening state: camera where it starts and
    // the object where it was composed. Both adjustments I had added are off for his case.
    // Removing the step-back kept the size; the lift I added in its place then pushed the
    // object up out of frame and cut its top off, which was the whole complaint again. No
    // lift. The aspect term stays only for genuinely narrow windows, where the rings would
    // be cut off at the sides instead.
    framingPull = Math.max(0,(1.62-(w/h)))*5.4;
    shortLift = 0;
    // Reallocating the drawing buffer is expensive on a weak GPU - hundreds of ms - and a
    // ResizeObserver fires for changes that leave the size identical. Do nothing then.
    if(w===lastW && h===lastH && Math.abs(dpr-lastDpr)<.001) return;
    lastW=w;lastH=h;lastDpr=dpr;
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    if(!lowPower){composer.setPixelRatio(dpr);composer.setSize(w,h);bloom.setSize(w,h);}
  };
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);resize();
  const lost=(e:Event)=>{e.preventDefault();alive=false;cancelAnimationFrame(frame);onFailure('WebGL context lost');};
  canvas.addEventListener('webglcontextlost',lost);
  let ready=false;
  const render=(now:number)=>{
    if(!alive)return;
    frame=requestAnimationFrame(render);
    if(document.hidden)return;
    // Same as the industry scene: offscreen it ticks over rather than stopping dead, so the
    // canvas never goes blank and coming back is instant instead of a second or two.
    if(!visible){ if(now-last<480) return; }
    else if(last && now-last<31)return;
    const dt=last?Math.min((now-last)*.001,.055):0;
    // Watch the real cost of a frame and trade resolution for smoothness, or back again.
    if(last){
      // Count slow frames rather than averaging them. A mean is dragged up by the odd
      // 300ms stall - a browser doing something else for a moment - and on the machine
      // this was measured on that was costing a third of the resolution for a scene whose
      // typical frame was a comfortable 19ms. What matters is how often it is slow, not
      // how bad the worst moment was.
      const d=now-last; samples++;
      if(d>40) slow++; else if(d<25) quick++;
      if(samples>=80){
        const slowShare=slow/samples, quickShare=quick/samples;
        samples=0; slow=0; quick=0;
        const want = slowShare>0.34 ? Math.max(.55,qualityScale*.84)
                   : quickShare>0.9 ? Math.min(1,qualityScale*1.1)
                   : qualityScale;
        // Each change here reallocates the buffer, which is itself a stall the owner sees.
        // So only act on a decisive difference, and no more than once every six seconds -
        // otherwise the thing meant to smooth the scene is what keeps interrupting it.
        if(Math.abs(want-qualityScale)>.08 && now-lastQualityChange>6000){
          qualityScale=want; lastQualityChange=now; resize();
        }
      }
    }
    last=now;
    if(animation){elapsed+=dt;rotY+=(targetY-rotY)*.04;rotX+=(targetX-rotX)*.045;sculptures.rotation.set(rotX+Math.sin(elapsed*.24)*.032,rotY+Math.sin(elapsed*.165)*.34,0);}
    if(echo){echo.position.copy(sculptures.position);echo.rotation.copy(sculptures.rotation);}
    else {rotY+=(targetY-rotY)*.12;rotX+=(targetX-rotX)*.12;sculptures.rotation.set(rotX,rotY,0);}
    for(const orb of orbitalGroups){orb.group.rotation.y=(orb.phase*.07)+(animation?elapsed*orb.speed:0);}
    innerFacet.rotation.set(elapsed*.10,elapsed*.13,elapsed*.08);
    // Ease toward the pointer rather than tracking it: direct tracking feels twitchy and ties
    // the scene's motion to the viewer's hand speed.
    paraX+=(paraTX-paraX)*.045; paraY+=(paraTY-paraY)*.045;
    scrollV+=(scrollT-scrollV)*.07;
    // Travel: scrolling flies the camera down the corridor and lowers it toward the water,
    // so the ridges pass and the reflection comes up to meet the object.
    camera.position.x=(paraX*.62+Math.sin(scrollV*1.1)*.5)*motionScale;
    camera.position.y=baseCamY-(paraY*.34+scrollV*.95)*motionScale;
    camera.position.z=baseCamZ+framingPull-scrollV*6.4*motionScale;
    camera.lookAt(0,-1.30+scrollV*.75*motionScale,-scrollV*2.2*motionScale);
    // Rest where the scene was composed; scroll takes it down from there. This read .55
    // from the pinned-hero days and was lifting the object into the header at the top of
    // the page.
    sculptures.position.y=.26+shortLift-scrollV*.28;
    if(animation){ambientDust.rotation.y=elapsed*.012;ambientDust.position.y=Math.sin(elapsed*.21)*.16-scrollV*.5;}
    if(lowPower) renderer.render(scene,camera); else composer.render();
    if(!ready){ready=true;onReady();}
  };
  frame=requestAnimationFrame(render);
  return {
    setMotion(enabled:boolean){animation=enabled;},
    destroy(){
      alive=false;cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();composer.dispose();for(const m of glowMats){m.map?.dispose();m.dispose();}(water as Partial<{dispose:()=>void}>).dispose?.();
      window.removeEventListener('pointermove',onWindowPointer);window.removeEventListener('scroll',onWindowScroll);
      canvas.removeEventListener('pointerdown',onPointerDown);canvas.removeEventListener('pointermove',onPointerMove);
      canvas.removeEventListener('pointerup',onPointerUp);canvas.removeEventListener('pointercancel',onPointerUp);canvas.removeEventListener('webglcontextlost',lost);
      scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});
      glowTex.dispose();envTarget.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
