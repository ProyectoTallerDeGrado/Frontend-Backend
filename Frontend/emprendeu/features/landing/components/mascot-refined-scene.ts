import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HalfFloatType,
  HemisphereLight,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  PCFSoftShadowMap,
  SplineCurve,
  Sprite,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Material,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";



/**
 * Mascota del CIE-U: la bombilla que presenta, modelada en código con three.js (sin archivos de
 * modelo del cuerpo). Guantes esculpidos en Blender y cargados en GLB, con geometría de respaldo.
 * Unidad de referencia = 2.2; tope del vidrio y=1, frente=+Z; suelas y=-2.696.
 * El bloom es selectivo y la pose queda fija hasta la aprobación visual.
 */

const BG = 0x303030; // Neutral oscurece los tonos bajos: en pantalla queda ≈ #1a1a1a
const EXPOSURE = 1.15;

/** Capa de los objetos que brillan con bloom. */
const BLOOM = 1;

// ───────────────────────── materiales y texturas ─────────────────────────


function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace; // el canvas pinta colores sRGB
  return tex;
}

function radialTexture(stops: [number, string][]) {
  return canvasTexture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Iris marrón oscuro con un degradado miel abajo y la pupila negra al centro. */
function irisTexture(left = false) {
  return canvasTexture(512, (ctx, s) => {
    const g=ctx.createLinearGradient(0,0,0,s);
    g.addColorStop(0,"#361102");g.addColorStop(.48,"#5b2508");g.addColorStop(.78,"#cd5200");g.addColorStop(1,"#f6b203");
    ctx.fillStyle=g;ctx.fillRect(0,0,s,s);
    // Fibras radiales discretas y una media luna ámbar bajo la pupila.
    for(let i=0;i<120;i++) {
      const a=i*Math.PI*2/120;ctx.strokeStyle=i%2?"rgba(255,193,50,.09)":"rgba(60,15,0,.12)";
      ctx.beginPath();ctx.moveTo(s/2+Math.cos(a)*s*.31,s*.46+Math.sin(a)*s*.31);ctx.lineTo(s/2+Math.cos(a)*s*.5,s/2+Math.sin(a)*s*.5);ctx.stroke();
    }
    const pupilX = s * (left ? .55 : .50);
    const pupil=ctx.createRadialGradient(pupilX,s*.36,s*.14,pupilX,s*.41,s*.39);
    pupil.addColorStop(0,"#210a02");pupil.addColorStop(.8,"#361102");pupil.addColorStop(1,"rgba(54,17,2,0)");
    ctx.fillStyle=pupil;ctx.fillRect(0,0,s,s);
    const edge=ctx.createRadialGradient(s/2,s/2,s*.39,s/2,s/2,s*.52);edge.addColorStop(0,"rgba(50,13,0,0)");edge.addColorStop(1,"rgba(50,13,0,.85)");ctx.fillStyle=edge;ctx.fillRect(0,0,s,s);
    if (left) {
      const amber = ctx.createRadialGradient(s*.57,s*.89,0,s*.57,s*.89,s*.19);
      amber.addColorStop(0,"rgba(255,224,88,.98)");
      amber.addColorStop(.31,"rgba(255,167,14,.88)");
      amber.addColorStop(.64,"rgba(239,102,5,.49)");
      amber.addColorStop(1,"rgba(239,102,5,0)");
      ctx.fillStyle = amber;
      ctx.fillRect(0,0,s,s);
    }
  });
}

/**
 * Interior dorado con gradiente emisivo y sombreado físico. La capa brillante externa
 * y las cintas de reflejo se construyen por separado. `glow` queda fijo durante la revisión.
 */
function glassMaterial(glow: { value: number }) {
  const m=new MeshPhysicalMaterial({color:0xffffff,roughness:.18,clearcoat:1,clearcoatRoughness:.12,depthWrite:true,emissive:0xffffff,envMapIntensity:.55});
  m.onBeforeCompile=shader=>{
    shader.uniforms.uCore={value:new Color(0xffdb3d).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uMiddle={value:new Color(0xffad0d).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uEdge={value:new Color(0xf28c00).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uTop={value:new Color(0xf8a534).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uGlow=glow;
    shader.uniforms.uInnerGlow={value:new Color(0xffe84a).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uGlassLine={value:new Color(0xffd668).multiplyScalar(1/EXPOSURE)};
    shader.uniforms.uBlush={value:new Color(0xf47d17).multiplyScalar(1/EXPOSURE)};
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vObj; varying vec3 vN; varying vec3 vEye;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=position;vN=normalize(normalMatrix*normal);vEye=-(modelViewMatrix*vec4(position,1.0)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;varying vec3 vN;varying vec3 vEye;uniform vec3 uCore;uniform vec3 uMiddle;uniform vec3 uEdge;uniform vec3 uTop;uniform float uGlow;uniform vec3 uInnerGlow;uniform vec3 uGlassLine;uniform vec3 uBlush;').replace('#include <color_fragment>',`#include <color_fragment>
      float f=pow(1.0-abs(dot(normalize(vN),normalize(vEye))),1.2);
      vec3 warm=mix(uCore,uMiddle,smoothstep(.12,.7,f));
      warm=mix(warm,uTop,smoothstep(-.05,.9,vObj.y)*.8);
      // El reflejo interno corre paralelo al perfil, a una distancia fija en términos angulares.
      float lower = 1.0 - smoothstep(-0.83,-0.26,vObj.y);
      float filamentGlow = lower * exp(-pow(vObj.x / 0.62, 2.0));
      warm = mix(warm,uInnerGlow,0.82 * filamentGlow);
      // El rubor vive en la superficie del vidrio, debajo de los ojos.
      vec2 leftCheek = (vObj.xy - vec2(-.54,-.46)) / vec2(.30,.22);
      vec2 rightCheek = (vObj.xy - vec2(.72,-.38)) / vec2(.27,.21);
      float blush = max(exp(-dot(leftCheek,leftCheek)), exp(-dot(rightCheek,rightCheek)));
      warm = mix(warm,uBlush,blush * .70 * smoothstep(0.0,.15,vObj.z));
      float neck = 1.0 - smoothstep(-1.15,-.96,vObj.y);
      float neckSides = smoothstep(.26,.53,abs(vObj.x));
      warm = mix(warm,uEdge,neck * neckSides * .70);
      warm = mix(warm,uEdge,smoothstep(0.50,0.97,f) * 0.94);
      float innerLine = smoothstep(0.56,0.70,f) * (1.0-smoothstep(0.73,0.86,f));
      float outerCatch = smoothstep(0.89,0.99,f);
      warm = mix(warm,uGlassLine,0.68 * innerLine + 0.40 * outerCatch);
      float orangeRim = smoothstep(.75,.96,f);
      warm = mix(warm,uEdge,.17 * orangeRim);
      diffuseColor.rgb=warm*.48;
    `).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance=warm*(.92+.03*uGlow);");
  };
  return m;
}

/** Reflejo ancho adherido a la superficie, con bordes suaves y extremos redondos. */
function reflection(points: V3[], width: number, opacity: number) {
  const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
  const vertices: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const lengthSegments = 80;
  const widthSegments = 8;
  const stride = widthSegments + 1;
  for (let row = 0; row <= lengthSegments; row++) {
    const t = row / lengthSegments;
    const center = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const side = new Vector2(-tangent.y,tangent.x).normalize();
    const halfWidth = width * Math.pow(Math.sin(Math.PI * t),.35);
    for (let column = 0; column <= widthSegments; column++) {
      const u = column / widthSegments;
      const across = (2 * u - 1) * halfWidth;
      const x = center.x + side.x * across;
      const y = center.y + side.y * across;
      const r = radiusAt(y);
      // La cinta sigue el vidrio también a lo ancho, para que no lo atraviesen las caras.
      const z = Math.sqrt(Math.max(.001,r*r-x*x)) + .022;
      vertices.push(x+glassAxisAt(y),y,z);
      uv.push(u,t);
      if (row < lengthSegments && column < widthSegments) {
        const index = row * stride + column;
        indices.push(index,index+1,index+stride,index+1,index+stride+1,index+stride);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(vertices,3));
  geometry.setAttribute("uv",new Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const map = canvasTexture(128,(ctx,size) => {
    const gradient = ctx.createLinearGradient(0,0,size,0);
    gradient.addColorStop(0,"rgba(255,249,214,0)");
    gradient.addColorStop(.18,"rgba(255,249,214,.65)");
    gradient.addColorStop(.45,"rgba(255,249,230,1)");
    gradient.addColorStop(.8,"rgba(255,249,214,.95)");
    gradient.addColorStop(1,"rgba(255,249,214,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,size,size);
  });
  const patch = new Mesh(geometry,new MeshBasicMaterial({
    map,
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
    side: DoubleSide,
  }));
  patch.renderOrder = 4;
  return patch;
}

// ───────────────────────── utilidades de geometría ─────────────────────────

type V3 = [number, number, number];

function mesh(geometry: BufferGeometry, material: Material, position?: V3, scale?: V3) {
  const m = new Mesh(geometry, material);
  if (position) m.position.set(...position);
  if (scale) m.scale.set(...scale);
  return m;
}

/** Tubo suave sobre una Catmull-Rom con las puntas redondeadas (cápsula curva). */
function softTube(points: V3[], radius: number, material: Material) {
  const g = new Group();
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal");
  g.add(new Mesh(new TubeGeometry(curve, 64, radius, 16, false), material));
  for (const p of [points[0], points[points.length - 1]]) g.add(mesh(new SphereGeometry(radius, 16, 12), material, p));
  return g;
}

/**
 * Torno a partir de una spline 2D (perfil radio-altura). LatheGeometry pone las normales hacia
 * afuera solo si el perfil va de abajo hacia arriba, así que se ordena por altura.
 */
function lathe(profile: [number, number][], segments = 96, samples = 80) {
  const points = new SplineCurve(profile.map(([x, y]) => new Vector2(x, y))).getPoints(samples);
  if (points[0].y > points[points.length - 1].y) points.reverse();
  return new LatheGeometry(points, segments);
}

// ───────────────────────── vidrio ─────────────────────────

// Cúpula: semicírculo exacto (radio 1.1, centro en y = -0.1); debajo, el cuello que se estrecha.
// ── Referencia (public/mascota/referencia-foco.png). Unidad = ancho máximo del vidrio; origen =
// centro superior del vidrio; Y hacia ABAJO. En la imagen: origen en el píxel (224, 127), 1 u = 268 px.

const DOME_R = 1.1;
const DOME_Y = -0.1;
const GLASS_PROFILE: [number, number][] = [
  ...[90, 72, 54, 36, 18, 0].map((deg): [number, number] => {
    const a = MathUtils.degToRad(deg);
    return [DOME_R * Math.cos(a), DOME_Y + DOME_R * Math.sin(a)];
  }),
  [1.04, -0.45],
  [0.88, -0.74],
  [0.72, -0.97],
  [0.55, -1.14],
  [0.517, -1.354],
];
const SOCKET_X = .047;
const SOCKET_Y = -1.37;

function glassAxisAt(y: number) {
  return SOCKET_X * MathUtils.smoothstep(-y, .76, 1.32);
}

function neckRadius(radius: number, depth: number) {
  const taper = .014 * MathUtils.smoothstep(depth,1.07,1.26);
  const flare = .043 * MathUtils.smoothstep(depth,1.24,1.389);
  // Ganamos ancho en el cuello y recuperamos el asiento antes de llegar a la rosca.
  const shoulderBlend = MathUtils.smoothstep(depth,1.00,1.20);
  const seatBlend = 1 - .74 * MathUtils.smoothstep(depth,1.23,1.389);
  const fullerNeck = .036 * shoulderBlend * seatBlend;
  const belly = .039 * MathUtils.smoothstep(depth,.06,.55)
    * (1 - MathUtils.smoothstep(depth,.65,.95));
  const seatTaper = .016 * MathUtils.smoothstep(depth,1.13,1.29);
  return radius + belly - taper + flare + fullerNeck - seatTaper;
}

const GLASS_POINTS = new SplineCurve(GLASS_PROFILE.map(([x,y]) => new Vector2(x,y)))
  .getPoints(120)
  .map(({x,y}) => new Vector2(neckRadius(x,-y),y));
for (let i = 1; i <= 8; i++) {
  const depth = MathUtils.lerp(1.354,1.389,i/8);
  GLASS_POINTS.push(new Vector2(neckRadius(.517 - .10 * (depth - 1.354),depth),-depth));
}

function glassGeometry() {
  const geometry = new LatheGeometry([...GLASS_POINTS].reverse(), 128);
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const warpedNormal = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    position.setX(i, position.getX(i) + glassAxisAt(y));
    // La cizalla también inclina la normal, sin crear una costura nueva en el torno.
    const axisSlope = (glassAxisAt(y + .001) - glassAxisAt(y - .001)) / .002;
    warpedNormal.fromBufferAttribute(normal,i);
    warpedNormal.y -= axisSlope * warpedNormal.x;
    warpedNormal.normalize();
    normal.setXYZ(i,warpedNormal.x,warpedNormal.y,warpedNormal.z);
  }
  return geometry;
}

/** Radio del vidrio a la altura `y`. */
function radiusAt(y: number) {
  for (let i = 1; i < GLASS_POINTS.length; i++) {
    const a = GLASS_POINTS[i - 1];
    const b = GLASS_POINTS[i];
    if ((a.y - y) * (b.y - y) <= 0) return MathUtils.lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1));
  }
  return 0;
}

/** Pega un objeto a la superficie del vidrio en (x, y), orientado hacia afuera. */
function onGlass(item: Object3D, x: number, y: number, lift = 0) {
  const r = radiusAt(y) + lift;
  const z = Math.sqrt(Math.max(r * r - x * x, 0.0001));
  item.position.set(x + glassAxisAt(y), y, z);
  const normal = new Vector3(x, y * 0.3, z).normalize();
  item.lookAt(item.position.clone().add(normal));
}

// ───────────────────────── cara ─────────────────────────

/** Óvalo con UV frontales: el iris entero queda por delante de la esclerótica. */
function ovalGeometry(width:number,height:number,depth:number) {
  const g=new SphereGeometry(1,64,40);g.scale(width/2,height/2,depth);
  const pos=g.attributes.position, uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/width+.5,pos.getY(i)/height+.5);
  return g;
}

function taperedTube(points:V3[],radius:number,material:Material) {
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,"centripetal");
  const geo=new TubeGeometry(curve,64,radius,16,false),pos=geo.attributes.position;
  for(let i=0;i<=64;i++) {
    const center=curve.getPointAt(i/64),factor=.48+.52*Math.pow(Math.sin(Math.PI*i/64),.7);
    for(let j=0;j<=16;j++){const k=i*17+j;const v=new Vector3().fromBufferAttribute(pos,k).sub(center).multiplyScalar(factor).add(center);pos.setXYZ(k,v.x,v.y,v.z);}
  }
  geo.computeVertexNormals();const group=new Group();group.add(new Mesh(geo,material));
  for(const pt of [points[0],points.at(-1)!])group.add(mesh(new SphereGeometry(radius*.48,20,12),material,pt));
  return group;
}

function buildEye(irisMap:CanvasTexture,left:boolean) {
  const eye=new Group();eye.name=left?"eye-left":"eye-right";
  const w=left?.57:.506,h=left?.54:.56;
  const outline=new MeshStandardMaterial({color:0x5a2907,roughness:.5});
  const creamMap=canvasTexture(256,(ctx,size)=>{
    const g=ctx.createRadialGradient(size*.4,size*.4,size*.1,size*.5,size*.5,size*.65);
    g.addColorStop(0,"#fff8e9");g.addColorStop(.7,"#fff0d3");g.addColorStop(1,"#e7b57f");ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
    if (left) {
      const warmEdge = ctx.createRadialGradient(size*.08,size*.69,0,size*.08,size*.69,size*.66);
      warmEdge.addColorStop(0,"rgba(227,132,72,.31)");
      warmEdge.addColorStop(.58,"rgba(232,161,107,.12)");
      warmEdge.addColorStop(1,"rgba(232,161,107,0)");
      ctx.fillStyle = warmEdge;
      ctx.fillRect(0,0,size,size);
    }
  });
  eye.add(mesh(ovalGeometry(w+.007,h+.007,.075),outline,[0,0,-.006]));
  eye.add(mesh(ovalGeometry(w,h,.085),new MeshBasicMaterial({map:creamMap,toneMapped:false}),[0,-.007,.008]));
  const look = new Group();
  look.name = "iris";
  look.position.set(left ? .069 : -.038, left ? -.008 : .019, .103);
  const iw=left?.369:.352,ih=.44;
  look.add(mesh(ovalGeometry(iw,ih,.052),new MeshBasicMaterial({map:irisMap,toneMapped:false})));
  const shine = new MeshBasicMaterial({color: 0xffffff,toneMapped: false});
  look.add(mesh(new SphereGeometry(left ? .045 : .053,24,18),shine,
    left ? [.039,.115,.049] : [-.065,.104,.052],[1,1.05,.25]));
  if (!left) {
    look.add(mesh(new SphereGeometry(.019,20,14),shine,[.064,-.093,.052],[1,1,.3]));
  }
  eye.add(look);

  const lidPoints: V3[] = [];
  const arc = left ? Math.PI * 1.08 : Math.PI * .94;
  for (let i = 0; i < 9; i++) {
    const angle = .1 + arc * i / 8;
    lidPoints.push([Math.cos(angle)*w*.503,Math.sin(angle)*h*.503,.015]);
  }
  eye.add(taperedTube(lidPoints,left ? .021 : .018,outline));
  return {eye,look};
}

function buildFace() {
  const face=new Group();face.name="face";
  const eyes:Group[]=[],looks:Group[]=[],brows:Object3D[]=[];const irisMap=irisTexture();
  const leftIrisMap = irisTexture(true);
  const browMaterial=new MeshBasicMaterial({color:0x5a2907,toneMapped:false});
  for(const side of [-1,1] as const){
    const left=side<0;const {eye,look}=buildEye(left ? leftIrisMap : irisMap,left);
    onGlass(eye,left?-.29:.522,left?-.205:-.09,.008);
    eye.rotation.set(0,left?-.06:.10,.12);face.add(eye);eyes.push(eye);looks.push(look);
    const brow=taperedTube([[-.16,-.035,0],[-.08,.025,0],[.04,.045,0],[.15,.018,0]],.046,browMaterial);
    onGlass(brow,left?-.40:.466,left?.20:.335,.016);brow.rotation.set(0,0,left?.18:-.12);brow.userData.baseY=brow.position.y;face.add(brow);brows.push(brow);
  }
  const smileMaterial = new MeshBasicMaterial({ color: 0x692604, toneMapped: false });
  const smile = taperedTube(
    [[-.143,.028,0],[-.089,-.014,.007],[0,-.032,.011],[.085,-.010,.006],[.138,.060,0]],
    .024,
    smileMaterial,
  );
  smile.name = "smile";
  onGlass(smile,.182,-.386,.018);
  smile.rotation.set(0,0,0);
  face.add(smile);
  const mouth=new Group();mouth.visible=false;face.add(mouth);
  return {face,eyes,looks,brows,smile,mouth};
}

// ───────────────────────── luz interior ─────────────────────────

function buildFilament() {
  const filament = new Group();
  filament.name = "filament";
  const wire = new MeshBasicMaterial({
    color: 0xfff8ca,
    toneMapped: false,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const z = .36;
  const leftPoints: V3[] = [
    [-.035,-1.253,z],[-.025,-1.05,z],[-.07,-.82,z],[-.18,-.67,z],
    [-.34,-.63,z],[-.4,-.73,z],[-.28,-.85,z],[-.075,-.87,z],
  ];
  const rightPoints: V3[] = [
    [.035,-1.253,z],[.05,-1.04,z],[.12,-.8,z],[.28,-.61,z],
    [.46,-.57,z],[.5,-.66,z],[.36,-.82,z],[.12,-.86,z],
  ];
  // Alinea los lazos de arriba y mantiene separados los apoyos en el disco.
  const aboveDisc = (y: number) => MathUtils.smoothstep(y,-1.11,-.80);
  filament.add(softTube(leftPoints.map(([x,y,depth]) =>
    [-.035 + (x + .035)*.96 + .014*aboveDisc(y),y,depth]),.033,wire));
  const rightLoop = softTube(rightPoints.map(([x,y,depth]) =>
    [x - .029*aboveDisc(y),y,depth]),.033,wire);
  rightLoop.scale.y = .914;
  rightLoop.position.y = -1.253 * (1 - rightLoop.scale.y);
  filament.add(rightLoop);
  filament.traverse(object => {
    object.layers.enable(BLOOM);
    object.renderOrder = 20;
  });

  const disc = mesh(new PlaneGeometry(.91,.109), new MeshBasicMaterial({
    map: radialTexture([
      [0,"rgba(255,248,202,1)"],
      [.36,"rgba(255,237,126,.95)"],
      [.69,"rgba(255,205,41,.68)"],
      [1,"rgba(255,185,13,0)"],
    ]),
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  }), [0,-1.279,.22]);
  disc.name = "filament-disc";
  disc.layers.enable(BLOOM);
  disc.renderOrder = 19;
  filament.add(disc);

  const innerRings = new Group();
  innerRings.name = "glass-interior-rings";
  for (const [radius,tube,color,opacity] of [
    [.435,.006,0xffd34c,.84],
    [.367,.007,0xfff086,.93],
    [.275,.007,0xfff4ac,.85],
  ]) {
    const ring = mesh(new TorusGeometry(radius,tube,12,108), new MeshBasicMaterial({
      color,
      opacity,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }), [0,-1.292,0]);
    ring.rotation.x = Math.PI / 2;
    ring.renderOrder = 21;
    innerRings.add(ring);
  }
  filament.add(innerRings);
  return { filament, disc };
}

// ───────────────────────── rayos ─────────────────────────

function buildRays() {
  const rays = new Group();
  const list: Mesh[] = [];
  const gold = new ShaderMaterial({
    uniforms: {
      centerColor: { value: new Color(0xffe455).multiplyScalar(1 / EXPOSURE) },
      edgeColor: { value: new Color(0xf5a800).multiplyScalar(1 / EXPOSURE) },
    },
    vertexShader: `
      varying vec3 viewNormal;
      varying vec3 toEye;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        viewNormal = normalMatrix * normal;
        toEye = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `
      uniform vec3 centerColor;
      uniform vec3 edgeColor;
      varying vec3 viewNormal;
      varying vec3 toEye;
      void main() {
        vec3 n = normalize(viewNormal);
        float facing = max(0.0, dot(n, normalize(toEye)));
        float grade = smoothstep(0.05, 0.97, facing);
        float light = max(0.0, dot(n, normalize(vec3(-0.5, 0.55, 1.0))));
        gl_FragColor = vec4(mix(edgeColor, centerColor, grade) * (0.78 + 0.22 * light), 1.0);
      }`,
  });
  const geometry = lathe(
    [[0,-.16],[.035,-.153],[.059,-.13],[.075,-.084],[.092,.005],
      [.105,.087],[.102,.136],[.083,.175],[.055,.198],[0,.209]],
    48,
    56,
  );
  for(const [i,x,y,angle] of [[0,-.418,1.132,.8],[1,.11,1.264,-.04],[2,.638,1.132,-.8]]) {
    const ray = mesh(geometry,gold,[x,y,0],[.78,1.08,.78]);
    ray.name = "idea-ray-" + i;
    ray.rotation.z = angle;
    ray.layers.enable(BLOOM);
    rays.add(ray);
    list.push(ray);
  }
  return { rays, list };
}

// ───────────────────────── cuerpo ─────────────────────────

/** Conserva el volumen bajo las luces cálidas y concentra el ámbar en los bordes. */
function graphiteMaterial(roughness: number, warmEdge: number, topRing = false) {
  const gray = new Color(topRing ? 0x625b60 : 0x6a5a5c);
  const luminance = gray.r * .2126 + gray.g * .7152 + gray.b * .0722;
  const material = new MeshStandardMaterial({color: gray, roughness, metalness: .08});
  material.onBeforeCompile = shader => {
    shader.uniforms.uGrayTint = { value: gray.clone().multiplyScalar(1 / luminance) };
    shader.uniforms.uWarmEdge = { value: warmEdge };
    shader.uniforms.uTopRing = { value: topRing ? 1 : 0 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vGraphiteHeight;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGraphiteHeight = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform vec3 uGrayTint;
        uniform float uWarmEdge;
        uniform float uTopRing;
        varying float vGraphiteHeight;`)
      .replace("#include <opaque_fragment>", `
        float shade = dot(outgoingLight, vec3(.2126,.7152,.0722));
        vec3 graphite = shade * uGrayTint * (.90 + .16 * uTopRing);
        float edge = 1.0 - max(0.0, dot(normal, normalize(vViewPosition)));
        float leftLight = smoothstep(0.0,0.8,dot(normal,normalize(vec3(-.82,.55,.14))));
        float lip = smoothstep(.12,.78,normal.y) * leftLight;
        float top = uTopRing * smoothstep(-1.59,-1.42,vGraphiteHeight);
        float amber = uWarmEdge * smoothstep(.39,.87,edge) * leftLight;
        amber += top * (.26 * lip + .29 * leftLight * smoothstep(.15,.77,edge));
        outgoingLight = mix(graphite, outgoingLight, amber) + shade * amber * vec3(.60,.14,0.0);
        outgoingLight += top * leftLight * smoothstep(.22,.81,edge) * vec3(.076,.022,.004);
        float side = smoothstep(.38,.92,abs(normal.x));
        float contour = smoothstep(.57,.99,edge) * side;
        outgoingLight += contour * vec3(.036,.028,.026);
        #include <opaque_fragment>
      `);
  };
  return material;
}

/** Una sola pieza torneada desde la cúpula inferior hasta el labio superior. */
function buildBase() {
  const profile: [number, number][] = [
    // Cúpula inferior.
    [0,-2.111],[.12,-2.111],[.23,-2.103],[.32,-2.086],[.415,-2.058],[.466,-2.025],
    [.498,-1.992],[.518,-1.954],
    // Banda inferior y primer surco.
    [.525,-1.929],[.529,-1.903],[.533,-1.877],[.535,-1.827],[.532,-1.796],
    [.524,-1.775],[.509,-1.756],[.517,-1.739],
    // Banda intermedia y segundo surco.
    [.539,-1.718],[.549,-1.688],[.552,-1.654],[.553,-1.605],[.548,-1.581],
    [.537,-1.565],[.521,-1.552],[.530,-1.536],
    // Banda superior y asiento del cuello.
    [.551,-1.517],[.563,-1.49],[.568,-1.464],[.569,-1.415],[.566,-1.392],
    [.558,-1.373],[.544,-1.363],[.510,-1.366],[.32,-1.371],[0,-1.371],
  ];
  const taperedProfile = profile.map(([radius,y]): [number, number] => {
    const lowerTaper = .055 * MathUtils.smoothstep(-y,1.67,1.94)
      + .018 * MathUtils.smoothstep(-y,1.83,2.06);
    return [radius * (1 - lowerTaper),y];
  });
  const screw = mesh(lathe(taperedProfile, 160, 260), graphiteMaterial(.55,.15,true));
  screw.name = "screw";
  screw.scale.set(1.013,1.043,1.013);
  screw.position.set(SOCKET_X, SOCKET_Y * (1 - screw.scale.y), 0);
  return screw;
}

type Ball = [number, number, number, number]; // x, y, z, radio (unidades del mundo)

/**
 * Forma blanda con metaballs (MarchingCubes): las esferas se funden en una sola superficie
 * continua, sin cortes entre dedos y palma. Se calcula una vez al crear la escena.
 */
function blob(material: Material, balls: Ball[], resolution = 48, subtract = 40) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const [x, y, z, r] of balls)
    [x, y, z].forEach((v, i) => {
      lo[i] = Math.min(lo[i], v - r);
      hi[i] = Math.max(hi[i], v + r);
    });
  const center = lo.map((v, i) => (v + hi[i]) / 2);
  const half = Math.max(...hi.map((v, i) => v - lo[i])) * 0.62; // margen: la superficie crece al fundirse
  const mc = new MarchingCubes(resolution, material, false, false, 60000);
  mc.reset();
  for (const [x, y, z, r] of balls) {
    const rn = r / (2 * half);
    mc.addBall(
      0.5 + (x - center[0]) / (2 * half),
      0.5 + (y - center[1]) / (2 * half),
      0.5 + (z - center[2]) / (2 * half),
      rn * rn * (mc.isolation + subtract),
      subtract,
    );
  }
  mc.update();
  mc.position.set(center[0], center[1], center[2]);
  mc.scale.setScalar(half);
  mc.frustumCulled = false;
  return mc;
}

/** Puño cerrado: bola achatada con nudillos suaves y el pulgar curvado al frente, todo fundido. */
function buildFist(skin: Material) {
  const h=new Group();h.name='glove-left';
  h.add(blob(skin,[[0,.01,0,.17],[-.025,-.08,0,.13],[.09,-.09,.07,.07],[.025,-.125,.08,.065],[-.055,-.12,.08,.06],[.115,.065,.11,.085],[.13,-.015,.12,.07]],80,75));return h;
}
function buildMitten(skin: Material) {
  const balls:Ball[]=[[0,0,0,.17],[.06,.015,0,.14],[-.05,-.02,0,.13]];
  [[.085,.24],[0,.27],[-.085,.22]].forEach(([y,len])=>{
    for(const t of [0,.2,.4,.6,.8,1])balls.push([.06+len*t,y+.016*t,.015,.065]);
  });
  for(const [x,y,z] of [[-.075,.075,.035],[-.085,.14,.05],[-.055,.205,.055],[-.015,.25,.055]])balls.push([x,y,z,.08]);
  const h=new Group();h.name='glove-right';h.add(blob(skin,balls,96,90));h.scale.set(1.13,1.05,.82);return h;
}

function gloveMaterial() {
  const material = new MeshStandardMaterial({ color: 0xfbd257, roughness: .42 });
  material.onBeforeCompile = shader => {
    shader.uniforms.uShadowTint = { value: new Color(0xde8102) };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uShadowTint;")
      .replace("#include <opaque_fragment>", `
        float brightness = dot(outgoingLight, vec3(.2126,.7152,.0722));
        float shade = 1.0 - smoothstep(.22,.65,brightness);
        vec3 warmShadow = uShadowTint * (.54 + .46 * brightness);
        outgoingLight = mix(outgoingLight, warmShadow, shade * .47);
        #include <opaque_fragment>
      `);
  };
  return material;
}

/** Los extremos del tubo quedan enterrados en el vidrio y en la muñeca. */
function armTube(name: string, points: V3[], material: Material) {
  const curve = new CatmullRomCurve3(points.map(point => new Vector3(...point)), false, "centripetal");
  const tube = new Mesh(new TubeGeometry(curve, 72, .077, 24, false), material);
  tube.name = name;
  return tube;
}

// Brazos continuos: cada lado conserva su grupo para una animación posterior.
function buildArms() {
  const arm = graphiteMaterial(.65,.21);
  const skin = gloveMaterial();
  const right = new Group(); right.name = "arm-right";
  right.add(armTube("right-arm-arc", [
    [.50,-.974,-.095],
    [.76,-.98,-.030],
    [1.025,-.895,.034],
    [1.235,-.760,.080],
    [1.426,-.632,.125],
  ], arm));
  const open = buildMitten(skin);
  open.position.set(1.50,-0.57,0.15); open.rotation.z=-0.12;
  right.add(open);
  const left = new Group(); left.name = "arm-left";
  left.add(armTube("left-arm-arc", [
    [-.49,-.892,-.075],
    [-.651,-1.025,-.018],
    [-.757,-1.152,.012],
    [-.820,-1.304,.042],
    [-.825,-1.460,.070],
    [-.761,-1.686,.103],
  ], arm));
  const closedSkin = gloveMaterial();
  const fist = buildFist(closedSkin);
  fist.position.set(-.735,-1.744,.13);
  fist.rotation.z = .25;
  left.add(fist);
  return {right,left,open,fist,skin,closedSkin};
}

function buildLegs() {
  const g = new Group();g.name="legs-and-shoes";
  const m = graphiteMaterial(.65,.24);
  // Pie: domo ancho con la base plana y el borde redondeado.
  const foot = lathe(
    [
      [0, 0],
      [0.82, 0],
      [0.96, 0.04],
      [1.0, 0.15],
      [0.91, 0.43],
      [0.62, 0.73],
      [0, 0.82],
    ],
    48,
    48,
  );
  for (const side of [-1, 1]) {
    const leg = mesh(new CylinderGeometry(0.1, 0.11, 0.5, 18), m, [0.32 * side + SOCKET_X * .5, -2.25, 0]);
    // Desplaza la cadera con la rosca y deja el pie sobre su marca.
    leg.rotation.z = 0.2 * side - .085;
    leg.name=side<0?"leg-left":"leg-right";g.add(leg);
    const f = mesh(foot, m, [side < 0 ? -0.44 : 0.484, -2.696, 0.1], [0.319, 0.456, 0.40]);
    f.name=side<0?"shoe-left":"shoe-right";f.rotation.y = 0.1 * side;
    g.add(f);
  }
  return g;
}

// ───────────────────────── bloom selectivo ─────────────────────────

const MIX_VERTEX = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MIX_FRAGMENT = `uniform sampler2D baseTexture; uniform sampler2D bloomTexture; varying vec2 vUv;
void main() {
  vec4 base = texture2D(baseTexture, vUv);
  vec3 glow = texture2D(bloomTexture, vUv).rgb;
  float peak = max(glow.r, max(glow.g, glow.b));
  float localHalo = smoothstep(0.006, 0.033, peak);
  gl_FragColor = vec4(base.rgb + min(glow, vec3(0.38)) * localHalo, base.a);
}`;

// ───────────────────────── escena ─────────────────────────

export type MascotHandle = { dispose: () => void };

export function mountMascot(canvas: HTMLCanvasElement, host: HTMLElement): MascotHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;
  // Neutral conserva el amarillo saturado (ACES lo desaturaba hacia crema).
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const background = new Color(BG);
  scene.background = background;
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.25; // solo reflejos: más intensidad vuelve lechoso el vidrio

  // Perspectiva cerrada (FOV 22), casi sin deformación: así se compara con la ilustración.
  const camera = new PerspectiveCamera(23, 1, 0.1, 60);
  camera.position.set(0.175, -0.39, 12);
  camera.lookAt(0.175, -0.39, 0);

  // Estudio suave: cielo cálido, luz principal arriba a la izquierda (brillo en el borde izquierdo
  // del vidrio) y un contraluz cálido que separa la silueta del fondo.
  scene.add(new HemisphereLight(0xfff4e4, 0x55454e, 1.1));
  const key = new DirectionalLight(0xffedda, 1.9);
  key.position.set(-4, 5, 6);
  key.castShadow=false;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.normalBias=.015;key.shadow.radius=4;
  scene.add(key);
  const rimLight = new DirectionalLight(0xffb45c, 2.4);
  rimLight.position.set(2.5, 3, -5);
  scene.add(rimLight);
  // Contraluz cálido bajo: dibuja el contorno de la rosca, las piernas y los pies.
  const rimLow = new DirectionalLight(0xffa24a, 2.2);
  rimLow.position.set(-3, -1.5, -4);
  scene.add(rimLow);

  const glow = { value: 1 };
  const glass = mesh(glassGeometry(), glassMaterial(glow));
  // El vidrio usa su propio entorno limpio: en RoomEnvironment una caja de luz se reflejaba como un
  // cuadrado en la frente (y envMapIntensity no afecta a scene.environment).
  const glassEnvScene = new Scene();
  glassEnvScene.background = new Color(0x0c0c0c);
  const panel = new Mesh(new PlaneGeometry(5, 7), new MeshBasicMaterial({ color: new Color(1.6, 1.6, 1.6) }));
  panel.position.set(-5, 3.5, 4);
  panel.lookAt(0, 0, 0);
  glassEnvScene.add(panel);
  const glassEnv = pmrem.fromScene(glassEnvScene, 0.06).texture;
  panel.geometry.dispose();
  panel.material.dispose();
  (glass.material as MeshPhysicalMaterial).envMap = glassEnv;
  (glass.material as MeshPhysicalMaterial).envMapIntensity = 0.45;
  const outerMaterial=new MeshPhysicalMaterial({color:0xffd95b,transparent:true,opacity:.10,metalness:0,roughness:.13,clearcoat:1,clearcoatRoughness:.08,depthWrite:false,envMap:glassEnv,envMapIntensity:.65});
  const outer=mesh(glassGeometry(),outerMaterial);outer.scale.setScalar(1.006);outer.name='glass-shell';outer.renderOrder=1;
  const highlights=new Group();highlights.name='glass-reflections';
  highlights.add(reflection([[-.18,.71,0],[-.53,.56,0],[-.80,.22,0],[-.90,-.15,0]],.108,.92));
  highlights.add(reflection([[.52,.70,0],[.71,.54,0],[.83,.31,0]],.031,.6));
  highlights.add(reflection([[-1.025,.02,0],[-1.01,-.16,0],[-.93,-.32,0]],.022,.65));
  highlights.add(reflection([[1.04,.01,0],[1.035,-.2,0],[.93,-.43,0]],.015,.5));
  const glintMap = radialTexture([
    [0,"rgba(255,249,205,.90)"],
    [.25,"rgba(255,236,120,.45)"],
    [1,"rgba(255,223,80,0)"],
  ]);
  const lowerGlints = [
    [-.77,-.65,.064,.17,-.52],
    [-.63,-.86,.038,.12,-.65],
    [-.41,-1.07,.063,.21,-.40],
    [-.35,-1.22,.031,.135,-.16],
    [.36,-1.12,.061,.21,.19],
    [.44,-1.25,.035,.115,.06],
    [.54,-.91,.037,.13,.54],
    [.78,-.59,.048,.17,.45],
  ];
  for (const [x,y,width,height,angle] of lowerGlints) {
    const material = new MeshBasicMaterial({map:glintMap,transparent:true,depthWrite:false,opacity:.77,toneMapped:false});
    const glint = mesh(new PlaneGeometry(width,height),material);
    onGlass(glint,x,y,.026);
    glint.rotateZ(angle);
    glint.renderOrder = 4;
    highlights.add(glint);
  }
  const { face } = buildFace();
  const { filament, disc } = buildFilament();
  filament.position.set(SOCKET_X,-.035,0);
  const { right, left, open, fist, skin, closedSkin } = buildArms();
  const { rays, list: rayList } = buildRays();

  // Luz cálida dentro del foco: ilumina el filamento y el borde superior de la rosca.
  const bulbLight = new PointLight(0xffc04a, 2.5, 1.8, 2);
  bulbLight.position.set(0, -0.85, 0);

  // Pivote reservado en la base: cada parte conserva su grupo, con pose estática de referencia.
  const PIVOT_Y = -2.05;
  const upper = new Group();
  upper.position.y = -PIVOT_Y;
  upper.add(glass, outer, highlights, face, filament, bulbLight, buildBase(), right, left, rays);
  const tilt = new Group();
  tilt.position.y = PIVOT_Y;
  tilt.rotation.z = 0;
  tilt.add(upper);
  glass.name="glass"; filament.name="filament"; rays.name="rays";
  const body = new Group(); body.name="mascot";
  body.position.x = 0;
  body.add(tilt, buildLegs());
  const root = new Group();
  root.add(body);
  root.traverse(o=>{if(o instanceof Mesh){o.castShadow=true;o.receiveShadow=true;}});
  glass.castShadow=false;outer.castShadow=false;highlights.traverse(o=>{o.castShadow=false;});filament.traverse(o=>{o.castShadow=false;});
  scene.add(root);
  const floor=mesh(new PlaneGeometry(2.7,.24),new MeshBasicMaterial({map:radialTexture([[0,"rgba(0,0,0,.7)"],[.5,"rgba(0,0,0,.28)"],[1,"rgba(0,0,0,0)"]]),transparent:true,depthWrite:false}),[0,-2.66,-.2]);floor.name='contact-shadow';scene.add(floor);

  // Bloom selectivo: una pasada solo con lo que brilla (el resto en negro) y luego se suma.
  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new Vector2(256, 256), 0.13, 0, 0.70);
  bloomPass.compositeMaterial.uniforms.bloomFactors.value = [1, 0.52, 0.19, 0.035, 0];
  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(renderScene);
  bloomComposer.addPass(bloomPass);
  const mixPass = new ShaderPass(
    new ShaderMaterial({
      uniforms: { baseTexture: { value: null }, bloomTexture: { value: bloomPass.renderTargetsHorizontal[0].texture } },
      vertexShader: MIX_VERTEX,
      fragmentShader: MIX_FRAGMENT,
    }),
    "baseTexture",
  );
  mixPass.needsSwap = true;
  const sceneTarget = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: 4,
  });
  const finalComposer = new EffectComposer(renderer, sceneTarget);
  finalComposer.addPass(renderScene);
  finalComposer.addPass(mixPass);
  finalComposer.addPass(new OutputPass());

  const rayGlow = new MeshBasicMaterial({
    color: new Color(0xffd448).multiplyScalar(1.04),
    toneMapped: false,
  });
  const wireGlow = new MeshBasicMaterial({
    color: new Color(0xffe45a).multiplyScalar(2.0),
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const discGlow = (disc.material as MeshBasicMaterial).clone();
  discGlow.color.setScalar(1.6);
  const bloomSources = new Map<Mesh, Material>(rayList.map(ray => [ray, rayGlow]));
  filament.traverse(object => {
    if (object instanceof Mesh && object.layers.isEnabled(BLOOM)) {
      bloomSources.set(object, object === disc ? discGlow : wireGlow);
    }
  });

  // La mezcla lee solo el desenfoque. El pase base conserva sus colores y sus fuentes nítidas.
  const renderBloom = () => {
    const materials = [...bloomSources.keys()].map(source => source.material);
    const cameraMask = camera.layers.mask;
    scene.background = null;
    camera.layers.set(BLOOM);
    for (const [source, material] of bloomSources) source.material = material;
    try {
      bloomComposer.render();
    } finally {
      [...bloomSources.keys()].forEach((source, index) => { source.material = materials[index]; });
      camera.layers.mask = cameraMask;
      scene.background = background;
    }
  };

  // Comparación estática: solo vuelve a renderizar si cambia el tamaño.
  let dirty=true;
  let disposed=false;
  const gloveSlots = new Map<string, { group: Group; material: MeshStandardMaterial; anchor: V3 }>([
    ["glove-right-continuous", { group: open, material: skin, anchor: [1.596,-.637,.15] }],
    ["glove-left-continuous", { group: fist, material: closedSkin, anchor: [-.735,-1.765,.15] }],
  ]);
  new GLTFLoader().load("/brand/mascot-sculpted-gloves.glb", ({ scene: asset }) => {
    const importedMaterials = new Set<Material>();
    let installed = 0;
    asset.traverse(object => {
      if (!(object instanceof Mesh)) return;
      [object.material].flat().forEach(material => importedMaterials.add(material));
      const slot = gloveSlots.get(object.name);
      if (!slot || disposed) {
        object.geometry.dispose();
        return;
      }

      slot.group.traverse(part => { if (part instanceof Mesh) part.geometry.dispose(); });
      slot.group.clear();
      slot.group.position.set(...slot.anchor);
      slot.group.rotation.set(0,0,0);
      slot.group.scale.setScalar(1);
      slot.material.vertexColors = object.geometry.hasAttribute("color");
      slot.material.needsUpdate = true;
      const glove = new Mesh(object.geometry, slot.material);
      glove.name = object.name;
      glove.position.copy(object.position);
      glove.quaternion.copy(object.quaternion);
      glove.scale.copy(object.scale);
      slot.group.add(glove);
      installed++;
    });
    importedMaterials.forEach(material => material.dispose());
    if (!disposed) {
      host.dataset.glovesLoaded = installed === gloveSlots.size ? "true" : "fallback";
      dirty = true;
    }
  }, undefined, () => {
    if (!disposed) host.dataset.glovesLoaded = "fallback";
  });
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    if (renderer.getPixelRatio() !== ratio) {
      renderer.setPixelRatio(ratio);
      bloomComposer.setPixelRatio(ratio);
      finalComposer.setPixelRatio(ratio);
    }
    renderer.setSize(width, height, false);
    bloomComposer.setSize(width, height);
    finalComposer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  window.addEventListener("resize", resize);
  resize();
  let visible = true;
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)); io.observe(host);
  renderer.setAnimationLoop(() => { if (visible && dirty) { renderBloom(); finalComposer.render(); dirty=false; } });

  host.dataset.mascotReady = "true";
  return {
    dispose() {
      disposed=true;renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      io.disconnect();
      const materials = new Set<Material>([rayGlow, wireGlow, discGlow]);
      scene.traverse((o) => {
        if (o instanceof Mesh || o instanceof Sprite) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) materials.add(m);
        }
      });
      for (const m of materials) {
        for (const value of Object.values(m)) if (value instanceof CanvasTexture) value.dispose();
        m.dispose();
      }
      bloomComposer.dispose();
      finalComposer.dispose();
      env.dispose();
      glassEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
